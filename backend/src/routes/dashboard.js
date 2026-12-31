const express = require("express");
const router = express.Router();
const db = require("../config/database");

router.get("/", (req, res) => {
  try {
    const totalProjects = db.prepare(
      "SELECT COUNT(*) AS count FROM projects"
    ).get().count;

    const activeOrders = db.prepare(
      "SELECT COUNT(*) AS count FROM work_orders WHERE status = 'Running'"
    ).get().count;

    const totalProduced = db.prepare(
      "SELECT COALESCE(SUM(produced), 0) AS count FROM work_orders"
    ).get().count;

    const totalTarget = db.prepare(
      "SELECT COALESCE(SUM(target), 0) AS count FROM work_orders"
    ).get().count;

    const qualityPassed = db.prepare(
      "SELECT COUNT(*) AS count FROM inspections WHERE result = 'Passed'"
    ).get().count;

    const totalInspections = db.prepare(
      "SELECT COUNT(*) AS count FROM inspections"
    ).get().count;

    const lowStock = db.prepare(
      "SELECT COUNT(*) AS count FROM inventory WHERE stock <= minimum"
    ).get().count;

    const openServiceRequests = db.prepare(
      "SELECT COUNT(*) AS count FROM service_requests WHERE status = 'Open'"
    ).get().count;

    res.json({
      success: true,
      data: {
        totalProjects,
        activeOrders,
        totalProduced,
        totalTarget,
        qualityPassed,
        totalInspections,
        lowStock,
        openServiceRequests,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;