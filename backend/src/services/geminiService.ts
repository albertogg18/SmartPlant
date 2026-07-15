import { GoogleGenerativeAI } from '@google/generative-ai'

// Ensure the API key exists to avoid runtime errors
const apiKey = process.env.GEMINI_API_KEY
if (!apiKey) {
  throw new Error('GEMINI_API_KEY is not defined in environment variables.')
}

const genAI = new GoogleGenerativeAI(apiKey)

interface SensorData {
  temperature: number
  airHumidity: number
  soilMoisture: number
  luminosity: number
}

/**
 * Evaluates whether the plant needs watering based on sensor data and time context.
 * * @param sensors Current sensor readings.
 * @param lastWateringDate A formatted string representing the last watering time.
 * @returns An object containing the decision (water) and the AI's justification.
 */
export const evaluateWatering = async (sensors: SensorData, lastWateringDate: string) => {
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })

    const currentDate = new Date().toLocaleString('en-US', { timeZone: 'Europe/Madrid' })

    const prompt = `
      Act as an expert agricultural engineer in charge of deciding when to water a plantation.

      Plant context:
      - Species: Basil (Ocimum basilicum).
      - Environment and conditions: Planted in a small nursery pot. Located on a balcony facing the street, receiving direct sunlight.

      Current data collected by sensors:
      - Temperature: ${sensors.temperature} ºC
      - Air humidity: ${sensors.airHumidity} %
      - Soil moisture: ${sensors.soilMoisture} %
      - Luminosity: ${sensors.luminosity} lux

      Time context:
      - Current date and time: ${currentDate}
      - Last watering performed: ${lastWateringDate}

      Based on these botanical and environmental data, do you consider it appropriate to water the plant right now?
      Note that the soil moisture sensor reads 100% when completely submerged in water, so
      its values range between 40% (very dry) and 60% (very wet).

      To answer, do it ONLY with a valid JSON object with the following exact format:
      {
        "water": true or false,
        "justification": "Technical explanation of 1 or 2 lines justifying your decision based on the data."
      }
      Do not include additional text or markdown blocks.
    `

    console.log('Consulting Gemini with temporal and botanical context...')
    const result = await model.generateContent(prompt)
    let responseText = result.response.text().trim()

    // Clean markdown blocks if the AI includes them despite the prompt
    responseText = responseText.replace(/```json/g, '').replace(/```/g, '').trim()

    const aiJson = JSON.parse(responseText)
    console.log('Gemini Response:', aiJson)

    return {
        water: aiJson.water === true,
        justification: aiJson.justification || 'Decision made without justification.'
    }

  } catch (error) {
    console.error('Error with Gemini:', error)
    return { water: false, justification: 'Connection error with the AI.' }
  }
}