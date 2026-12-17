
const mongoose = require("mongoose");

const alertSchema = new mongoose.Schema(
  {
    device: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Device",
      required: true
    },

    rule: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Rule",
      required: true
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },

    parameter: {
      type: String,
      enum: ["temperature", "humidity"],
      required: true
    },

    actualValue: {
      type: Number,
      required: true
    },

    threshold: {
      type: Number,
      required: true
    },

    message: {
      type: String,
      required: true
    },

    isRead: {
      type: Boolean,
      default: false
    },

    triggeredAt: {
      type: Date,
      default: Date.now
    }
  },
  { timestamps: true }
);

alertSchema.index({ owner: 1, triggeredAt: -1 });
module.exports = mongoose.model("Alert", alertSchema);
