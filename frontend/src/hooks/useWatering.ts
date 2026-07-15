import { useState, useEffect, useCallback } from 'react'
import { WateringOrigin } from '../model/sensorReading'
import { SystemStateResponse } from '../model/systemConfig'
import { activateManualWatering, updateConfiguration, getSystemState } from '../services/wateringService'

export const useWatering = () => {
  const [sendingOrder, setSendingOrder] = useState<boolean>(false)
  const [aiJustification, setAiJustification] = useState<string>("Sincronizando con el servidor...")
  const [activeBlock, setActiveBlock] = useState<string | null>(null)
  const [activeServerMode, setActiveServerMode] = useState<string>("")
  
  const [currentConfig, setCurrentConfig] = useState<SystemStateResponse | null>(null)

  const fetchState = useCallback(async () => {
    const state = await getSystemState()
    if (state) {
      setAiJustification(state.ai_justification || "Esperando evaluación...")
      setActiveBlock(state.active_block || null)
      setActiveServerMode(state.mode)
      setCurrentConfig(state)
    }
  }, [])

  useEffect(() => {
    fetchState()
    const interval = setInterval(fetchState, 15000)
    return () => clearInterval(interval)
  }, [fetchState])

  const changeInterval = async (interval: number) => {
    setSendingOrder(true)
    const success = await updateConfiguration({ samplingInterval: interval })
    if (success) alert(`Intervalo de muestreo actualizado a: ${interval} minutos.`)
    else alert(`Error al guardar el intervalo en el servidor.`)
    await fetchState()
    setSendingOrder(false)
  }

  const activateRules = async (humidity: number, temp: number, duration: number) => {
    setSendingOrder(true)
    const success = await updateConfiguration({
      mode: WateringOrigin.RULES,
      rules: { minMoisture: humidity, maxTemperature: temp, wateringDuration: duration }
    })
    if (success) {
      alert(`Reglas guardadas y Modo Inteligente activado.`)
      await fetchState()
    } else alert(`Error al guardar las reglas.`)
    setSendingOrder(false)
  }

  const activateManual = async () => {
    try {
      setSendingOrder(true)
      const success = await activateManualWatering()
      if (success) {
        alert('Orden enviada correctamente. La bomba se activará en breves segundos.')
        await fetchState()
      } else throw new Error()
    } catch (error) {
      alert('Error de comunicación con el servidor. No se pudo activar el riego.')
    } finally {
      setSendingOrder(false)
    }
  }

  const activateAI = async () => {
    setSendingOrder(true)
    const success = await updateConfiguration({ mode: WateringOrigin.AUTOMATIC })
    if (success) {
      alert('Modo Inteligencia Artificial activado. El sistema evaluará en la próxima lectura.')
      await fetchState()
    } else alert('Error al activar el modo IA.')
    setSendingOrder(false)
  }

  return {
    sendingOrder,
    aiJustification,
    activeBlock,
    activeServerMode,
    currentConfig,
    changeInterval,
    activateRules,
    activateManual,
    activateAI
  }
}