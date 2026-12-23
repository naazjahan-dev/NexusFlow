
const mongoose = require("mongoose");
const Device = require("../models/Device");

// Validate MongoDB document IDs
const isValidDeviceId = (id) => {
  return mongoose.Types.ObjectId.isValid(id);
};

// Handle database errors
const handleDatabaseError = (error, res, action) => {
  console.error(`${action} error:`, error.message);

  if (error.code === 11000) {
    return res.status(409).json({
      message: "Device ID already exists"
    });
  }

  if (error.name === "ValidationError") {
    return res.status(400).json({
      message: "Invalid device information",
      errors: Object.values(error.errors).map(item => item.message)
    });
  }

  if (error.name === "CastError") {
    return res.status(400).json({
      message: "Invalid device ID or field value"
    });
  }

  return res.status(500).json({
    message: `Failed to ${action.toLowerCase()} device`
  });
};

// Add a new device
const addDevice = async (req, res) => {
  try {
    const { deviceName, deviceType, deviceId, location } = req.body;

    if (!deviceName?.trim() || !deviceType?.trim() || !deviceId?.trim()) {
      return res.status(400).json({
        message: "Device name, type and ID are required"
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
      location: location?.trim() || "",
      owner: req.user.userId
    });

    return res.status(201).json({
      message: "Device added successfully",
      device
    });
  } catch (error) {
    return handleDatabaseError(error, res, "Add");
  }
};

// Get all devices with search, filtering, sorting and pagination
const getDevices = async (req, res) => {
  try {
    const {
      search,
      deviceType,
      status,
      sortBy = "createdAt",
      order = "desc",
      page = "1",
      limit = "10"
    } = req.query;

    const currentPage = Number(page);
    const pageLimit = Number(limit);

    if (
      !Number.isInteger(currentPage) ||
      !Number.isInteger(pageLimit) ||
      currentPage < 1 ||
      pageLimit < 1 ||
      pageLimit > 100
    ) {
      return res.status(400).json({
        message: "Page must be positive and limit must be between 1 and 100"
      });
    }

    const allowedSortFields = [
      "createdAt",
      "deviceName",
      "deviceType",
      "status"
    ];

    if (!allowedSortFields.includes(sortBy)) {
      return res.status(400).json({
        message: "Invalid sortBy field",
        allowedFields: allowedSortFields
      });
    }

    if (!["asc", "desc"].includes(order.toLowerCase())) {
      return res.status(400).json({
        message: "Order must be asc or desc"
      });
    }

    const escapeRegex = (value) =>
      value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const filter = {
      owner: req.user.userId
    };

    if (search?.trim()) {
      const searchRegex = new RegExp(
        escapeRegex(search.trim()),
        "i"
      );

      filter.$or = [
        { deviceName: searchRegex },
        { deviceType: searchRegex },
        { deviceId: searchRegex },
        { location: searchRegex }
      ];
    }

    if (deviceType?.trim()) {
      filter.deviceType = new RegExp(
        `^${escapeRegex(deviceType.trim())}$`,
        "i"
      );
    }

    if (status) {
      if (!["online", "offline"].includes(status.toLowerCase())) {
        return res.status(400).json({
          message: "Status must be online or offline"
        });
      }

      filter.status = status.toLowerCase();
    }

    const sortOrder = order.toLowerCase() === "asc" ? 1 : -1;
    const skip = (currentPage - 1) * pageLimit;

    const [devices, totalDevices] = await Promise.all([
      Device.find(filter)
        .sort({ [sortBy]: sortOrder })
        .skip(skip)
        .limit(pageLimit),

      Device.countDocuments(filter)
    ]);

    return res.status(200).json({
      message: "Devices fetched successfully",
      pagination: {
        totalDevices,
        currentPage,
        totalPages: Math.ceil(totalDevices / pageLimit),
        pageLimit
      },
      filters: {
        search: search || "",
        deviceType: deviceType || "",
        status: status || ""
      },
      sorting: {
        sortBy,
        order: order.toLowerCase()
      },
      count: devices.length,
      devices
    });
  } catch (error) {
    return handleDatabaseError(error, res, "Fetch");
  }
};

// Get one device
const getDeviceById = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidDeviceId(id)) {
      return res.status(400).json({
        message: "Invalid device ID format"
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
    return handleDatabaseError(error, res, "Fetch");
  }
};

// Update device
const updateDevice = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidDeviceId(id)) {
      return res.status(400).json({
        message: "Invalid device ID format"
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
        if (
          typeof req.body[field] === "string" &&
          !req.body[field].trim()
        ) {
          return res.status(400).json({
            message: `${field} cannot be empty`
          });
        }

        updates[field] = typeof req.body[field] === "string"
          ? req.body[field].trim()
          : req.body[field];
      }
    }

    if (Object.keys(updates).length === 0) {
      return res.status(400).json({
        message: "No valid fields provided for update"
      });
    }

    const device = await Device.findOneAndUpdate(
      {
        _id: id,
        owner: req.user.userId
      },
      { $set: updates },
      { new: true, runValidators: true }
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
    return handleDatabaseError(error, res, "Update");
  }
};

// Delete device
const deleteDevice = async (req, res) => {
  try {
    const { id } = req.params;

    if (!isValidDeviceId(id)) {
      return res.status(400).json({
        message: "Invalid device ID format"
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
    return handleDatabaseError(error, res, "Delete");
  }
};

module.exports = {
  addDevice,
  getDevices,
  getDeviceById,
  updateDevice,
  deleteDevice
};
