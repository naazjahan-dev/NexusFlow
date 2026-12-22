
const mongoose = require("mongoose");
const Device = require("../models/Device");
const Telemetry = require("../models/Telemetry");

// Validate date format and actual calendar date
const isValidDate = (value) => {
  if (
    typeof value !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(value)
  ) {
    return false;
  }

  const date = new Date(`${value}T00:00:00.000Z`);

  return (
    !Number.isNaN(date.getTime()) &&
    date.toISOString().slice(0, 10) === value
  );
};

// Create telemetry date filter
const buildDateFilter = (startDate, endDate) => {
  const filter = {};

  if (startDate || endDate) {
    filter.recordedAt = {};

    if (startDate) {
      filter.recordedAt.$gte = new Date(
        `${startDate}T00:00:00.000Z`
      );
    }

    if (endDate) {
      const endLimit = new Date(
        `${endDate}T00:00:00.000Z`
      );

      endLimit.setUTCDate(endLimit.getUTCDate() + 1);
      filter.recordedAt.$lt = endLimit;
    }
  }

  return filter;
};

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

// Get telemetry readings with pagination and date filtering
const getTelemetry = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { startDate, endDate } = req.query;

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

    if (
      startDate !== undefined &&
      !isValidDate(startDate)
    ) {
      return res.status(400).json({
        message: "Start date must be in YYYY-MM-DD format"
      });
    }

    if (
      endDate !== undefined &&
      !isValidDate(endDate)
    ) {
      return res.status(400).json({
        message: "End date must be in YYYY-MM-DD format"
      });
    }

    if (
      startDate &&
      endDate &&
      startDate > endDate
    ) {
      return res.status(400).json({
        message: "Start date cannot be after end date"
      });
    }

    const page = req.query.page === undefined
      ? 1
      : Number(req.query.page);

    const limit = req.query.limit === undefined
      ? 10
      : Number(req.query.limit);

    if (!Number.isInteger(page) || page < 1) {
      return res.status(400).json({
        message: "Page must be a positive integer"
      });
    }

    if (!Number.isInteger(limit) || limit < 1 || limit > 100) {
      return res.status(400).json({
        message: "Limit must be between 1 and 100"
      });
    }

    const filter = {
      device: device._id,
      ...buildDateFilter(startDate, endDate)
    };

    const skip = (page - 1) * limit;

    const totalRecords = await Telemetry.countDocuments(filter);

    const readings = await Telemetry.find(filter)
      .sort({ recordedAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalPages = Math.ceil(totalRecords / limit);

    return res.status(200).json({
      device: device.deviceName,
      filters: {
        startDate: startDate || null,
        endDate: endDate || null
      },
      pagination: {
        currentPage: page,
        totalPages,
        totalRecords,
        limit
      },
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

// Export device telemetry as CSV
const exportTelemetryCSV = async (req, res) => {
  try {
    const { deviceId } = req.params;
    const { startDate, endDate } = req.query;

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

    if (startDate !== undefined && !isValidDate(startDate)) {
      return res.status(400).json({
        message: "Start date must be in YYYY-MM-DD format"
      });
    }

    if (endDate !== undefined && !isValidDate(endDate)) {
      return res.status(400).json({
        message: "End date must be in YYYY-MM-DD format"
      });
    }

    if (startDate && endDate && startDate > endDate) {
      return res.status(400).json({
        message: "Start date cannot be after end date"
      });
    }

    const filter = {
      device: device._id,
      ...buildDateFilter(startDate, endDate)
    };

    const readings = await Telemetry.find(filter)
      .sort({ recordedAt: -1 })
      .lean();

    const escapeCSV = (value) => {
      const text = value === null || value === undefined
        ? ""
        : String(value);

      return `"${text.replace(/"/g, '""')}"`;
    };

    const rows = [
      ["Temperature", "Humidity", "Recorded At"],
      ...readings.map(reading => [
        reading.temperature,
        reading.humidity,
        reading.recordedAt
          ? new Date(reading.recordedAt).toISOString()
          : ""
      ])
    ];

    const csv = rows
      .map(row => row.map(escapeCSV).join(","))
      .join("\r\n");

    const filename = `telemetry-${deviceId}.csv`;

    res.setHeader("Content-Type", "text/csv; charset=utf-8");
    res.setHeader(
      "Content-Disposition",
      `attachment; filename="${filename}"`
    );

    return res.status(200).send("\uFEFF" + csv);

  } catch (error) {
    console.error("Export telemetry error:", error.message);

    return res.status(500).json({
      message: "Failed to export telemetry data"
    });
  }
};

// Get analytics summary for a device
const getTelemetryAnalytics = async (req, res) => {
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

    const analyticsResult = await Telemetry.aggregate([
      {
        $match: {
          device: device._id
        }
      },
      {
        $group: {
          _id: "$device",
          totalReadings: { $sum: 1 },
          averageTemperature: { $avg: "$temperature" },
          maximumTemperature: { $max: "$temperature" },
          minimumTemperature: { $min: "$temperature" },
          averageHumidity: { $avg: "$humidity" }
        }
      }
    ]);

    const latestReading = await Telemetry.findOne({
      device: device._id
    }).sort({ recordedAt: -1 });

    const analytics = analyticsResult[0] || {
      totalReadings: 0,
      averageTemperature: null,
      maximumTemperature: null,
      minimumTemperature: null,
      averageHumidity: null
    };

    return res.status(200).json({
      message: "Device analytics fetched successfully",
      device: device.deviceName,
      analytics: {
        totalReadings: analytics.totalReadings,
        averageTemperature: analytics.averageTemperature,
        maximumTemperature: analytics.maximumTemperature,
        minimumTemperature: analytics.minimumTemperature,
        averageHumidity: analytics.averageHumidity
      },
      latestReading
    });

  } catch (error) {
    console.error("Get telemetry analytics error:", error.message);

    return res.status(500).json({
      message: "Failed to fetch device analytics"
    });
  }
};

module.exports = {
  addTelemetry,
  getTelemetry,
  exportTelemetryCSV,
  getTelemetryAnalytics
};
