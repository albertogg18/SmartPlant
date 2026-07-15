import { Request, Response } from 'express'
import SystemConfig from '../models/systemConfig'

export const activateManualWatering = async (req: Request, res: Response) => {
  try {  
    await SystemConfig.findOneAndUpdate({}, { 
        pendingManualWatering: true, 
        mode: 'manual'
    })
    
    console.log("Manual watering order received from web and saved to DB.")
    res.status(200).json({ message: 'Manual watering activated' })
  } catch (error) {
    console.error("Error activating manual watering:", error)
    res.status(500).json({ message: 'Error activating manual watering' })
  }
}

export const updateConfiguration = async (req: Request, res: Response) => {
  try {
    const { mode, samplingInterval, rules } = req.body
    
    const config = await SystemConfig.findOne()

    if (!config) {
        return res.status(404).json({ message: 'Configuration not found in DB' })
    }

    if (mode) config.mode = mode
    if (samplingInterval) config.samplingInterval = samplingInterval
    
    if (rules) {
      if (rules.minMoisture !== undefined) config.rules.minMoisture = rules.minMoisture
      if (rules.maxTemperature !== undefined) config.rules.maxTemperature = rules.maxTemperature
      if (rules.wateringDuration !== undefined) config.rules.wateringDuration = rules.wateringDuration
    }

    await config.save()
    
    console.log(`Configuration updated in DB. Current mode: ${config.mode}`)
    res.status(200).json({ message: 'Configuration updated successfully', state: config })
  } catch (error) {
    console.error("Error updating configuration:", error)
    res.status(500).json({ message: 'Error updating configuration' })
  }
}

export const checkWateringState = async (req: Request, res: Response) => {
  try {
    const config = await SystemConfig.findOne()
    
    if (!config) {
        return res.status(404).json({ message: 'Configuration not initialized' })
    }

    const shouldWater = config.pendingManualWatering || config.pendingAiWatering
    
    let origin = null
    if (config.pendingManualWatering) origin = "manual"
    if (config.pendingAiWatering) origin = "automatic"

    if (shouldWater) {
        config.pendingManualWatering = false
        config.pendingAiWatering = false
        await config.save()
        console.log(`ESP32 consumed the watering order (${origin}). Flags lowered in DB.`)
    }

    // Devolvemos el JSON con las claves traducidas que el ESP32 consumirá
    res.json({
      water: shouldWater,
      order_origin: origin,
      mode: config.mode,
      interval_minutes: config.samplingInterval,
      ai_justification: config.aiJustification,
      active_block: config.activeBlock,
      rules: {
        min_moisture: config.rules.minMoisture,
        max_temp: config.rules.maxTemperature,
        duration_seconds: config.rules.wateringDuration
      }
    })
  } catch (error) {
    console.error("Error checking system state:", error)
    res.status(500).json({ message: 'Error checking system state' })
  }
}