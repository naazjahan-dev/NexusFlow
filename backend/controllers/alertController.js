const mongoose = require("mongoose");
const Alert = require("../models/Alert");

// Register the models used by populate(), so it works even if other
// route files have not loaded them first
require("../models/Device");
require("../models/Rule");

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 50;
const MAX_LIMIT = 100;

// Parse a query-string value as a positive integer.
// Returns the default when the value is absent, or NaN when it is not
// a positive whole number (e.g. "0", "-1", "1.5", "abc", "", "1e2").
const parsePositiveInt = (value, defaultValue) => {
  if (value === undefined) {
    return defaultValue;
  }

  if (typeof value !== "string" || !/^\d+$/.test(value)) {
    return NaN;
  }

  const parsed = Number(value);

  return Number.isSafeInteger(parsed) && parsed >= 1 ? parsed : NaN;
};

// Get alerts for logged-in user (paginated)
const getAlerts = async (req, res) => {
  try {
    const page = parsePositiveInt(req.query.page, DEFAULT_PAGE);
    const requestedLimit = parsePositiveInt(req.query.limit, DEFAULT_LIMIT);

    if (Number.isNaN(page)) {
      return res.status(400).json({
        message: "Page must be a positive integer"
      });
    }

    if (Number.isNaN(requestedLimit)) {
      return res.status(400).json({
        message: "Limit must be a positive integer"
      });
    }

    // Values above the maximum are capped, not rejected
    const limit = Math.min(requestedLimit, MAX_LIMIT);
    const skip = (page - 1) * limit;

    if (!Number.isSafeInteger(skip)) {
      return res.status(400).json({
        message: "Page is too large"
      });
    }

    const filter = {
      owner: req.user.userId
    };

    const [totalCount, alerts] = await Promise.all([
      Alert.countDocuments(filter),
      Alert.find(filter)
        .populate("device", "deviceName deviceId")
        .populate("rule", "ruleName")
        .sort({ triggeredAt: -1 })
        .skip(skip)
        .limit(limit)
    ]);

    return res.status(200).json({
      count: alerts.length,
      totalCount,
      currentPage: page,
      totalPages: Math.ceil(totalCount / limit),
      limit,
      alerts
    });

  } catch (error) {
    console.error("Get alerts error:", error.message);

    return res.status(500).json({
      message: "Failed to retrieve alerts"
    });
  }
};

// Mark an alert as read
const markAlertRead = async (req, res) => {
  try {
    const { alertId } = req.params;

    if (!mongoose.isValidObjectId(alertId)) {
      return res.status(400).json({
        message: "Invalid alert ID"
      });
    }

    const alert = await Alert.findOneAndUpdate(
      {
        _id: alertId,
        owner: req.user.userId
      },
      { isRead: true },
      {
        new: true,
        runValidators: true
      }
    )
      .populate("device", "deviceName deviceId")
      .populate("rule", "ruleName");

    if (!alert) {
      return res.status(404).json({
        message: "Alert not found"
      });
    }

    return res.status(200).json({
      message: "Alert marked as read",
      alert
    });

  } catch (error) {
    console.error("Mark alert error:", error.message);

    return res.status(500).json({
      message: "Failed to update alert"
    });
  }
};

// Delete an alert
const deleteAlert = async (req, res) => {
  try {
    const { alertId } = req.params;

    if (!mongoose.isValidObjectId(alertId)) {
      return res.status(400).json({
        message: "Invalid alert ID"
      });
    }

    const alert = await Alert.findOneAndDelete({
      _id: alertId,
      owner: req.user.userId
    });

    if (!alert) {
      return res.status(404).json({
        message: "Alert not found"
      });
    }

    return res.status(200).json({
      message: "Alert deleted successfully"
    });

  } catch (error) {
    console.error("Delete alert error:", error.message);

    return res.status(500).json({
      message: "Failed to delete alert"
    });
  }
};

module.exports = {
  getAlerts,
  markAlertRead,
  deleteAlert
};