const validator = require("validator");

const validateRegister = (req, res, next) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res
      .status(400)
      .json({ error: "Username and password are required" });
  }

  if (username.length < 3 || username.length > 20) {
    return res
      .status(400)
      .json({ error: "Username must be between 3 and 20 characters" });
  }

  if (!validator.isAlphanumeric(username)) {
    return res
      .status(400)
      .json({ error: "Username can only contain letters and numbers" });
  }

  if (password.length < 6) {
    return res
      .status(400)
      .json({ error: "Password must be at least 6 characters long" });
  }

  next();
};

const validateLogin = (req, res, next) => {
  const { username, password } = req.body;

  if (!username || !password) {
    return res
      .status(400)
      .json({ error: "Username and password are required" });
  }

  next();
};

const validateShift = (req, res, next) => {
  const { employeeId, date, startTime, endTime } = req.body;

  if (!employeeId || !date || !startTime || !endTime) {
    return res.status(400).json({ error: "All fields are required" });
  }

  if (!validator.isDate(date)) {
    return res.status(400).json({ error: "Invalid date format" });
  }

  // Validate time format (HH:mm)
  const timeRegex = /^([01]\d|2[0-3]):([0-5]\d)$/;
  if (!timeRegex.test(startTime) || !timeRegex.test(endTime)) {
    return res.status(400).json({ error: "Invalid time format. Use HH:mm" });
  }

  const start = new Date(`2000-01-01T${startTime}`);
  const end = new Date(`2000-01-01T${endTime}`);
  const duration = (end - start) / (1000 * 60 * 60); // hours

  if (duration < 4) {
    return res.status(400).json({ error: "Shift must be at least 4 hours" });
  }

  if (start >= end) {
    return res
      .status(400)
      .json({ error: "Start time must be before end time" });
  }

  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateShift,
};
