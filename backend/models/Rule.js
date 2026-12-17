
const mongoose = require("mongoose");

const ruleSchema = new mongoose.Schema(
  {
    ruleName: {
      type: String,
      required: true,
      trim: true
    },

    device: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Device",
      required: true
    },

    parameter: {
      type: String,
      enum: ["temperature", "humidity"],
      required: true
    },

    condition: {
      type: String,
      enum: ["greater_than", "less_than", "equal_to"],
      required: true
    },

    threshold: {
      type: Number,
      required: true
    },

    isActive: {
      type: Boolean,
      default: true
    },

    owner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    }
  },
  { timestamps: true }
);

module.exports = mongoose.model("Rule", ruleSchema);
