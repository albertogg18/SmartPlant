import { Request, Response } from 'express'
import SensorReading from '../models/sensorReading'
import SystemConfig from '../models/systemConfig'
import { evaluateWatering } from '../services/geminiService'

export const receiveSensorData = async (req: Request, res: Response) => {
  try {
    const data = req.body
    const newReading = new SensorReading(data)
    await newReading.save()

    res.status(201).json({ message: 'Reading saved successfully' })

    // --- AI & SECURITY LOGIC ---
    const config = await SystemConfig.findOne()

    if (config && config.mode === 'automatic') {
      console.log("Evaluating situation for AI watering...")

      // 1. Prepare data from the last watering event
      const lastWatering = await SensorReading.findOne({ watering_event: true }).sort({ timestamp: -1 })
      let lastWateringDateText = "It has never been watered since records began."
      let hoursSinceLastWatering = 999
      
      if (lastWatering) {
        lastWateringDateText = new Date(lastWatering.timestamp).toLocaleString('en-US', { timeZone: 'Europe/Madrid' })
        hoursSinceLastWatering = (Date.now() - new Date(lastWatering.timestamp).getTime()) / (1000 * 60 * 60)
      }

      // 2. ALWAYS consult Gemini to have a fresh opinion for the web
      const aiResponse = await evaluateWatering(data.sensors, lastWateringDateText)
      config.aiJustification = aiResponse.justification
      config.activeBlock = null // Clear by default

      // 3. Evaluate the Security Shield
      if (hoursSinceLastWatering < 12) {
        config.activeBlock = `Active protection: Watered only ${hoursSinceLastWatering.toFixed(1)} hours ago.`
      } else if (data.sensors.soil_moisture > 65) {
        config.activeBlock = `Active protection: Soil is already very moist (>65%).`
      }

      // 4. Final Decision: AI wants to water, but... is it safe?
      if (aiResponse.water === true) {
        if (!config.activeBlock) {
          config.pendingAiWatering = true
          console.log("AI ordered watering and it is SAFE. Activating pump...")
        } else {
          console.log(`AI ordered watering, but the system prevents it: ${config.activeBlock}`)
        }
      } else {
        console.log("AI decided NOT to water at this time.")
      }

      await config.save()
    }

  } catch (error) {
    console.error('Error saving reading:', error)
    if (!res.headersSent) {
      res.status(500).json({ message: 'Error saving reading' })
    }
  }
}

export const getReadingHistory = async (req: Request, res: Response) => {
  try {
    const readings = await SensorReading.find().sort({ timestamp: -1 })
    res.json(readings)
  } catch (error) {
    console.error('Error fetching reading history:', error)
    res.status(500).json({ message: 'Error fetching reading history' })
  }
}