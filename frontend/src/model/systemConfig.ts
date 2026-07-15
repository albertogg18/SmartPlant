import { WateringOrigin } from './sensorReading'

export interface WateringRules {
  minMoisture: number
  maxTemperature: number
  wateringDuration: number
}

export interface SystemConfig {
  mode?: WateringOrigin
  samplingInterval?: number
  rules?: WateringRules
}

export interface SystemStateResponse {
  water: boolean
  order_origin: WateringOrigin | null
  mode: WateringOrigin
  interval_minutes: number
  ai_justification: string
  active_block: string | null
  rules: {
    min_moisture: number
    max_temp: number
    duration_seconds: number
  }
}