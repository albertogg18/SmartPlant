import React, { useMemo, useState } from 'react'
import { SensorReading } from '../../model/sensorReading'
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer 
} from 'recharts'
import { Box, Typography, FormGroup, FormControlLabel, Checkbox } from '@mui/material'
import styles from './EvolutionChartStyle.module.css'

export const EvolutionChart = ({ readings }: { readings: SensorReading[] }) => {
  const [visibility, setVisibility] = useState({
    temperature: true,
    airHumidity: true,
    soilMoisture: true,
    luminosity: false, 
  })

  const handleChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setVisibility({
      ...visibility,
      [event.target.name]: event.target.checked,
    })
  }

  const processedData = useMemo(() => {
    if (!readings || readings.length === 0) return []

    const limitDate = new Date()
    limitDate.setDate(limitDate.getDate() - 30)

    return readings
      .filter(reading => new Date(reading.timestamp) >= limitDate)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
      .map(reading => {
        const date = new Date(reading.timestamp)
        const dayMonth = `${date.getDate().toString().padStart(2, '0')}/${(date.getMonth() + 1).toString().padStart(2, '0')}`
        const time = `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}`
        
        return {
          dayMonth,
          fullDateTime: `${dayMonth} ${time}`,
          // Conectamos con el backend usando las claves en inglés y camelCase
          temperature: reading.sensors.temperature,
          airHumidity: reading.sensors.airHumidity,
          soilMoisture: reading.sensors.soilMoisture,
          luminosity: reading.sensors.luminosity
        }
      })
  }, [readings])

  return (
    <Box className={styles.card}>
      <Box className={styles.header}>
        <Typography className={styles.title}>
          Evolución de Sensores (Últimos 30 días)
        </Typography>

        <FormGroup className={styles.controlsGroup} row>
          <FormControlLabel
            control={<Checkbox checked={visibility.temperature} onChange={handleChange} name="temperature" sx={{ color: '#ef4444', '&.Mui-checked': { color: '#ef4444' } }} />}
            label={<span className="text-sm font-medium text-gray-700">Temp.</span>}
          />
          <FormControlLabel
            control={<Checkbox checked={visibility.airHumidity} onChange={handleChange} name="airHumidity" sx={{ color: '#3b82f6', '&.Mui-checked': { color: '#3b82f6' } }} />}
            label={<span className="text-sm font-medium text-gray-700">Hum. Aire</span>}
          />
          <FormControlLabel
            control={<Checkbox checked={visibility.soilMoisture} onChange={handleChange} name="soilMoisture" sx={{ color: '#8b5cf6', '&.Mui-checked': { color: '#8b5cf6' } }} />}
            label={<span className="text-sm font-medium text-gray-700">Hum. Suelo</span>}
          />
          <FormControlLabel
            control={<Checkbox checked={visibility.luminosity} onChange={handleChange} name="luminosity" sx={{ color: '#eab308', '&.Mui-checked': { color: '#eab308' } }} />}
            label={<span className="text-sm font-medium text-gray-700">Luminosidad</span>}
          />
        </FormGroup>
      </Box>

      <Box className={styles.chartContainer}>
        {processedData.length > 0 ? (
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={processedData} margin={{ top: 5, right: 30, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
              
              <XAxis 
                dataKey="dayMonth" 
                stroke="#6b7280" 
                tick={{ fontSize: 12 }} 
                tickMargin={10} 
                minTickGap={40} 
              />
              
              <YAxis yAxisId="left" stroke="#6b7280" tick={{ fontSize: 12 }} domain={[0, 'auto']} />
              
              {visibility.luminosity && (
                <YAxis yAxisId="right" orientation="right" stroke="#eab308" tick={{ fontSize: 12 }} />
              )}

              <Tooltip 
                labelFormatter={(label, payload) => {
                  if (payload && payload.length > 0) {
                    return payload[0].payload.fullDateTime
                  }
                  return label
                }}
                contentStyle={{ borderRadius: '0.75rem', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              />
              <Legend verticalAlign="top" height={36} />

              {visibility.temperature && (
                <Line yAxisId="left" type="monotone" dataKey="temperature" name="Temperatura (°C)" stroke="#ef4444" strokeWidth={2} dot={false} activeDot={{ r: 6 }} />
              )}
              {visibility.airHumidity && (
                <Line yAxisId="left" type="monotone" dataKey="airHumidity" name="Hum. Aire (%)" stroke="#3b82f6" strokeWidth={2} dot={false} activeDot={{ r: 6 }} />
              )}
              {visibility.soilMoisture && (
                <Line yAxisId="left" type="monotone" dataKey="soilMoisture" name="Hum. Suelo (%)" stroke="#8b5cf6" strokeWidth={2} dot={false} activeDot={{ r: 6 }} />
              )}
              {visibility.luminosity && (
                <Line yAxisId="right" type="monotone" dataKey="luminosity" name="Luz (lux)" stroke="#eab308" strokeWidth={2} dot={false} activeDot={{ r: 6 }} />
              )}
            </LineChart>
          </ResponsiveContainer>
        ) : (
          <Box className="w-full h-full flex items-center justify-center text-gray-500">
            No hay datos en los últimos 30 días.
          </Box>
        )}
      </Box>
    </Box>
  )
}