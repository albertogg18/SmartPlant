import mongoose, { Document, Schema } from 'mongoose'

/**
 * Interface representing the system configuration document in the database.
 */
export interface ISystemConfig extends Document {
  mode: 'manual' | 'rules' | 'automatic'
  samplingInterval: number
  rules: {
    minMoisture: number
    maxTemperature: number
    wateringDuration: number
  }
  pendingManualWatering: boolean
  pendingAiWatering: boolean
  aiJustification: string
  activeBlock: string | null
}

const systemConfigSchema = new Schema<ISystemConfig>({
  mode: { type: String, enum: ['manual', 'rules', 'automatic'], default: 'manual' },
  samplingInterval: { type: Number, default: 30 },
  rules: {
    minMoisture: { type: Number, default: 40 },
    maxTemperature: { type: Number, default: 40 },
    wateringDuration: { type: Number, default: 5 }
  },
  pendingManualWatering: { type: Boolean, default: false },
  pendingAiWatering: { type: Boolean, default: false },
  aiJustification: { type: String, default: 'Waiting for evaluation...' },
  activeBlock: { type: String, default: null }
}, {
  versionKey: false
})

export default mongoose.model<ISystemConfig>('SystemConfig', systemConfigSchema)