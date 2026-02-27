const express = require("express");
const { requireInt } = require("../utils/validators");

function inventoryRoutes(db, { run, get, all }) {
  const router = express.Router();

  // List inventory (optionally by store_id)
  router.get("/", async (req, res, next) => {
    try {
      const storeId = req.query.store_id ? Number(req.query.store_id) : null;

      const sql = `
        SELECT inv.id, inv.store_id, s.name as store_name,
               inv.product_id, p.sku, p.name as product_name, p.unit,
               inv.quantity, inv.min_level, inv.updated_at
        FROM inventory inv
        JOIN stores s ON s.id = inv.store_id
        JOIN products p ON p.id = inv.product_id
        ${storeId ? "WHERE inv.store_id=?" : ""}
        ORDER BY inv.id DESC
      `;

      const rows = storeId ? await all(db, sql, [storeId]) : await all(db, sql);
      res.json(rows);
    } catch (e) { next(e); }
  });

  // Upsert inventory item
  router.post("/upsert", async (req, res, next) => {
    try {
      const store_id = requireInt(req.body.store_id, "store_id");
      const product_id = requireInt(req.body.product_id, "product_id");
      const quantity = requireInt(req.body.quantity, "quantity");
      const min_level = requireInt(req.body.min_level ?? 0, "min_level");

      const store = await get(db, "SELECT id FROM stores WHERE id=?", [store_id]);
      if (!store) return res.status(400).json({ error: "Invalid store_id" });

      const product = await get(db, "SELECT id FROM products WHERE id=?", [product_id]);
      if (!product) return res.status(400).json({ error: "Invalid product_id" });

      // Try update
      const update = await run(
        db,
        "UPDATE inventory SET quantity=?, min_level=?, updated_at=datetime('now') WHERE store_id=? AND product_id=?",
        [quantity, min_level, store_id, product_id]
      );

      if (update.changes === 0) {
        await run(
          db,
          "INSERT INTO inventory(store_id, product_id, quantity, min_level) VALUES(?,?,?,?)",
          [store_id, product_id, quantity, min_level]
        );
      }

      const row = await get(
        db,
        "SELECT * FROM inventory WHERE store_id=? AND product_id=?",
        [store_id, product_id]
      );

      res.status(201).json(row);
    } catch (e) { next(e); }
  });

  // Delete inventory row by id
  router.delete("/:id", async (req, res, next) => {
    try {
      const id = Number(req.params.id);
      const r = await run(db, "DELETE FROM inventory WHERE id=?", [id]);
      if (r.changes === 0) return res.status(404).json({ error: "Inventory item not found" });
      res.json({ message: "Deleted" });
    } catch (e) { next(e); }
  });

  return router;
}

module.exports = { inventoryRoutes };