
const mongoose = require("mongoose");
const Device = require("../models/Device");
const Telemetry = require("../models/Telemetry");

// Add telemetry for a device
const addTelemetry = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { temperature, humidity } = req.body;

    if (!mongoose.Types.ObjectId.isValid(deviceId)) {
      return res.status(400).json({
        message: "Invalid device ID format"
      });
    }

    if (
      typeof temperature !== "number" ||
      !Number.isFinite(temperature) ||
      typeof humidity !== "number" ||
      !Number.isFinite(humidity)
    ) {
      return res.status(400).json({
        message: "Temperature and humidity must be valid numbers"
      });
    }

    if (humidity < 0 || humidity > 100) {
      return res.status(400).json({
        message: "Humidity must be between 0 and 100"
      });
    }

    const device = await Device.findOne({
      _id: deviceId,
      owner: req.user.userId
    });

    if (!device) {
      return res.status(404).json({
        message: "Device not found"
      });
    }

    const telemetry = await Telemetry.create({
      device: device._id,
      temperature,
      humidity
    });

    return res.status(201).json({
      message: "Telemetry recorded successfully",
      telemetry
    });
  } catch (error) {
    console.error("Add telemetry error:", error.message);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Invalid telemetry data",
        errors: Object.values(error.errors).map(item => item.message)
      });
    }

    return res.status(500).json({
      message: "Failed to record telemetry"
    });
  }
};

// Get telemetry readings for a device
const getTelemetry = async (req, res) => {
  try {
    const { deviceId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(deviceId)) {
      return res.status(400).json({
        message: "Invalid device ID format"
      });
    }

    const device = await Device.findOne({
      _id: deviceId,
      owner: req.user.userId
    });

    if (!device) {
      return res.status(404).json({
        message: "Device not found"
      });
    }

    const requestedLimit = req.query.limit === undefined
      ? 50
      : Number(req.query.limit);

    if (
      !Number.isInteger(requestedLimit) ||
      requestedLimit < 1 ||
      requestedLimit > 100
    ) {
      return res.status(400).json({
        message: "Limit must be a number between 1 and 100"
      });
    }

    const readings = await Telemetry.find({
      device: device._id
    })
      .sort({ recordedAt: -1 })
      .limit(requestedLimit);

    return res.status(200).json({
      device: device.deviceName,
      count: readings.length,
      readings
    });
  } catch (error) {
    console.error("Get telemetry error:", error.message);

    return res.status(500).json({
      message: "Failed to fetch telemetry"
    });
  }
};

module.exports = {
  addTelemetry,
  getTelemetry
};
