import { Router } from 'express'
// Importamos directamente las funciones del controlador
import { receiveSensorData, getReadingHistory } from '../controllers/readingController'

const router = Router()

/**
 * POST /sensors
 * Receives and saves a new sensor reading from the ESP32.
 */
router.post('/sensors', receiveSensorData)

/**
 * GET /sensors/history
 * Retrieves the complete history of sensor readings for the frontend.
 */
router.get('/sensors/history', getReadingHistory)

export default router