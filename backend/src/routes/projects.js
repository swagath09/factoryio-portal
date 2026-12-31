const express = require("express");
const router = express.Router();
const db = require("../config/database");

// GET all projects
router.get("/", (req, res) => {
  try {
    const projects = db.prepare(
      "SELECT * FROM projects ORDER BY id DESC"
    ).all();

    res.json({ success: true, data: projects });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// GET project by ID
router.get("/:id", (req, res) => {
  try {
    const project = db.prepare(
      "SELECT * FROM projects WHERE id = ?"
    ).get(req.params.id);

    if (!project) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    res.json({ success: true, data: project });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

// CREATE project
router.post("/", (req, res) => {
  try {
    const {
      project_code,
      name,
      client,
      manager,
      progress = 0,
      status = "In Progress",
      deadline,
    } = req.body;

    if (!project_code || !name || !client || !manager) {
      return res.status(400).json({
        success: false,
        message: "Project code, name, client and manager are required",
      });
    }

    const result = db.prepare(`
      INSERT INTO projects
      (project_code, name, client, manager, progress, status, deadline)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `).run(
      project_code,
      name,
      client,
      manager,
      progress,
      status,
      deadline || null
    );

    const project = db.prepare(
      "SELECT * FROM projects WHERE id = ?"
    ).get(result.lastInsertRowid);

    res.status(201).json({ success: true, data: project });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// UPDATE project
router.put("/:id", (req, res) => {
  try {
    const {
      name,
      client,
      manager,
      progress,
      status,
      deadline,
    } = req.body;

    const result = db.prepare(`
      UPDATE projects
      SET name = COALESCE(?, name),
          client = COALESCE(?, client),
          manager = COALESCE(?, manager),
          progress = COALESCE(?, progress),
          status = COALESCE(?, status),
          deadline = COALESCE(?, deadline)
      WHERE id = ?
    `).run(
      name ?? null,
      client ?? null,
      manager ?? null,
      progress ?? null,
      status ?? null,
      deadline ?? null,
      req.params.id
    );

    if (!result.changes) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    const project = db.prepare(
      "SELECT * FROM projects WHERE id = ?"
    ).get(req.params.id);

    res.json({ success: true, data: project });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
});

// DELETE project
router.delete("/:id", (req, res) => {
  try {
    const result = db.prepare(
      "DELETE FROM projects WHERE id = ?"
    ).run(req.params.id);

    if (!result.changes) {
      return res.status(404).json({
        success: false,
        message: "Project not found",
      });
    }

    res.json({ success: true, message: "Project deleted successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
});

module.exports = router;