
const express = require("express");
const router = express.Router();

const {
  addRule,
  getRules,
  updateRule,
  deleteRule
} = require("../controllers/ruleController");

const authMiddleware = require("../middleware/authMiddleware");

// All rule routes require authentication
router.use(authMiddleware);

// Create a rule
router.post("/", addRule);

// Get all rules
router.get("/", getRules);

// Update a rule
router.put("/:ruleId", updateRule);

// Delete a rule
router.delete("/:ruleId", deleteRule);

module.exports = router;
