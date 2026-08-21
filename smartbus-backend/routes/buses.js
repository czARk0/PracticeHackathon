const express = require("express");
const router = express.Router();
const store = require("../data/store");

/**
 * GET /api/buses/:busId
 * Returns live telemetry and location for a specific bus
 */
router.get("/:busId", (req, res) => {
  const busId = (req.params.busId || "").trim().toUpperCase();
  const bus = store.buses[busId];

  if (!bus) {
    return res.status(404).json({
      success: false,
      message: `Bus '${busId}' not found`
    });
  }

  res.json({
    success: true,
    data: bus
  });
});

/**
 * PUT /api/buses/:busId/occupancy
 * Updates live passenger occupancy for a bus
 */
router.put("/:busId/occupancy", (req, res) => {
  const busId = (req.params.busId || "").trim().toUpperCase();
  const bus = store.buses[busId];

  if (!bus) {
    return res.status(404).json({
      success: false,
      message: `Bus '${busId}' not found`
    });
  }

  const { occupancy, newCount } = req.body || {};
  const rawCount = occupancy !== undefined ? occupancy : newCount;

  if (rawCount === undefined || rawCount === null || isNaN(Number(rawCount))) {
    return res.status(400).json({
      success: false,
      message: "Invalid occupancy value. Please provide a valid numeric 'occupancy' or 'newCount'."
    });
  }

  const parsedCount = parseInt(rawCount, 10);
  if (parsedCount < 0) {
    return res.status(400).json({
      success: false,
      message: "Occupancy cannot be negative"
    });
  }

  // Clamp occupancy between 0 and bus capacity
  bus.currentOccupancy = Math.max(0, Math.min(bus.capacity, parsedCount));

  // Sync with adminFleet if this bus is listed
  const fleetBus = store.adminFleet.find(b => b.busId.toUpperCase() === busId);
  if (fleetBus) {
    fleetBus.occupancy = bus.currentOccupancy;
  }

  res.json({
    success: true,
    occupancy: bus.currentOccupancy,
    data: bus
  });
});

/**
 * PUT /api/buses/:busId/status
 * Updates trip status and schedule details for a bus
 */
router.put("/:busId/status", (req, res) => {
  const busId = (req.params.busId || "").trim().toUpperCase();
  const bus = store.buses[busId];

  if (!bus) {
    return res.status(404).json({
      success: false,
      message: `Bus '${busId}' not found`
    });
  }

  const { status, tripStatus, newStatus } = req.body || {};
  const targetStatus = (status || tripStatus || newStatus || "").trim();

  if (!targetStatus) {
    return res.status(400).json({
      success: false,
      message: "Status is required. Provide 'status', 'tripStatus', or 'newStatus'."
    });
  }

  bus.tripStatus = targetStatus;
  bus.statusDetail = targetStatus === "Active" ? "On Schedule" : targetStatus;

  // Sync driver account trip status if assigned
  if (store.driverAccount && store.driverAccount.assignedBusId === busId) {
    store.driverAccount.tripStatus = targetStatus;
  }

  // Sync admin fleet status
  const fleetBus = store.adminFleet.find(b => b.busId.toUpperCase() === busId);
  if (fleetBus) {
    fleetBus.status = targetStatus === "Active" ? "In Transit" : targetStatus;
  }

  res.json({
    success: true,
    tripStatus: bus.tripStatus,
    statusDetail: bus.statusDetail,
    data: bus
  });
});

module.exports = router;
