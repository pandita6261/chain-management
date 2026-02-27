const express = require("express");
const { requireString } = require("../utils/validators");

function chainsRoutes(db, { run, get, all }) {
  const router = express.Router();

  // List
  router.get("/", async (req, res, next) => {
    try {
      const rows = await all(db, "SELECT * FROM chains ORDER BY id DESC");
      res.json(rows);
    } catch (e) { next(e); }
  });

  // Create
  router.post("/", async (req, res, next) => {
    try {
      const name = requireString(req.body.name, "name");
      const description = typeof req.body.description === "string" ? req.body.description.trim() : "";
      const r = await run(db, "INSERT INTO chains(name, description) VALUES(?,?)", [name, description]);
      const row = await get(db, "SELECT * FROM chains WHERE id=?", [r.lastID]);
      res.status(201).json(row);
    } catch (e) { next(e); }
  });

  // Update
  router.put("/:id", async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const name = requireString(req.body.name, "name");
      const description = typeof req.body.description === "string" ? req.body.description.trim() : "";
      await run(db, "UPDATE chains SET name=?, description=? WHERE id=?", [name, description, id]);
      const row = await get(db, "SELECT * FROM chains WHERE id=?", [id]);
      if (!row) return res.status(404).json({ error: "Chain not found" });
      res.json(row);
    } catch (e) { next(e); }
  });

  // Delete
  router.delete("/:id", async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const r = await run(db, "DELETE FROM chains WHERE id=?", [id]);
      if (r.changes === 0) return res.status(404).json({ error: "Chain not found" });
      res.json({ message: "Deleted" });
    } catch (e) { next(e); }
  });

  return router;
}

module.exports = { chainsRoutes };