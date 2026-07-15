import mongoose, { Document, Schema } from 'mongoose'

/**
 * Interface representing a sensor reading document in the database.
 */
export interface ISensorReading extends Document {
  timestamp: Date
  deviceId: string
  sensors: {
    temperature: number
    airHumidity: number
    soilMoisture: number
    luminosity: number
  }
  wateringEvent: boolean
  wateringOrigin: 'manual' | 'rules' | 'automatic' | null
}

const sensorReadingSchema = new Schema<ISensorReading>({
  timestamp: { type: Date, default: Date.now },
  deviceId: { type: String, required: true },
  sensors: {
    temperature: Number,
    airHumidity: Number,
    soilMoisture: Number,
    luminosity: Number
  },
  wateringEvent: { type: Boolean, default: false },
  wateringOrigin: { type: String, enum: ['manual', 'rules', 'automatic', null], default: null }
}, {
  collection: 'sensor_readings',
  versionKey: false
})

export default mongoose.model<ISensorReading>('SensorReading', sensorReadingSchema)