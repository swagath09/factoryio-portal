const express = require("express");
const router = express.Router();
const db = require("../config/database");

// GET work orders
router.get("/", (req, res) => {
  try {
    const orders = db.prepare(
      "SELECT * FROM work_orders ORDER BY id DESC"
    ).all();

    res.json({ success: true, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// CREATE work order
router.post("/", (req, res) => {
  try {
    const {
      order_code,
      product,
      production_line,
      target,
      produced = 0,
      status = "Running",
    } = req.body;

    if (!order_code || !product || !production_line || target == null) {
      return res.status(400).json({
        success: false,
        message: "Order code, product, production line and target are required",
      });
    }

    const result = db.prepare(`
      INSERT INTO work_orders
      (order_code, product, production_line, target, produced, status)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      order_code,
      product,
      production_line,
      target,
      produced,
      status
    );

    const order = db.prepare(
      "SELECT * FROM work_orders WHERE id = ?"
    ).get(result.lastInsertRowid);

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// UPDATE work order
router.put("/:id", (req, res) => {
  try {
    const { produced, status, target } = req.body;

    const result = db.prepare(`
      UPDATE work_orders
      SET produced = COALESCE(?, produced),
          status = COALESCE(?, status),
          target = COALESCE(?, target)
      WHERE id = ?
    `).run(
      produced ?? null,
      status ?? null,
      target ?? null,
      req.params.id
    );

    if (!result.changes) {
      return res.status(404).json({
        success: false,
        message: "Work order not found",
      });
    }

    const order = db.prepare(
      "SELECT * FROM work_orders WHERE id = ?"
    ).get(req.params.id);

    res.json({ success: true, data: order });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// DELETE work order
router.delete("/:id", (req, res) => {
  try {
    const result = db.prepare(
      "DELETE FROM work_orders WHERE id = ?"
    ).run(req.params.id);

    if (!result.changes) {
      return res.status(404).json({
        success: false,
        message: "Work order not found",
      });
    }

    res.json({ success: true, message: "Work order deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;