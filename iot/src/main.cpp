#include <Arduino.h>
#include <DHT.h>
#include <WiFi.h>
#include <HTTPClient.h>
#include <ArduinoJson.h>

// --- Wi-Fi Configuration ---
const char* ssid = "Vodafone-2E44";
const char* password = "4N6c9R4Pe3sbhJR7";

// --- Server Configuration ---
const char* serverSensors = "https://backend-tfg-mvvy.onrender.com/api/sensors";
const char* serverWateringState = "https://backend-tfg-mvvy.onrender.com/api/watering/state";

// Configuration of the DHT22 sensor (Temperature and Humidity)
#define DHTPIN 15     
#define DHTTYPE DHT22
#define DHT_PWR_PIN 5

// Moisture sensor pin configuration
#define SOIL_MOISTURE_PIN 34

// Light sensor pin configuration
#define LDR_PIN 32

// Pin configuration for the relay
#define RELAY_PIN 4

// --- Task Timers (millis) ---
unsigned long lastReading = 0;
unsigned long readingFrequency = 1800000; // 30 minutes by default (in milliseconds)

unsigned long lastPolling = 0;
const unsigned long pollingFrequency = 3000; // Check server status every 3 seconds

unsigned long lastEvaluation = 0;
const unsigned long evaluationFrequency = 60000; // Check rules every 60 seconds

unsigned long lastWatering = 0;
const unsigned long wateringCooldown = 43200000; // 12 hours cooldown

// --- State variables and rules ---
String wateringMode = "manual";
int minMoistureRule = 40;     // Default minimum moisture level (%)
int maxTemperatureRule = 40;  // Default temperature limit (°C)
int wateringTime = 5000;      // Default watering duration (ms)
const int manualWateringTime = 5000; // Default manual watering duration (ms)

// ---- DHT22 object ----
DHT dht(DHTPIN, DHTTYPE);

/**
 * @brief Reads data from sensors and sends it to the backend.
 * * @param wateringEvent True if this reading was triggered by a watering event.
 * @param wateringOrigin The origin of the watering command (e.g., "manual", "reglas").
 */
void sendData(bool wateringEvent, String wateringOrigin) {
  Serial.println("Reading sensors to send to DB...");
  
  // Readings
  float humidity = dht.readHumidity();
  float temperature = dht.readTemperature();

  if (isnan(humidity) || isnan(temperature)) {
    Serial.println("ERROR: DHT22 blocked. Initiating electrical HARD RESET...");
    
    digitalWrite(DHT_PWR_PIN, LOW); 
    delay(1000); 
    digitalWrite(DHT_PWR_PIN, HIGH); 
    delay(2000); 
    
    dht.begin();
    humidity = dht.readHumidity();
    temperature = dht.readTemperature();
    
    Serial.println("Hard Reset completed. New reading forced.");
  }
  
  int ldrState = analogRead(LDR_PIN);
  float luminosity = map(ldrState, 0, 4095, 0, 1000); 
  
  int soilMoistureValue = analogRead(SOIL_MOISTURE_PIN);
  int soilMoisturePercentage = map(soilMoistureValue, 4095, 0, 0, 100);

  // Avoid out of bounds values (0-100)
  if(soilMoisturePercentage < 0) soilMoisturePercentage = 0;
  if(soilMoisturePercentage > 100) soilMoisturePercentage = 100;

  // JSON Packaging
  JsonDocument doc;
  doc["dispositivo_id"] = "ESP32_01"; 
  
  JsonObject sensors = doc["sensores"].to<JsonObject>();
  sensors["temperatura"] = temperature; 
  sensors["humedad_aire"] = humidity; 
  sensors["humedad_suelo"] = soilMoisturePercentage; 
  sensors["luminosidad"] = luminosity; 
  
  doc["evento_riego"] = wateringEvent; 
  if (wateringEvent) {
    doc["origen_riego"] = wateringOrigin;
  } else {
    doc["origen_riego"] = nullptr;
  }

  String jsonOutput;
  serializeJson(doc, jsonOutput);

  // HTTP POST Request
  if (WiFi.status() == WL_CONNECTED) {
    HTTPClient http;
    http.begin(serverSensors);
    http.addHeader("Content-Type", "application/json");

    int httpResponseCode = http.POST(jsonOutput);

    if (httpResponseCode > 0) {
      Serial.print("Data successfully saved to DB. HTTP Code: ");
      Serial.println(httpResponseCode);
    } else {
      Serial.print("Error in data POST: ");
      Serial.println(httpResponseCode);
    }
    http.end();
  } else {
    Serial.println("Error: No Wi-Fi connection");
  }
}

/**
 * @brief Hardware setup and initialization.
 */
void setup() {
  Serial.begin(115200);
  delay(1000);

  Serial.println("---- IoT System ----");

  pinMode(SOIL_MOISTURE_PIN, INPUT);
  pinMode(LDR_PIN, INPUT);
  
  pinMode(RELAY_PIN, OUTPUT);
  digitalWrite(RELAY_PIN, LOW);

  Serial.print("Connecting to Wi-Fi...");
  WiFi.begin(ssid, password);
  while (WiFi.status() != WL_CONNECTED) {
    delay(500);
    Serial.print(".");
  }
  Serial.println("\nConnected to Wi-Fi!");
  Serial.print("Assigned IP: ");
  Serial.println(WiFi.localIP());

  pinMode(DHT_PWR_PIN, OUTPUT);
  digitalWrite(DHT_PWR_PIN, HIGH);
  delay(2000);
  
  dht.begin();
  
  sendData(false, "");
}

