const express = require("express");
const router = express.Router();
const db = require("../config/database");

router.get("/", (req, res) => {
  try {
    const suppliers = db.prepare(
      "SELECT * FROM suppliers ORDER BY id DESC"
    ).all();

    res.json({ success: true, data: suppliers });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post("/", (req, res) => {
  try {
    const { supplier_code, name, material, delivery, status = "On Time" } = req.body;

    if (!supplier_code || !name) {
      return res.status(400).json({
        success: false,
        message: "Supplier code and name are required",
      });
    }

    const result = db.prepare(`
      INSERT INTO suppliers (supplier_code, name, material, delivery, status)
      VALUES (?, ?, ?, ?, ?)
    `).run(
      supplier_code,
      name,
      material || null,
      delivery || null,
      status
    );

    const supplier = db.prepare(
      "SELECT * FROM suppliers WHERE id = ?"
    ).get(result.lastInsertRowid);

    res.status(201).json({ success: true, data: supplier });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.put("/:id", (req, res) => {
  try {
    const { name, material, delivery, status } = req.body;

    const result = db.prepare(`
      UPDATE suppliers
      SET name = COALESCE(?, name),
          material = COALESCE(?, material),
          delivery = COALESCE(?, delivery),
          status = COALESCE(?, status)
      WHERE id = ?
    `).run(
      name ?? null,
      material ?? null,
      delivery ?? null,
      status ?? null,
      req.params.id
    );

    if (!result.changes) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found",
      });
    }

    const supplier = db.prepare(
      "SELECT * FROM suppliers WHERE id = ?"
    ).get(req.params.id);

    res.json({ success: true, data: supplier });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.delete("/:id", (req, res) => {
  try {
    const result = db.prepare(
      "DELETE FROM suppliers WHERE id = ?"
    ).run(req.params.id);

    if (!result.changes) {
      return res.status(404).json({
        success: false,
        message: "Supplier not found",
      });
    }

    res.json({ success: true, message: "Supplier deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;