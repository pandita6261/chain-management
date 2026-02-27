require("dotenv").config();
const express = require("express");
const cors = require("cors");

const { openDb, run, get, all, initDatabase } = require("./db/db");
const { errorHandler } = require("./middleware/errorHandler");

const { chainsRoutes } = require("./routes/chains.routes");
const { storesRoutes } = require("./routes/stores.routes");
const { productsRoutes } = require("./routes/products.routes");
const { inventoryRoutes } = require("./routes/inventory.routes");

const PORT = process.env.PORT || 5000;
const DB_FILE = process.env.DB_FILE || "./data.db";
const CORS_ORIGIN = process.env.CORS_ORIGIN || "*";

async function main() {
  const app = express();

  app.use(cors({ origin: CORS_ORIGIN }));
  app.use(express.json());

  const db = openDb(DB_FILE);
  await initDatabase(db, DB_FILE);

  app.get("/health", (req, res) => res.json({ status: "ok" }));

  app.use("/api/chains", chainsRoutes(db, { run, get, all }));
  app.use("/api/stores", storesRoutes(db, { run, get, all }));
  app.use("/api/products", productsRoutes(db, { run, get, all }));
  app.use("/api/inventory", inventoryRoutes(db, { run, get, all }));

  app.use(errorHandler);

  app.listen(PORT, () => {
    console.log(`Backend running on http://localhost:${PORT}`);
  });
}

main().catch((err) => {
  console.error("Startup error:", err);
  process.exit(1);
});