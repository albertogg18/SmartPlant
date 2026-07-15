import { useState, useEffect } from 'react'
import { SensorReading } from '../model/sensorReading'
import { getReadingHistory } from '../services/readingsService'

type UseReadingsResult = {
  readings: SensorReading[] | null
  loading: boolean
  error: string | null
}

export const useReadings = (): UseReadingsResult => {
  const [readings, setReadings] = useState<SensorReading[]>([])
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    const fetchReadings = async (isFirstLoad: boolean) => {
      try {
        if (isFirstLoad) {
          setLoading(true)
        }
        
        const data = await getReadingHistory()
        
        setReadings(data)
        setError(null)
      } catch (err) {
        setError((err as Error).message)
      } finally {
        if (isFirstLoad) {
          setLoading(false)
        }
      }
    }

    fetchReadings(true)

    const interval = setInterval(() => {
      fetchReadings(false)
    }, 15000)

    return () => clearInterval(interval)
  }, [])

  return { readings, loading, error }
}