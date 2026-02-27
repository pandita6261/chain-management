const sqlite3 = require("sqlite3").verbose();
const fs = require("fs");
const path = require("path");

function openDb(dbFile) {
  return new sqlite3.Database(dbFile);
}

function run(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function (err) {
      if (err) return reject(err);
      resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

function get(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) return reject(err);
      resolve(row);
    });
  });
}

function all(db, sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) return reject(err);
      resolve(rows);
    });
  });
}

function initDatabase(db, dbFile) {
  // Ensure db file exists by opening once
  if (!fs.existsSync(dbFile)) {
    fs.writeFileSync(dbFile, "");
  }

  const initSqlPath = path.join(__dirname, "init.sql");
  const initSql = fs.readFileSync(initSqlPath, "utf-8");

  return run(db, initSql);
}

module.exports = { openDb, run, get, all, initDatabase };