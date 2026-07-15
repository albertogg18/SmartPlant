import { Alert, Box, CircularProgress, Typography } from '@mui/material'
import styles from './ChartsStyle.module.css'

import { useReadings } from '../../hooks/useReadings'
import { EvolutionChart } from '../../components/EvolutionChart/EvolutionChart'
import { WateringChart } from '../../components/WateringChart/WateringChart'

export const Charts = () => {
  const { readings, loading, error } = useReadings()
  
  return (
    <Box>
      <Box className={styles.headerBox}>
        <Typography variant="h3" component="h1" className={styles.title}>
          Análisis Gráfico
        </Typography>
        <Typography variant="subtitle1" className={styles.subtitle}>
          Comparativa visual de temperatura, humedad y luminosidad
        </Typography>
      </Box>

      {loading ? (
        <Box className="flex justify-center mt-10">
          <CircularProgress color="success" />
        </Box>
      ) : error ? (
        <Alert severity="error" className="rounded-xl">{error}</Alert>
      ) : (
        <Box>
          <EvolutionChart readings={readings || []} />
          <WateringChart readings={readings || []} />
        </Box>
      )}
    </Box>
  )
}