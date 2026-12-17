const mongoose = require("mongoose");
const Telemetry = require("../models/Telemetry");
const Device = require("../models/Device");
const Rule = require("../models/Rule");
const Alert = require("../models/Alert");

// Decimal numeric strings only, e.g. "25", "-3.5", ".5", "1e2".
// Rejects "", "   ", "0x10", "abc" and "1,5".
const NUMERIC_STRING = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;

// Returns a finite number, or NaN when the value is not an acceptable reading.
// Accepts real numbers and numeric strings. Rejects undefined, null, booleans,
// arrays, objects, empty or blank strings, NaN and Infinity.
const parseReading = (value) => {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : NaN;
  }

  if (typeof value === "string") {
    const trimmed = value.trim();

    if (!NUMERIC_STRING.test(trimmed)) {
      return NaN;
    }

    const parsed = Number(trimmed);
    return Number.isFinite(parsed) ? parsed : NaN;
  }

  return NaN;
};

// True only for a plain JSON object (not null, not an array)
const isJsonObject = (value) =>
  typeof value === "object" && value !== null && !Array.isArray(value);

// Check whether a rule condition is satisfied
const checkRule = (value, condition, threshold) => {
  if (condition === "greater_than") {
    return value > threshold;
  }

  if (condition === "less_than") {
    return value < threshold;
  }

  if (condition === "equal_to") {
    return value === threshold;
  }

  return false;
};

// Save telemetry and generate alerts when rules are triggered
const addTelemetry = async (req, res) => {
  try {
    const { deviceId } = req.params;

    // Validate device ID before querying MongoDB
    if (!mongoose.isValidObjectId(deviceId)) {
      return res.status(400).json({
        message: "Invalid device ID"
      });
    }

    // Validate that the request body exists and is an object
    if (!isJsonObject(req.body)) {
      return res.status(400).json({
        message: "Request body must be a JSON object"
      });
    }

    const temperature = parseReading(req.body.temperature);
    const humidity = parseReading(req.body.humidity);

    if (Number.isNaN(temperature) || Number.isNaN(humidity)) {
      return res.status(400).json({
        message: "Valid temperature and humidity are required"
      });
    }

    // Verify device ownership
    const device = await Device.findOne({
      _id: deviceId,
      owner: req.user.userId
    });

    if (!device) {
      return res.status(404).json({
        message: "Device not found"
      });
    }

    // Find active rules for this device and user
    const rules = await Rule.find({
      device: device._id,
      owner: req.user.userId,
      isActive: true
    });

    // Build the telemetry reading in memory (nothing is written yet)
    const telemetry = new Telemetry({
      device: device._id,
      temperature,
      humidity
    });

    // Evaluate every active rule and prepare alerts in memory
    const alerts = [];

    for (const rule of rules) {
      const actualValue = telemetry[rule.parameter];

      const isTriggered = checkRule(
        actualValue,
        rule.condition,
        rule.threshold
      );

      if (isTriggered) {
        alerts.push(
          new Alert({
            device: device._id,
            rule: rule._id,
            owner: req.user.userId,
            parameter: rule.parameter,
            actualValue,
            threshold: rule.threshold,
            message: `${rule.parameter} is ${actualValue}. Rule condition ${rule.condition} ${rule.threshold} was triggered.`
          })
        );
      }
    }

    // Validate the reading and every alert BEFORE writing anything,
    // so a bad alert cannot leave a saved reading behind
    await Promise.all([
      telemetry.validate(),
      ...alerts.map((alert) => alert.validate())
    ]);

    // Save telemetry
    await telemetry.save();

    // Save all alerts in a single bulk insert
    let triggeredAlerts = [];

    if (alerts.length > 0) {
      try {
        triggeredAlerts = await Alert.insertMany(alerts);
      } catch (alertError) {
        // The reading is already saved, so keep it and report the alert failure
        console.error("Alert creation error:", alertError.message);

        return res.status(201).json({
          message: "Telemetry saved successfully, but alert generation failed.",
          telemetry,
          triggeredAlerts: []
        });
      }
    }

    return res.status(201).json({
      message: "Telemetry data saved successfully",
      telemetry,
      triggeredAlerts
    });

  } catch (error) {
    console.error("Add telemetry error:", error.message);

    return res.status(500).json({
      message: "Failed to save telemetry data"
    });
  }
};

// Get telemetry data for a device
const getTelemetry = async (req, res) => {
  try {
    const { deviceId } = req.params;

    // Validate device ID before querying MongoDB
    if (!mongoose.isValidObjectId(deviceId)) {
      return res.status(400).json({
        message: "Invalid device ID"
      });
    }

    // Verify device ownership
    const device = await Device.findOne({
      _id: deviceId,
      owner: req.user.userId
    });

    if (!device) {
      return res.status(404).json({
        message: "Device not found"
      });
    }

    // Retrieve latest 100 readings
    const telemetry = await Telemetry.find({
      device: device._id
    })
      .sort({ recordedAt: -1 })
      .limit(100);

    return res.status(200).json({
      message: "Telemetry data retrieved successfully",
      count: telemetry.length,
      telemetry
    });

  } catch (error) {
    console.error("Get telemetry error:", error.message);

    return res.status(500).json({
      message: "Failed to retrieve telemetry data"
    });
  }
};

module.exports = {
  addTelemetry,
  getTelemetry
};