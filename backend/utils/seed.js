const mysql = require("mysql2/promise");
require("dotenv").config();
const bcrypt = require("bcryptjs");
const User = require("../models/User");
const Employee = require("../models/Employee");

async function createDatabase() {
  const connection = await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
  });

  await connection.execute(
    `CREATE DATABASE IF NOT EXISTS ${process.env.DB_NAME}`
  );
  await connection.end();
}

async function createTables() {
  const pool = require("../config/database");

  // Users table
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS users (
      id INT PRIMARY KEY AUTO_INCREMENT,
      username VARCHAR(50) UNIQUE NOT NULL,
      password VARCHAR(255) NOT NULL,
      role ENUM('admin', 'user') NOT NULL DEFAULT 'user',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      INDEX idx_username (username)
    )
  `);

  // Employees table
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS employees (
      id INT PRIMARY KEY AUTO_INCREMENT,
      user_id INT UNIQUE,
      name VARCHAR(100) NOT NULL,
      employee_code VARCHAR(20) UNIQUE NOT NULL,
      department VARCHAR(50) NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE,
      INDEX idx_employee_code (employee_code)
    )
  `);

  // Shifts table
  await pool.execute(`
    CREATE TABLE IF NOT EXISTS shifts (
      id INT PRIMARY KEY AUTO_INCREMENT,
      employee_id INT NOT NULL,
      date DATE NOT NULL,
      start_time TIME NOT NULL,
      end_time TIME NOT NULL,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
      INDEX idx_employee_date (employee_id, date),
      INDEX idx_date (date),
      CONSTRAINT chk_shift_duration CHECK (
        TIMESTAMPDIFF(HOUR, start_time, end_time) >= 4
      )
    )
  `);

  console.log("Tables created successfully");
}

async function seedInitialData() {
  const pool = require("../config/database");

  // Seed admin and normal user
  const adminPassword = await bcrypt.hash("admin123", 10);
  const userPassword = await bcrypt.hash("user123", 10);

  // Check if users exist before seeding
  const [users] = await pool.execute(
    "SELECT username FROM users WHERE username IN (?, ?)",
    ["admin", "user"]
  );
  const existingUsernames = users.map((u) => u.username);

  if (!existingUsernames.includes("admin")) {
    await pool.execute(
      "INSERT INTO users (username, password, role) VALUES (?, ?, ?)",
      ["admin", adminPassword, "admin"]
    );
    console.log("Admin user seeded");
  }

  if (!existingUsernames.includes("user")) {
    await pool.execute(
      "INSERT INTO users (username, password, role) VALUES (?, ?, ?)",
      ["user", userPassword, "user"]
    );
    console.log("Normal user seeded");
  }

  // Seed employees
  const [employeeCount] = await pool.execute(
    "SELECT COUNT(*) as count FROM employees"
  );

  if (employeeCount[0].count === 0) {
    const employees = [
      ["John Doe", "EMP001", "Engineering"],
      ["Jane Smith", "EMP002", "Sales"],
      ["Bob Johnson", "EMP003", "HR"],
      ["Alice Brown", "EMP004", "Marketing"],
      ["Charlie Wilson", "EMP005", "Operations"],
    ];

    for (const [name, code, dept] of employees) {
      await pool.execute(
        "INSERT INTO employees (name, employee_code, department) VALUES (?, ?, ?)",
        [name, code, dept]
      );
    }

    console.log("Employees seeded successfully");
  }
}

async function seed() {
  try {
    await createDatabase();
    await createTables();
    await seedInitialData();

    console.log("Database seeded successfully");
    process.exit(0);
  } catch (error) {
    console.error("Error seeding database:", error);
    process.exit(1);
  }
}

seed();
