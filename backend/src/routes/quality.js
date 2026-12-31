const express = require("express");
const router = express.Router();
const db = require("../config/database");

router.get("/", (req, res) => {
  try {
    const inspections = db.prepare(
      "SELECT * FROM inspections ORDER BY id DESC"
    ).all();

    res.json({ success: true, data: inspections });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post("/", (req, res) => {
  try {
    const {
      inspection_code,
      product,
      inspector,
      date,
      result = "Pending",
      defects = 0,
    } = req.body;

    if (!inspection_code || !product || !inspector) {
      return res.status(400).json({
        success: false,
        message: "Inspection code, product and inspector are required",
      });
    }

    const insert = db.prepare(`
      INSERT INTO inspections
      (inspection_code, product, inspector, date, result, defects)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      inspection_code,
      product,
      inspector,
      date || null,
      result,
      defects
    );

    const inspection = db.prepare(
      "SELECT * FROM inspections WHERE id = ?"
    ).get(insert.lastInsertRowid);

    res.status(201).json({ success: true, data: inspection });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.put("/:id", (req, res) => {
  try {
    const { result, defects, inspector } = req.body;

    const update = db.prepare(`
      UPDATE inspections
      SET result = COALESCE(?, result),
          defects = COALESCE(?, defects),
          inspector = COALESCE(?, inspector)
      WHERE id = ?
    `).run(
      result ?? null,
      defects ?? null,
      inspector ?? null,
      req.params.id
    );

    if (!update.changes) {
      return res.status(404).json({
        success: false,
        message: "Inspection not found",
      });
    }

    const inspection = db.prepare(
      "SELECT * FROM inspections WHERE id = ?"
    ).get(req.params.id);

    res.json({ success: true, data: inspection });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.delete("/:id", (req, res) => {
  try {
    const result = db.prepare(
      "DELETE FROM inspections WHERE id = ?"
    ).run(req.params.id);

    if (!result.changes) {
      return res.status(404).json({
        success: false,
        message: "Inspection not found",
      });
    }

    res.json({ success: true, message: "Inspection deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;