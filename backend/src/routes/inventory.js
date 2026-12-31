const express = require("express");
const router = express.Router();
const db = require("../config/database");

router.get("/", (req, res) => {
  try {
    const inventory = db.prepare(
      "SELECT * FROM inventory ORDER BY id DESC"
    ).all();

    res.json({ success: true, data: inventory });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.get("/alerts/low-stock", (req, res) => {
  try {
    const items = db.prepare(
      "SELECT * FROM inventory WHERE stock <= minimum ORDER BY stock ASC"
    ).all();

    res.json({ success: true, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

router.post("/", (req, res) => {
  try {
    const {
      material_code,
      name,
      category,
      stock = 0,
      minimum = 0,
      unit,
      location,
    } = req.body;

    if (!material_code || !name) {
      return res.status(400).json({
        success: false,
        message: "Material code and name are required",
      });
    }

    const result = db.prepare(`
      INSERT INTO inventory
      (material_code, name, category, stock, minimum, unit, location)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      material_code,
      name,
      category || null,
      stock,
      minimum,
      unit || null,
      location || null
    );

    const item = db.prepare(
      "SELECT * FROM inventory WHERE id = ?"
    ).get(result.lastInsertRowid);

    res.status(201).json({ success: true, data: item });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.put("/:id", (req, res) => {
  try {
    const { name, category, stock, minimum, unit, location } = req.body;

    const result = db.prepare(`
      UPDATE inventory
      SET name = COALESCE(?, name),
          category = COALESCE(?, category),
          stock = COALESCE(?, stock),
          minimum = COALESCE(?, minimum),
          unit = COALESCE(?, unit),
          location = COALESCE(?, location)
      WHERE id = ?
    `).run(
      name ?? null,
      category ?? null,
      stock ?? null,
      minimum ?? null,
      unit ?? null,
      location ?? null,
      req.params.id
    );

    if (!result.changes) {
      return res.status(404).json({
        success: false,
        message: "Inventory item not found",
      });
    }

    const item = db.prepare(
      "SELECT * FROM inventory WHERE id = ?"
    ).get(req.params.id);

    res.json({ success: true, data: item });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

router.delete("/:id", (req, res) => {
  try {
    const result = db.prepare(
      "DELETE FROM inventory WHERE id = ?"
    ).run(req.params.id);

    if (!result.changes) {
      return res.status(404).json({
        success: false,
        message: "Inventory item not found",
      });
    }

    res.json({ success: true, message: "Inventory item deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;