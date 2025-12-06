const express = require("express");
const router = express.Router();
const { getEmployees } = require("../controllers/employeeController");
const { authenticateToken } = require("../middleware/auth");

router.get("/", authenticateToken, getEmployees);

module.exports = router;
