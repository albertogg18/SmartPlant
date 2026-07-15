import { SensorReading } from '../model/sensorReading'

const API_URL = 'https://backend-tfg-mvvy.onrender.com/api/sensors'

export const getReadingHistory = async (): Promise<SensorReading[]> => {
  const response = await fetch(`${API_URL}/history`)

  if (!response.ok) {
    throw new Error('Error al obtener el historial de lecturas')
  }

  const data = await response.json()
  return data as SensorReading[]
}