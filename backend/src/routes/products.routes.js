const express = require("express");
const { requireString } = require("../utils/validators");

function productsRoutes(db, { run, get, all }) {
  const router = express.Router();

  router.get("/", async (req, res, next) => {
    try {
      const rows = await all(db, "SELECT * FROM products ORDER BY id DESC");
      res.json(rows);
    } catch (e) { next(e); }
  });

  router.post("/", async (req, res, next) => {
    try {
      const sku = requireString(req.body.sku, "sku");
      const name = requireString(req.body.name, "name");
      const unit = typeof req.body.unit === "string" && req.body.unit.trim() ? req.body.unit.trim() : "pcs";

      const r = await run(db, "INSERT INTO products(sku, name, unit) VALUES(?,?,?)", [sku, name, unit]);
      const row = await get(db, "SELECT * FROM products WHERE id=?", [r.lastID]);
      res.status(201).json(row);
    } catch (e) { next(e); }
  });

  router.put("/:id", async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const sku = requireString(req.body.sku, "sku");
      const name = requireString(req.body.name, "name");
      const unit = typeof req.body.unit === "string" && req.body.unit.trim() ? req.body.unit.trim() : "pcs";

      await run(db, "UPDATE products SET sku=?, name=?, unit=? WHERE id=?", [sku, name, unit, id]);
      const row = await get(db, "SELECT * FROM products WHERE id=?", [id]);
      if (!row) return res.status(404).json({ error: "Product not found" });
      res.json(row);
    } catch (e) { next(e); }
  });

  router.delete("/:id", async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const r = await run(db, "DELETE FROM products WHERE id=?", [id]);
      if (r.changes === 0) return res.status(404).json({ error: "Product not found" });
      res.json({ message: "Deleted" });
    } catch (e) { next(e); }
  });

  return router;
}

module.exports = { productsRoutes };