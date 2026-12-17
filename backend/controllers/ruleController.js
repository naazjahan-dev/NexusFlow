const mongoose = require("mongoose");
const Rule = require("../models/Rule");
const Device = require("../models/Device");

// Decimal numeric strings only, e.g. "25", "-3.5", ".5", "1e2".
// Rejects "", "   ", "0x10", "abc" and "1,5".
const NUMERIC_STRING = /^[+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?$/;

// Returns a finite number, or NaN when the value is not an acceptable threshold.
// Accepts real finite numbers and non-empty numeric strings. Rejects blank
// strings, arrays, objects, booleans, null, undefined, hexadecimal strings,
// NaN and Infinity.
const parseThreshold = (value) => {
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

// Create a new rule
const addRule = async (req, res) => {
  try {
    // Validate that the request body exists and is an object
    if (!isJsonObject(req.body)) {
      return res.status(400).json({
        message: "Request body must be a JSON object"
      });
    }

    const {
      ruleName,
      deviceId,
      parameter,
      condition,
      threshold
    } = req.body;

    const parsedThreshold = parseThreshold(threshold);

    if (
      typeof ruleName !== "string" ||
      !ruleName.trim() ||
      !deviceId ||
      !parameter ||
      !condition ||
      Number.isNaN(parsedThreshold)
    ) {
      return res.status(400).json({
        message: "Please provide all valid rule details"
      });
    }

    if (!mongoose.isValidObjectId(deviceId)) {
      return res.status(400).json({
        message: "Invalid device ID"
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

    const rule = await Rule.create({
      ruleName: ruleName.trim(),
      device: device._id,
      parameter,
      condition,
      threshold: parsedThreshold,
      owner: req.user.userId
    });

    return res.status(201).json({
      message: "Rule created successfully",
      rule
    });

  } catch (error) {
    console.error("Add rule error:", error.message);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: error.message
      });
    }

    return res.status(500).json({
      message: "Failed to create rule"
    });
  }
};

// Get all rules of logged-in user
const getRules = async (req, res) => {
  try {
    const rules = await Rule.find({
      owner: req.user.userId
    }).populate("device", "deviceName deviceId");

    return res.status(200).json({
      count: rules.length,
      rules
    });

  } catch (error) {
    console.error("Get rules error:", error.message);

    return res.status(500).json({
      message: "Failed to retrieve rules"
    });
  }
};

// Update a rule
const updateRule = async (req, res) => {
  try {
    const { ruleId } = req.params;

    if (!mongoose.isValidObjectId(ruleId)) {
      return res.status(400).json({
        message: "Invalid rule ID"
      });
    }

    // Validate that the request body exists and is an object
    if (!isJsonObject(req.body)) {
      return res.status(400).json({
        message: "Request body must be a JSON object"
      });
    }

    const allowedUpdates = [
      "ruleName",
      "parameter",
      "condition",
      "threshold",
      "isActive"
    ];

    const updates = {};

    for (const key of allowedUpdates) {
      if (req.body[key] !== undefined) {
        updates[key] = req.body[key];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No valid fields provided for update"
      });
    }

    if (
      updates.ruleName !== undefined &&
      (typeof updates.ruleName !== "string" ||
       !updates.ruleName.trim())
    ) {
      return res.status(400).json({
        message: "Rule name cannot be empty"
      });
    }

    if (updates.ruleName !== undefined) {
      updates.ruleName = updates.ruleName.trim();
    }

    if (updates.threshold !== undefined) {
      const parsedThreshold = parseThreshold(updates.threshold);

      if (Number.isNaN(parsedThreshold)) {
        return res.status(400).json({
          message: "Threshold must be a valid number"
        });
      }

      updates.threshold = parsedThreshold;
    }

    // isActive must be an actual boolean (no coercion of null, strings or numbers)
    if (
      updates.isActive !== undefined &&
      typeof updates.isActive !== "boolean"
    ) {
      return res.status(400).json({
        message: "isActive must be true or false"
      });
    }

    const rule = await Rule.findOneAndUpdate(
      {
        _id: ruleId,
        owner: req.user.userId
      },
      updates,
      {
        new: true,
        runValidators: true
      }
    );

    if (!rule) {
      return res.status(404).json({
        message: "Rule not found"
      });
    }

    return res.status(200).json({
      message: "Rule updated successfully",
      rule
    });

  } catch (error) {
    console.error("Update rule error:", error.message);

    if (error.name === "ValidationError" ||
        error.name === "CastError") {
      return res.status(400).json({
        message: error.message
      });
    }

    return res.status(500).json({
      message: "Failed to update rule"
    });
  }
};

// Delete a rule
const deleteRule = async (req, res) => {
  try {
    const { ruleId } = req.params;

    if (!mongoose.isValidObjectId(ruleId)) {
      return res.status(400).json({
        message: "Invalid rule ID"
      });
    }

    const rule = await Rule.findOneAndDelete({
      _id: ruleId,
      owner: req.user.userId
    });

    if (!rule) {
      return res.status(404).json({
        message: "Rule not found"
      });
    }

    return res.status(200).json({
      message: "Rule deleted successfully"
    });

  } catch (error) {
    console.error("Delete rule error:", error.message);

    return res.status(500).json({
      message: "Failed to delete rule"
    });
  }
};

module.exports = {
  addRule,
  getRules,
  updateRule,
  deleteRule
};