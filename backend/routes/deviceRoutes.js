
const express = require("express");
const router = express.Router();

const {
  addDevice,
  getDevices,
  getDeviceById,
  updateDevice,
  deleteDevice
} = require("../controllers/deviceController");

const authMiddleware = require("../middleware/authMiddleware");

// All device routes require login
router.use(authMiddleware);

router.post("/", addDevice);
router.get("/", getDevices);
router.get("/:id", getDeviceById);
router.put("/:id", updateDevice);
router.delete("/:id", deleteDevice);

module.exports = router;
