const express = require("express");
const router = express.Router();
const store = require("../data/store");

/**
 * GET /api/driver/dashboard
 * Returns driver profile, assigned bus telemetry, and route stops
 */
router.get("/dashboard", (req, res) => {
  const driver = store.driverAccount;
  if (!driver) {
    return res.status(404).json({
      success: false,
      message: "Driver profile not found"
    });
  }

  const busId = driver.assignedBusId || "BUS-24";
  const routeId = driver.assignedRouteId || "ROUTE-4B";

  const bus = store.buses[busId] || store.buses["BUS-24"];
  const route = store.routes[routeId] || store.routes["ROUTE-4B"];

  res.json({
    success: true,
    data: {
      driver,
      bus,
      route
    }
  });
});

module.exports = router;
