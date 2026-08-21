const express = require("express");
const router = express.Router();
const store = require("../data/store");

/**
 * GET /api/student/profile
 * Returns the currently active student profile
 */
router.get("/profile", (req, res) => {
  if (!store.student) {
    return res.status(404).json({
      success: false,
      message: "Student profile not found"
    });
  }

  res.json({
    success: true,
    data: store.student
  });
});

/**
 * PUT /api/student/stop
 * Updates the student's primary boarding stop preference
 */
router.put("/stop", (req, res) => {
  const { stopId, newStopId, stopName, newStopName } = req.body || {};
  const targetStopId = (stopId || newStopId || "").trim().toUpperCase();
  let targetStopName = (stopName || newStopName || "").trim();

  if (!targetStopId) {
    return res.status(400).json({
      success: false,
      message: "Missing stop ID. Please provide 'stopId' or 'newStopId' in request body."
    });
  }

  // Look up stop across available routes
  let foundStop = null;
  for (const routeKey in store.routes) {
    const route = store.routes[routeKey];
    if (route && Array.isArray(route.stops)) {
      const match = route.stops.find(s => s.id.toUpperCase() === targetStopId);
      if (match) {
        foundStop = match;
        break;
      }
    }
  }

  if (!foundStop) {
    return res.status(400).json({
      success: false,
      message: `Invalid stop '${targetStopId}'. Stop does not exist on any known bus route.`
    });
  }

  if (!targetStopName) {
    targetStopName = foundStop.name;
  }

  store.student.assignedStopId = targetStopId;
  store.student.assignedStopName = targetStopName;

  res.json({
    success: true,
    message: "Stop updated successfully",
    data: {
      assignedStopId: store.student.assignedStopId,
      assignedStopName: store.student.assignedStopName,
      student: store.student
    }
  });
});

module.exports = router;
