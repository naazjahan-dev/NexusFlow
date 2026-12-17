
const express = require("express");
const router = express.Router();

const {
  addTelemetry,
  getTelemetry
} = require("../controllers/telemetryController");

const authMiddleware = require("../middleware/authMiddleware");

// All telemetry routes require authentication
router.use(authMiddleware);

// Save telemetry data for a device
router.post("/:deviceId", addTelemetry);

// Get telemetry history for a device
router.get("/:deviceId", getTelemetry);

module.exports = router;
