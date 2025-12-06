const pool = require("../config/database");

class Shift {
  static async create(employeeId, date, startTime, endTime) {
    const [result] = await pool.execute(
      "INSERT INTO shifts (employee_id, date, start_time, end_time) VALUES (?, ?, ?, ?)",
      [employeeId, date, startTime, endTime]
    );
    return result.insertId;
  }

  static async findById(id) {
    const [rows] = await pool.execute(
      "SELECT s.*, e.name as employee_name, e.employee_code FROM shifts s JOIN employees e ON s.employee_id = e.id WHERE s.id = ?",
      [id]
    );
    return rows[0];
  }

  static async findAll(filters = {}) {
    let query = `
      SELECT s.*, e.name as employee_name, e.employee_code, e.department 
      FROM shifts s 
      JOIN employees e ON s.employee_id = e.id 
      WHERE 1=1
    `;
    const params = [];

    if (filters.employeeId) {
      query += " AND s.employee_id = ?";
      params.push(filters.employeeId);
    }

    if (filters.date) {
      query += " AND s.date = ?";
      params.push(filters.date);
    }

    if (filters.startDate && filters.endDate) {
      query += " AND s.date BETWEEN ? AND ?";
      params.push(filters.startDate, filters.endDate);
    }

    query += " ORDER BY s.date DESC, s.start_time ASC";

    const [rows] = await pool.execute(query, params);
    return rows;
  }

  static async findByEmployeeAndDate(employeeId, date) {
    const [rows] = await pool.execute(
      `SELECT * FROM shifts 
       WHERE employee_id = ? 
       AND date = ?`,
      [employeeId, date]
    );
    return rows;
  }

  static async checkOverlap(
    employeeId,
    date,
    startTime,
    endTime,
    excludeShiftId = null
  ) {
    let query = `
      SELECT * FROM shifts 
      WHERE employee_id = ? 
      AND date = ? 
      AND (
        (start_time < ? AND end_time > ?) OR
        (start_time >= ? AND start_time < ?) OR
        (end_time > ? AND end_time <= ?)
      )
    `;

    const params = [
      employeeId,
      date,
      endTime,
      startTime,
      startTime,
      endTime,
      startTime,
      endTime,
    ];

    if (excludeShiftId) {
      query += " AND id != ?";
      params.push(excludeShiftId);
    }

    const [rows] = await pool.execute(query, params);
    return rows.length > 0;
  }

  static async delete(id) {
    const [result] = await pool.execute("DELETE FROM shifts WHERE id = ?", [
      id,
    ]);
    return result.affectedRows > 0;
  }
}

module.exports = Shift;
