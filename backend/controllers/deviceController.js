const mongoose = require("mongoose");
const Device = require("../models/Device");

// Add a new device
const addDevice = async (req, res) => {
  try {
    const { deviceName, deviceType, deviceId, location } = req.body;

    if (
      typeof deviceName !== "string" ||
      !deviceName.trim() ||
      typeof deviceType !== "string" ||
      !deviceType.trim() ||
      typeof deviceId !== "string" ||
      !deviceId.trim()
    ) {
      return res.status(400).json({
        message: "Device name, type and ID are required"
      });
    }

    // Location is optional, but if provided it must be a string
    if (location !== undefined && typeof location !== "string") {
      return res.status(400).json({
        message: "Location must be a string"
      });
    }

    const existingDevice = await Device.findOne({
      deviceId: deviceId.trim()
    });

    if (existingDevice) {
      return res.status(409).json({
        message: "Device ID already exists"
      });
    }

    const device = await Device.create({
      deviceName: deviceName.trim(),
      deviceType: deviceType.trim(),
      deviceId: deviceId.trim(),
      location: location !== undefined ? location.trim() : undefined,
      owner: req.user.userId
    });

    return res.status(201).json({
      message: "Device added successfully",
      device
    });

  } catch (error) {
    console.error("Add device error:", error.message);

    if (error.code === 11000) {
      return res.status(409).json({
        message: "Device ID already exists"
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: error.message
      });
    }

    return res.status(500).json({
      message: "Failed to add device"
    });
  }
};

// Get all devices belonging to logged-in user
const getDevices = async (req, res) => {
  try {
    const devices = await Device.find({
      owner: req.user.userId
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      count: devices.length,
      devices
    });

  } catch (error) {
    console.error("Get devices error:", error.message);

    return res.status(500).json({
      message: "Failed to fetch devices"
    });
  }
};

// Get one device
const getDeviceById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid device ID"
      });
    }

    const device = await Device.findOne({
      _id: id,
      owner: req.user.userId
    });

    if (!device) {
      return res.status(404).json({
        message: "Device not found"
      });
    }

    return res.status(200).json({ device });

  } catch (error) {
    console.error("Get device error:", error.message);

    return res.status(500).json({
      message: "Failed to fetch device"
    });
  }
};

// Update device
const updateDevice = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid device ID"
      });
    }

    const allowedFields = [
      "deviceName",
      "deviceType",
      "location",
      "status"
    ];

    const updates = {};

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No valid fields provided for update"
      });
    }

    if (
      updates.deviceName !== undefined &&
      (typeof updates.deviceName !== "string" ||
       !updates.deviceName.trim())
    ) {
      return res.status(400).json({
        message: "Device name cannot be empty"
      });
    }

    if (
      updates.deviceType !== undefined &&
      (typeof updates.deviceType !== "string" ||
       !updates.deviceType.trim())
    ) {
      return res.status(400).json({
        message: "Device type cannot be empty"
      });
    }

    if (
      updates.location !== undefined &&
      typeof updates.location !== "string"
    ) {
      return res.status(400).json({
        message: "Location must be a string"
      });
    }

    if (updates.deviceName !== undefined) {
      updates.deviceName = updates.deviceName.trim();
    }

    if (updates.deviceType !== undefined) {
      updates.deviceType = updates.deviceType.trim();
    }

    if (updates.location !== undefined) {
      updates.location = updates.location.trim();
    }

    const device = await Device.findOneAndUpdate(
      {
        _id: id,
        owner: req.user.userId
      },
      { $set: updates },
      {
        new: true,
        runValidators: true
      }
    );

    if (!device) {
      return res.status(404).json({
        message: "Device not found"
      });
    }

    return res.status(200).json({
      message: "Device updated successfully",
      device
    });

  } catch (error) {
    console.error("Update device error:", error.message);

    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: error.message
      });
    }

    return res.status(500).json({
      message: "Failed to update device"
    });
  }
};

// Delete device
const deleteDevice = async (req, res) => {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        message: "Invalid device ID"
      });
    }

    const device = await Device.findOneAndDelete({
      _id: id,
      owner: req.user.userId
    });

    if (!device) {
      return res.status(404).json({
        message: "Device not found"
      });
    }

    return res.status(200).json({
      message: "Device deleted successfully"
    });

  } catch (error) {
    console.error("Delete device error:", error.message);

    return res.status(500).json({
      message: "Failed to delete device"
    });
  }
};

module.exports = {
  addDevice,
  getDevices,
  getDeviceById,
  updateDevice,
  deleteDevice
};