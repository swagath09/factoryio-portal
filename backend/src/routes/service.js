const express = require("express");
const router = express.Router();
const db = require("../config/database");

router.get("/", (req, res) => {
  try {
    const requests = db.prepare(
      "SELECT * FROM service_requests ORDER BY id DESC"
    ).all();

    res.json({ success: true, data: requests });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post("/", (req, res) => {
  try {
    const {
      request_code,
      customer,
      issue,
      priority = "Medium",
      status = "Open",
    } = req.body;

    if (!request_code || !customer || !issue) {
      return res.status(400).json({
        success: false,
        message: "Request code, customer and issue are required",
      });
    }

    const result = db.prepare(`
      INSERT INTO service_requests
      (request_code, customer, issue, priority, status)
      VALUES (?, ?, ?, ?, ?)
    `).run(request_code, customer, issue, priority, status);

    const request = db.prepare(
      "SELECT * FROM service_requests WHERE id = ?"
    ).get(result.lastInsertRowid);

    res.status(201).json({ success: true, data: request });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.put("/:id", (req, res) => {
  try {
    const { priority, status } = req.body;

    const result = db.prepare(`
      UPDATE service_requests
      SET priority = COALESCE(?, priority),
          status = COALESCE(?, status)
      WHERE id = ?
    `).run(priority ?? null, status ?? null, req.params.id);

    if (!result.changes) {
      return res.status(404).json({
        success: false,
        message: "Service request not found",
      });
    }

    const request = db.prepare(
      "SELECT * FROM service_requests WHERE id = ?"
    ).get(req.params.id);

    res.json({ success: true, data: request });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.delete("/:id", (req, res) => {
  try {
    const result = db.prepare(
      "DELETE FROM service_requests WHERE id = ?"
    ).run(req.params.id);

    if (!result.changes) {
      return res.status(404).json({
        success: false,
        message: "Service request not found",
      });
    }

    res.json({ success: true, message: "Service request deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;