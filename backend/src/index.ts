import 'dotenv/config'
import cors from 'cors'
import express from 'express'
import connectDatabase from './config/database'
import SystemConfig from './models/systemConfig'

// Importamos nuestras nuevas rutas en TS
import sensorReadingRoutes from './routes/readingRoutes'
import wateringRoutes from './routes/wateringRoutes'

// Inicializar app
const app = express()

// Middlewares
app.use(cors())
app.use(express.json())

/**
 * Ensures that at least one configuration document exists in the database.
 * If not, it creates a default one.
 */
const initializeConfiguration = async () => {
  try {
    const config = await SystemConfig.findOne()
    if (!config) {
      console.log('Creating initial configuration document in MongoDB...')
      await SystemConfig.create({})
    } else {
      console.log('Configuration loaded from MongoDB.')
    }
  } catch (error) {
    console.error('Error initializing configuration:', error)
  }
}

// Connect to the database and initialize config
connectDatabase().then(() => {
  initializeConfiguration()
})

// Load routes
// Fíjate que aquí asignamos el prefijo base en inglés para que coincida con lo que hemos puesto en main.cpp
app.use('/api', sensorReadingRoutes)
app.use('/api/watering', wateringRoutes)

// Start the server
const PORT = process.env.PORT || 3000

app.listen(PORT as number, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`)
  console.log('Waiting for sensor data...')
})