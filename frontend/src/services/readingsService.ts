import { SensorReading } from '../model/sensorReading'

const API_URL = import.meta.env.VITE_API_URL + '/sensors'

export const getReadingHistory = async (): Promise<SensorReading[]> => {
  const response = await fetch(`${API_URL}/history`)

  if (!response.ok) {
    throw new Error('Error al obtener el historial de lecturas')
  }

  const data = await response.json()
  return data as SensorReading[]
}