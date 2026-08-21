const express = require("express");
const router = express.Router();
const store = require("../data/store");

/**
 * POST /api/auth/login
 * Multi-role authentication (student, driver, admin)
 */
router.post("/login", (req, res) => {
  const credentials = req.body || {};
  const role = (credentials.role || "student").toLowerCase().trim();
  const password = (credentials.password || "").trim();

  if (!password) {
    return res.status(400).json({
      success: false,
      message: "Password is required"
    });
  }

  if (role === "student") {
    const student = store.student;
    const inputRoll = (credentials.rollNo || credentials.identifier || "").trim().toLowerCase();
    const inputEmail = (credentials.email || "").trim().toLowerCase();

    const rollMatches = inputRoll && (inputRoll === student.rollNo.toLowerCase() || inputRoll === student.id.toLowerCase());
    const emailMatches = inputEmail && (inputEmail === student.email.toLowerCase());
    const passwordMatches = password === student.password;

    if ((rollMatches || emailMatches) && passwordMatches) {
      return res.json({
        success: true,
        role: "student",
        redirectUrl: "dashboard.html",
        data: student,
        message: `Student login successful! Welcome back, ${student.name}`
      });
    } else {
      return res.status(401).json({
        success: false,
        message: "Invalid Student credentials. Use Roll No: 24CS108 and Password: password123"
      });
    }
  }

  if (role === "driver") {
    const driver = store.driverAccount;
    const inputDriverId = (credentials.driverId || credentials.identifier || "").trim().toUpperCase();
    const idMatches = inputDriverId && (inputDriverId === driver.driverId || inputDriverId === driver.id);
    const passwordMatches = password === driver.password;

    if (idMatches && passwordMatches) {
      return res.json({
        success: true,
        role: "driver",
        redirectUrl: "driver.html",
        data: driver,
        message: `Driver login successful! Welcome, ${driver.name}`
      });
    } else {
      return res.status(401).json({
        success: false,
        message: "Invalid Driver credentials. Use Driver ID: DRV-882 and Password: driver123"
      });
    }
  }

  if (role === "admin") {
    const admin = store.adminAccount;
    const inputAdminId = (credentials.adminId || credentials.identifier || "").trim().toUpperCase();
    const idMatches = inputAdminId && (inputAdminId === admin.adminId || inputAdminId === admin.id);
    const passwordMatches = password === admin.password;

    if (idMatches && passwordMatches) {
      return res.json({
        success: true,
        role: "admin",
        redirectUrl: "admin.html",
        data: admin,
        message: `Admin login successful! Welcome, ${admin.name}`
      });
    } else {
      return res.status(401).json({
        success: false,
        message: "Invalid Admin credentials. Use Admin ID: ADMIN001 and Password: admin123"
      });
    }
  }

  return res.status(400).json({
    success: false,
    message: `Invalid role '${role}'. Supported roles are: student, driver, admin`
  });
});

module.exports = router;
