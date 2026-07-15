import { useMemo } from 'react'
import { SensorReading } from '../../model/sensorReading'
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'
import { Box, Typography } from '@mui/material'
import styles from './WateringChartStyle.module.css'

export const WateringChart = ({ readings }: { readings: SensorReading[] }) => {

  const { chartData, daysWithWatering, totalWaterings } = useMemo(() => {
    const daysMap = new Map<string, { dayMonth: string, wateringCount: number }>()

    for (let i = 29; i >= 0; i--) {
      const date = new Date()
      date.setDate(date.getDate() - i)

      const year = date.getFullYear()
      const month = (date.getMonth() + 1).toString().padStart(2, '0')
      const day = date.getDate().toString().padStart(2, '0')
      const uniqueKey = `${year}-${month}-${day}`

      const dayMonth = `${day}/${month}`
      daysMap.set(uniqueKey, { dayMonth, wateringCount: 0 })
    }

    let totalWateringsCount = 0
    let daysWithWateringCount = 0

    readings.forEach((reading) => {
      const readingDate = new Date(reading.timestamp)
      const year = readingDate.getFullYear()
      const month = (readingDate.getMonth() + 1).toString().padStart(2, '0')
      const day = readingDate.getDate().toString().padStart(2, '0')
      const uniqueKey = `${year}-${month}-${day}`

      if (daysMap.has(uniqueKey) && reading.wateringEvent) {
        daysMap.get(uniqueKey)!.wateringCount += 1
      }
    })

    const resultArray = Array.from(daysMap.values()).map(d => {
      if (d.wateringCount > 0) {
        totalWateringsCount += d.wateringCount
        daysWithWateringCount += 1
      }
      return d
    })

    return {
      chartData: resultArray,
      daysWithWatering: daysWithWateringCount,
      totalWaterings: totalWateringsCount
    }
  }, [readings])

  return (
    <Box className={styles.card}>
      <Typography className={styles.title}>
        Registro Mensual de Riegos (Últimos 30 días)
      </Typography>

      <Box className={styles.chartContainer}>
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 5 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" vertical={false} />
            <XAxis
              dataKey="dayMonth"
              stroke="#6b7280"
              tick={{ fontSize: 11 }}
              tickMargin={8}
              minTickGap={15}
            />
            <YAxis
              stroke="#6b7280"
              tick={{ fontSize: 12 }}
              allowDecimals={false}
              domain={[0, 'auto']}
            />
            <Tooltip
              cursor={{ fill: '#f0f9ff' }}
              contentStyle={{ borderRadius: '0.75rem', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
              formatter={(value) => [`${value} veces`, 'Riegos registrados']}
              labelFormatter={(label) => `Día: ${label}`}
            />
            <Bar
              dataKey="wateringCount"
              name="Riegos"
              fill="#0ea5e9"
              radius={[4, 4, 0, 0]}
              maxBarSize={40}
            />
          </BarChart>
        </ResponsiveContainer>
      </Box>

      <Box className={styles.summaryBox}>
        <Box className={styles.summaryItem}>
          <Typography className={styles.summaryLabel}>Frecuencia Mensual</Typography>
          <Typography className={styles.summaryValue}>
            {daysWithWatering} de 30 días regados
          </Typography>
        </Box>
        <Box className={styles.summaryItem}>
          <Typography className={styles.summaryLabel}>Activaciones Totales</Typography>
          <Typography className={styles.summaryValue}>
            {totalWaterings} ejecuciones de riego
          </Typography>
        </Box>
      </Box>
    </Box>
  )
}