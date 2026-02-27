const express = require("express");
const { requireString, requireInt } = require("../utils/validators");

function storesRoutes(db, { run, get, all }) {
  const router = express.Router();

  // List (optionally by chain_id)
  router.get("/", async (req, res, next) => {
    try {
      const chainId = req.query.chain_id ? Number(req.query.chain_id) : null;
      const rows = chainId
        ? await all(db, "SELECT * FROM stores WHERE chain_id=? ORDER BY id DESC", [chainId])
        : await all(db, "SELECT * FROM stores ORDER BY id DESC");
      res.json(rows);
    } catch (e) { next(e); }
  });

  // Create
  router.post("/", async (req, res, next) => {
    try {
      const chain_id = requireInt(req.body.chain_id, "chain_id");
      const name = requireString(req.body.name, "name");

      const address = (req.body.address || "").toString().trim();
      const city = (req.body.city || "").toString().trim();
      const state = (req.body.state || "").toString().trim();
      const pincode = (req.body.pincode || "").toString().trim();

      // Ensure chain exists
      const chain = await get(db, "SELECT id FROM chains WHERE id=?", [chain_id]);
      if (!chain) return res.status(400).json({ error: "Invalid chain_id" });

      const r = await run(
        db,
        "INSERT INTO stores(chain_id, name, address, city, state, pincode) VALUES(?,?,?,?,?,?)",
        [chain_id, name, address, city, state, pincode]
      );
      const row = await get(db, "SELECT * FROM stores WHERE id=?", [r.lastID]);
      res.status(201).json(row);
    } catch (e) { next(e); }
  });

  // Update
  router.put("/:id", async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const chain_id = requireInt(req.body.chain_id, "chain_id");
      const name = requireString(req.body.name, "name");

      const address = (req.body.address || "").toString().trim();
      const city = (req.body.city || "").toString().trim();
      const state = (req.body.state || "").toString().trim();
      const pincode = (req.body.pincode || "").toString().trim();

      await run(
        db,
        "UPDATE stores SET chain_id=?, name=?, address=?, city=?, state=?, pincode=? WHERE id=?",
        [chain_id, name, address, city, state, pincode, id]
      );

      const row = await get(db, "SELECT * FROM stores WHERE id=?", [id]);
      if (!row) return res.status(404).json({ error: "Store not found" });
      res.json(row);
    } catch (e) { next(e); }
  });

  // Delete
  router.delete("/:id", async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const r = await run(db, "DELETE FROM stores WHERE id=?", [id]);
      if (r.changes === 0) return res.status(404).json({ error: "Store not found" });
      res.json({ message: "Deleted" });
    } catch (e) { next(e); }
  });

  return router;
}

module.exports = { storesRoutes };