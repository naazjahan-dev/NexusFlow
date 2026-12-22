
const express = require("express");
const router = express.Router();

const {
  addTelemetry,
  getTelemetry,
  getTelemetryAnalytics,
  exportTelemetryCSV
} = require("../controllers/telemetryController");

const authMiddleware = require("../middleware/authMiddleware");

// Authentication required for all telemetry routes
router.use(authMiddleware);

// Add telemetry for a device
router.post("/:deviceId", addTelemetry);

// Export device telemetry as CSV
router.get("/:deviceId/export", exportTelemetryCSV);

// Get device telemetry analytics
router.get("/:deviceId/analytics", getTelemetryAnalytics);

// Get paginated telemetry readings
router.get("/:deviceId", getTelemetry);

module.exports = router;
