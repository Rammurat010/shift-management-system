const express = require("express");
const router = express.Router();
const {
  createShift,
  getShifts,
  deleteShift,
} = require("../controllers/shiftController");
const { authenticateToken, authorizeRoles } = require("../middleware/auth");
const { validateShift } = require("../middleware/validation");

router.post(
  "/",
  authenticateToken,
  authorizeRoles("admin"),
  validateShift,
  createShift
);

router.get("/", authenticateToken, getShifts);

router.delete("/:id", authenticateToken, deleteShift);

module.exports = router;
