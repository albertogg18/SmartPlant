import { SystemConfig, SystemStateResponse } from '../model/systemConfig'

const API_URL = 'https://backend-tfg-mvvy.onrender.com/api/watering'

export const activateManualWatering = async (): Promise<boolean> => {
  try {
    const response = await fetch(`${API_URL}/activate`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      }
    })
    return response.ok
  } catch (error) {
    console.error('Error al activar riego manual:', error)
    return false
  }
}

export const updateConfiguration = async (configData: SystemConfig): Promise<boolean> => {
  try {
    // El endpoint de /config se mantiene igual
    const response = await fetch(`${API_URL}/config`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(configData)
    })
    return response.ok
  } catch (error) {
    console.error('Error al actualizar configuración:', error)
    return false
  }
}

export const getSystemState = async (): Promise<SystemStateResponse | null> => {
  try {
    // Actualizamos de /estado a /state
    const response = await fetch(`${API_URL}/state`)
    if (!response.ok) {
      throw new Error('Error al obtener el estado del sistema')
    }
    const data = await response.json()
    return data as SystemStateResponse
  } catch (error) {
    console.error('Error al obtener estado:', error)
    return null
  }
}