import { Container, Typography, CircularProgress, Alert, Box } from '@mui/material'

import { ReadingsTable } from '../../components/ReadingsTable/ReadingsTable'
import { useReadings } from '../../hooks/useReadings'

import styles from './HistoryStyle.module.css'

export const History = () => {
  // Traducimos las variables del hook
  const { readings, loading, error } = useReadings()
  
  return (
    <Container maxWidth="lg" className={styles.container}>
      
      <Box className={styles.headerBox}>
        <Typography variant="h3" component="h1" className={styles.title}>
          Monitorización de la planta doméstica
        </Typography>
        <Typography variant="subtitle1" className={styles.subtitle}>
          Historial sobre el estado de la planta
        </Typography>
      </Box>

      {loading ? (
        <Box className={styles.loaderBox}>
          <CircularProgress color="success" />
        </Box>
      ) : error ? (
        <Alert severity="error" className={styles.alert}>{error}</Alert>
      ) : (
        <ReadingsTable readings={readings || []} />
      )}
    </Container>
  )
}