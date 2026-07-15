export enum WateringOrigin {
  AUTOMATIC = 'automatic',
  MANUAL = 'manual',
  RULES = 'rules'
}

export interface Sensors {
  temperature: number
  airHumidity: number
  soilMoisture: number
  luminosity: number
}

export interface SensorReading {
  id: string
  timestamp: string
  deviceId: string
  sensors: Sensors
  wateringEvent: boolean
  wateringOrigin?: WateringOrigin
}