const pool = require("../config/database");

class Employee {
  static async findAll() {
    const [rows] = await pool.execute("SELECT * FROM employees ORDER BY name");
    return rows;
  }

  static async findById(id) {
    const [rows] = await pool.execute("SELECT * FROM employees WHERE id = ?", [
      id,
    ]);
    return rows[0];
  }

  static async create(name, employeeCode, department) {
    const [result] = await pool.execute(
      "INSERT INTO employees (name, employee_code, department) VALUES (?, ?, ?)",
      [name, employeeCode, department]
    );
    return result.insertId;
  }

  static async seedEmployees() {
    const [existingEmployees] = await pool.execute(
      "SELECT COUNT(*) as count FROM employees"
    );

    if (existingEmployees[0].count === 0) {
      const employees = [
        ["John Doe", "EMP001", "Engineering"],
        ["Jane Smith", "EMP002", "Sales"],
        ["Bob Johnson", "EMP003", "HR"],
        ["Alice Brown", "EMP004", "Marketing"],
        ["Charlie Wilson", "EMP005", "Operations"],
      ];

      for (const employee of employees) {
        await pool.execute(
          "INSERT INTO employees (name, employee_code, department) VALUES (?, ?, ?)",
          employee
        );
      }

      console.log("Employees seeded successfully");
    }
  }
}

module.exports = Employee;
