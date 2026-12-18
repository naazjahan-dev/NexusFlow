const express = require("express");
const router = express.Router();

const {
  addTelemetry,
  getTelemetry
} = require("../controllers/telemetryController");

const authMiddleware = require("../middleware/authMiddleware");

router.use(authMiddleware);

router.post("/:deviceId", addTelemetry);
router.get("/:deviceId", getTelemetry);

module.exports = router;