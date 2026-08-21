const express = require("express");
const router = express.Router();
const store = require("../data/store");

/**
 * GET /api/admin/dashboard
 * Returns admin control center profile, metrics, fleet status, alerts, and routes
 */
router.get("/dashboard", (req, res) => {
  res.json({
    success: true,
    data: {
      admin: store.adminAccount,
      stats: store.adminStats,
      fleet: store.adminFleet,
      alerts: store.adminAlerts,
      routes: store.routes
    }
  });
});

module.exports = router;
