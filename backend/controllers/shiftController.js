const ShiftService = require("../services/shiftService");

const createShift = async (req, res) => {
  try {
    const { employeeId, date, startTime, endTime } = req.body;

    const shift = await ShiftService.createShift(
      employeeId,
      date,
      startTime,
      endTime
    );

    res.status(201).json({
      success: true,
      data: shift,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

const getShifts = async (req, res) => {
  try {
    const { employee, date, startDate, endDate } = req.query;

    const filters = {};
    if (employee) filters.employeeId = employee;
    if (date) filters.date = date;
    if (startDate && endDate) {
      filters.startDate = startDate;
      filters.endDate = endDate;
    }

    const shifts = await ShiftService.getShifts(
      filters,
      req.user.role,
      req.user.id
    );

    res.json({
      success: true,
      data: shifts,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
};

const deleteShift = async (req, res) => {
  try {
    const { id } = req.params;

    await ShiftService.deleteShift(id, req.user.role, req.user.id);

    res.json({
      success: true,
      message: "Shift deleted successfully",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: error.message,
    });
  }
};

module.exports = { createShift, getShifts, deleteShift };
