import React, { useState, useEffect } from 'react'
import { Box, Typography, CircularProgress } from '@mui/material'
import { WateringOrigin } from '../../model/sensorReading'
import { useWatering } from '../../hooks/useWatering'

import TouchAppIcon from '@mui/icons-material/TouchApp'
import TuneIcon from '@mui/icons-material/Tune'
import PsychologyIcon from '@mui/icons-material/Psychology'
import WaterIcon from '@mui/icons-material/Water'
import SettingsIcon from '@mui/icons-material/Settings'
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome'

import styles from './WateringStyle.module.css'

export const Watering = () => {
  const {
    sendingOrder,
    aiJustification,
    activeBlock,
    activeServerMode,
    currentConfig,
    changeInterval,
    activateRules,
    activateManual,
    activateAI
  } = useWatering()

  const [mode, setMode] = useState<WateringOrigin>(WateringOrigin.MANUAL)
  const [samplingInterval, setSamplingInterval] = useState<number>(30)
  const [minMoisture, setMinMoisture] = useState<number>(40)
  const [maxTemperature, setMaxTemperature] = useState<number>(40)
  const [wateringDuration, setWateringDuration] = useState<number>(5)

  useEffect(() => {
    if (currentConfig) {
      setSamplingInterval(currentConfig.interval_minutes || 30)
      if (currentConfig.rules) {
        setMinMoisture(currentConfig.rules.min_moisture || 40)
        setMaxTemperature(currentConfig.rules.max_temp || 40)
        setWateringDuration(currentConfig.rules.duration_seconds || 5)
      }
    }
  }, [currentConfig])

  return (
    <Box>
      <Box className={styles.headerBox}>
        <Typography variant="h3" component="h1" className={styles.title}>
          Sistema de Riego y Control
        </Typography>
        <Typography variant="subtitle1" className={styles.subtitle}>
          Configura los parámetros de monitorización y gestiona los recursos hídricos
        </Typography>
      </Box>

      {/* --- Configuración General --- */}
      <Box className={styles.generalConfigPanel}>
        <Box className="flex items-center gap-2 mb-2">
          <SettingsIcon sx={{ color: '#047857' }} />
          <Typography variant="h6" className="font-bold text-emerald-900">
            Configuración del Sistema
          </Typography>
        </Box>
        <Typography className="text-sm text-gray-500 mb-4">
          Define cada cuánto tiempo el microcontrolador debe leer los sensores y enviar datos a la nube.
        </Typography>
        
        <form 
          onSubmit={(e) => { e.preventDefault(); changeInterval(samplingInterval); }} 
          className="flex flex-col sm:flex-row items-end gap-4"
        >
          <Box className={styles.inputGroup}>
            <label className={styles.label}>Intervalo de muestreo (minutos)</label>
            <input 
              type="number" min="1" className={styles.inputField} 
              value={samplingInterval}
              onChange={(e) => setSamplingInterval(parseInt(e.target.value) || 1)}
            />
          </Box>
          <button type="submit" className={styles.btnSecundario}>
            Aplicar Intervalo
          </button>
        </form>
      </Box>

      <Typography variant="h5" className="font-bold text-emerald-900 mb-4 mt-8 flex items-center gap-2">
        Modo de Operación
        <span className="text-sm font-normal text-gray-500 bg-gray-100 px-3 py-1 rounded-full border border-gray-200 ml-2">
          Activo en servidor: <strong>{activeServerMode || "Cargando..."}</strong>
        </span>
      </Typography>

      {/* REJILLA DE TARJETAS DE SELECCIÓN */}
      <Box className={styles.gridModos}>
        <Box className={mode === WateringOrigin.MANUAL ? styles.cardModoActive : styles.cardModo} onClick={() => setMode(WateringOrigin.MANUAL)}>
          <Box className={mode === WateringOrigin.MANUAL ? styles.iconWrapperActive : styles.iconWrapper}><TouchAppIcon fontSize="large" /></Box>
          <Typography className={mode === WateringOrigin.MANUAL ? styles.modoTitleActive : styles.modoTitle}>Riego Manual</Typography>
          <Typography className={styles.modoDesc}>Toma el control absoluto. El agua solo se activará cuando decidas pulsar el botón.</Typography>
        </Box>

        <Box className={mode === WateringOrigin.RULES ? styles.cardModoActive : styles.cardModo} onClick={() => setMode(WateringOrigin.RULES)}>
          <Box className={mode === WateringOrigin.RULES ? styles.iconWrapperActive : styles.iconWrapper}><TuneIcon fontSize="large" /></Box>
          <Typography className={mode === WateringOrigin.RULES ? styles.modoTitleActive : styles.modoTitle}>Inteligente por Reglas</Typography>
          <Typography className={styles.modoDesc}>Define umbrales de humedad y temperatura para que el sistema riegue por ti.</Typography>
        </Box>

        <Box className={mode === WateringOrigin.AUTOMATIC ? styles.cardModoActive : styles.cardModo} onClick={() => setMode(WateringOrigin.AUTOMATIC)}>
          <Box className={mode === WateringOrigin.AUTOMATIC ? styles.iconWrapperActive : styles.iconWrapper}><PsychologyIcon fontSize="large" /></Box>
          <Typography className={mode === WateringOrigin.AUTOMATIC ? styles.modoTitleActive : styles.modoTitle}>Inteligente por IA</Typography>
          <Typography className={styles.modoDesc}>Un modelo de lenguaje avanzado decide el riego basándose en el clima y especie.</Typography>
        </Box>
      </Box>

      {/* PANEL DINÁMICO DE CONFIGURACIÓN DE RIEGO */}
      <Box className={styles.controlPanel}>
        
        {mode === WateringOrigin.MANUAL && (
          <Box className="text-center py-4">
            <Typography variant="h5" className={styles.panelTitle}>Panel de Control Manual</Typography>
            <Typography className={styles.panelDesc}>Pulsa el botón inferior para activar la bomba de agua en tiempo real.</Typography>
            <button className={styles.btnManual} onClick={activateManual} disabled={sendingOrder} style={{ opacity: sendingOrder ? 0.7 : 1, cursor: sendingOrder ? 'not-allowed' : 'pointer' }}>
              {sendingOrder ? <><CircularProgress size={20} color="inherit" /> Enviando señal...</> : <><WaterIcon /> Activar Riego Ahora</>}
            </button>
          </Box>
        )}

        {mode === WateringOrigin.RULES && (
          <Box>
            <Typography variant="h5" className={styles.panelTitle}>Configuración de Reglas Lógicas</Typography>
            <Typography className={styles.panelDesc}>El sistema evaluará estas tres condiciones. Si la humedad cae por debajo del mínimo, o la temperatura supera el máximo, se iniciará el riego.</Typography>
            <form 
              onSubmit={(e) => { e.preventDefault(); activateRules(minMoisture, maxTemperature, wateringDuration); }} 
              className={styles.configGrid}
            >
              <Box className={styles.inputGroup}>
                <label className={styles.label}>Humedad del Suelo Mínima (%)</label>
                <input type="number" min="0" max="100" className={styles.inputField} value={minMoisture} onChange={(e) => setMinMoisture(parseInt(e.target.value) || 0)}/>
              </Box>
              <Box className={styles.inputGroup}>
                <label className={styles.label}>Temperatura Máxima (°C)</label>
                <input type="number" min="0" max="50" className={styles.inputField} value={maxTemperature} onChange={(e) => setMaxTemperature(parseInt(e.target.value) || 0)}/>
              </Box>
              <Box className={styles.inputGroup}>
                <label className={styles.label}>Duración del Riego (segundos)</label>
                <input type="number" min="1" className={styles.inputField} value={wateringDuration} onChange={(e) => setWateringDuration(parseInt(e.target.value) || 0)}/>
              </Box>
              <Box className="sm:col-span-1 flex items-end">
                <button type="submit" disabled={sendingOrder} className={`${styles.btnGuardar} w-full`}>
                  {sendingOrder ? 'Guardando...' : 'Guardar y Activar Reglas'}
                </button>
              </Box>
            </form>
          </Box>
        )}

        {mode === WateringOrigin.AUTOMATIC && (
          <Box className="py-2">
            <Typography variant="h5" className={styles.panelTitle}>Modelo de Razonamiento LLM</Typography>
            <span className={styles.iaBadge}>Google Gemini Engine Online</span>
            <Typography className="text-gray-600 mt-4 leading-relaxed text-sm mb-6">
              En este modo, las decisiones de riego y el análisis de la telemetría han sido delegadas al modelo fundacional de Google, contextualizado para botánica.
            </Typography>
            
            <Box className="bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-200 p-5 rounded-2xl mb-6 shadow-inner">
              <Box className="flex items-center gap-2 mb-2">
                <AutoAwesomeIcon sx={{ color: '#059669', fontSize: 20 }} />
                <Typography variant="subtitle2" className="font-bold text-emerald-900 uppercase tracking-wider text-xs">
                   Última evaluación de la IA:
                </Typography>
              </Box>
              <Typography className="text-base text-emerald-800 italic font-medium">
                "{aiJustification}"
              </Typography>
            </Box>

            {activeBlock && (
              <Box className="bg-orange-50 border border-orange-200 p-4 rounded-xl mb-6 flex items-start gap-3 shadow-sm">
                <Typography variant="body1" className="text-orange-500 mt-0.5">🔒</Typography>
                <Box>
                  <Typography variant="subtitle2" className="font-bold text-orange-900 uppercase tracking-wider text-xs mb-1">
                    Bloqueo de Seguridad Activo
                  </Typography>
                  <Typography className="text-sm text-orange-800 font-medium">
                    El sistema entra en reposo. {activeBlock}
                  </Typography>
                </Box>
              </Box>
            )}

            <button 
               className={styles.btnGuardar} 
               onClick={activateAI}
              disabled={sendingOrder}
            >
              {sendingOrder ? 'Activando...' : 'Activar Inteligencia Artificial'}
            </button>
          </Box>
        )}
      </Box>
    </Box>
  )
}