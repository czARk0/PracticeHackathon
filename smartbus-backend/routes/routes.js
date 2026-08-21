const express = require("express");
const router = express.Router();
const store = require("../data/store");

/**
 * GET /api/routes/:routeId
 * Returns route details and sequential stops
 */
router.get("/:routeId", (req, res) => {
  const routeId = (req.params.routeId || "").trim().toUpperCase();
  const route = store.routes[routeId];

  if (!route) {
    return res.status(404).json({
      success: false,
      message: `Route '${routeId}' not found`
    });
  }

  res.json({
    success: true,
    data: route
  });
});

module.exports = router;
