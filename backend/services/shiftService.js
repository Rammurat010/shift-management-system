const Shift = require("../models/Shift");

class ShiftService {
  static async createShift(employeeId, date, startTime, endTime) {
    // Check for overlapping shifts
    const hasOverlap = await Shift.checkOverlap(
      employeeId,
      date,
      startTime,
      endTime
    );

    if (hasOverlap) {
      throw new Error("Shift overlaps with existing shift for this employee");
    }

    // Create the shift
    const shiftId = await Shift.create(employeeId, date, startTime, endTime);
    return await Shift.findById(shiftId);
  }

  static async getShifts(filters = {}, userRole, userId) {
    if (userRole === "user") {
      filters.employeeId = userId;
    }

    return await Shift.findAll(filters);
  }

  static async deleteShift(shiftId, userRole, userId) {
    const shift = await Shift.findById(shiftId);

    if (!shift) {
      throw new Error("Shift not found");
    }

    if (userRole === "user" && shift.employee_id !== userId) {
      throw new Error("You can only delete your own shifts");
    }

    const deleted = await Shift.delete(shiftId);

    if (!deleted) {
      throw new Error("Failed to delete shift");
    }

    return true;
  }
}

module.exports = ShiftService;