/**
 * @brief Main execution loop.
 */
void loop() {
  unsigned long currentTime = millis();

  // ------------------------------------------------------------------
  // TASK 1: Check state and configuration from server (Polling)
  // ------------------------------------------------------------------
  bool cloudOrderPending = false;
  String cloudOrderOrigin = "";

  if (currentTime - lastPolling >= pollingFrequency) {
    lastPolling = currentTime;

    if (WiFi.status() == WL_CONNECTED) {
      HTTPClient http;
      http.begin(serverWateringState);
      int httpCode = http.GET();

      if (httpCode > 0) {
        String payload = http.getString();
        JsonDocument doc;
        DeserializationError error = deserializeJson(doc, payload);

        if (!error) {
          if (doc["modo"].is<String>()) wateringMode = doc["modo"].as<String>();
          
          if (doc["intervalo_minutos"].is<int>()) {
            readingFrequency = doc["intervalo_minutos"].as<unsigned long>() * 60000; 
          }

          if (doc["reglas"].is<JsonObject>()) {
            JsonObject rules = doc["reglas"];
            if (rules["humedad_minima"].is<int>()) minMoistureRule = rules["humedad_minima"].as<int>();
            if (rules["temp_maxima"].is<int>()) maxTemperatureRule = rules["temp_maxima"].as<int>();
            if (rules["duracion_segundos"].is<int>()) wateringTime = rules["duracion_segundos"].as<int>() * 1000;
          }

          if (doc["regar"].is<bool>() && doc["regar"].as<bool>() == true) {
            cloudOrderPending = true;
            if (doc["origen_orden"].is<String>()) {
              cloudOrderOrigin = doc["origen_orden"].as<String>();
            } else {
              cloudOrderOrigin = "manual";
            }
          }
        }
      }
      http.end(); 
    }
  }

  if (cloudOrderPending) {
    Serial.printf("💧 Watering order from cloud. Origin: %s\n", cloudOrderOrigin.c_str());
    Serial.println("Taking clean sensor reading...");
    
    sendData(true, cloudOrderOrigin);

    // Activate the water pump
    digitalWrite(RELAY_PIN, HIGH);
    delay(wateringTime);
    digitalWrite(RELAY_PIN, LOW);
    Serial.println("Watering finished.");

    // Reset timers
    lastReading = millis(); 
    lastEvaluation = millis();
    currentTime = millis();
  }

  // ------------------------------------------------------------------
  // TASK 2: Autonomously evaluate watering rules
  // ------------------------------------------------------------------
  if (wateringMode == "reglas" && (currentTime - lastEvaluation >= evaluationFrequency)) {
    lastEvaluation = currentTime;
    
    // Soil Moisture Reading
    int soilMoistureValue = analogRead(SOIL_MOISTURE_PIN);
    int soilMoisturePercentage = map(soilMoistureValue, 4095, 0, 0, 100);
    if(soilMoisturePercentage < 0) soilMoisturePercentage = 0;
    if(soilMoisturePercentage > 100) soilMoisturePercentage = 100;

    // Temperature Reading
    float currentTemperature = dht.readTemperature();

    Serial.printf("Rules Mode: Moist. %d%% (Lim: %d%%) | Temp. %.1f°C (Lim: %d°C)\n", 
                   soilMoisturePercentage, minMoistureRule, currentTemperature, maxTemperatureRule);

    // Logical conditions
    bool waterByMoisture = (soilMoisturePercentage <= minMoistureRule);
    // Verify that the sensor is not blocked (!isnan) to avoid phantom watering
    bool waterByTemperature = (!isnan(currentTemperature) && currentTemperature >= maxTemperatureRule);

    if (waterByMoisture || waterByTemperature) {
      
      if (currentTime - lastWatering >= wateringCooldown || lastWatering == 0) {
        
        if (waterByMoisture) Serial.println("Autonomous watering: Moisture below threshold.");
        if (waterByTemperature) Serial.println("Autonomous watering: Temperature above threshold.");
        
        sendData(true, "reglas");

        digitalWrite(RELAY_PIN, HIGH);
        delay(wateringTime);
        digitalWrite(RELAY_PIN, LOW);
        Serial.println("Automatic watering by rules finished.");

        // Save the exact moment we watered
        lastWatering = millis(); 
        lastReading = millis(); 
        currentTime = millis();
      } else {
        Serial.println("Watering conditions met, but blocked by safety COOLDOWN.");
      }
    }
  }

  // ------------------------------------------------------------------
  // TASK 3: Normal periodic sending to DB
  // ------------------------------------------------------------------
  if (currentTime - lastReading >= readingFrequency) {
    lastReading = currentTime;
    sendData(false, "");
  }
}