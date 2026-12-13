
const mongoose = require("mongoose");

const deviceSchema = new mongoose.Schema(
  {
    deviceName: {
      type: String,
      required: true,
      trim: true
    },

    deviceType: {
      type: String,
      required: true,
      trim: true
    },

    deviceId: {
      type: String,
      required: true,
      unique: true,
      trim: true
    },

    location: {
      type: String,
      default: ""
    },

    status: {
      type: String,
      enum: ["online", "offline"],
      default: "offline"
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Device", deviceSchema);
