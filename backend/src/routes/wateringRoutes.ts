import { Router } from 'express'
import { activateManualWatering, updateConfiguration, checkWateringState } from '../controllers/wateringController'

const router = Router()

/**
 * POST /activate
 * Triggers a manual watering event from the frontend.
 */
router.post('/activate', activateManualWatering)

/**
 * POST /config
 * Updates the system configuration (mode, rules, etc.) from the frontend.
 */
router.post('/config', updateConfiguration)

/**
 * GET /state
 * Used by the ESP32 polling system to check if it needs to water the plant.
 */
router.get('/state', checkWateringState)

export default router