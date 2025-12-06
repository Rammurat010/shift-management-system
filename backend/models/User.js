const pool = require("../config/database");
const bcrypt = require("bcryptjs");

class User {
  static async findByUsername(username) {
    const [rows] = await pool.execute(
      "SELECT * FROM users WHERE username = ?",
      [username]
    );
    return rows[0];
  }

  static async findById(id) {
    const [rows] = await pool.execute(
      "SELECT id, username, role FROM users WHERE id = ?",
      [id]
    );
    return rows[0];
  }

  static async create(username, password, role = "user") {
    // Check if username already exists
    const existingUser = await this.findByUsername(username);
    if (existingUser) {
      throw new Error("Username already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const [result] = await pool.execute(
      "INSERT INTO users (username, password, role) VALUES (?, ?, ?)",
      [username, hashedPassword, role]
    );

    return {
      id: result.insertId,
      username,
      role,
    };
  }

  static async seedUsers() {
    // Check if users already exist
    const [existingUsers] = await pool.execute(
      "SELECT COUNT(*) as count FROM users"
    );

    if (existingUsers[0].count === 0) {
      const adminPassword = await bcrypt.hash("admin123", 10);
      const userPassword = await bcrypt.hash("user123", 10);

      await pool.execute(
        "INSERT INTO users (username, password, role) VALUES (?, ?, ?), (?, ?, ?)",
        ["admin", adminPassword, "admin", "user", userPassword, "user"]
      );

      console.log("Users seeded successfully");
    }
  }
}

module.exports = User;
