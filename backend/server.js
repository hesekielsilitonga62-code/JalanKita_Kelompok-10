"use strict";

require("dotenv").config();
const { pool, initDb } = require("./src/db/pool");
const { createApp } = require("./src/app");
const { runRetentionCleanup } = require("./src/services/retention");

const PORT = Number(process.env.PORT || 3000);
const app = createApp(pool);

let initPromise = null;
function ensureInit() {
  if (!initPromise) {
    initPromise = initDb().catch((err) => {
      initPromise = null;
      throw err;
    });
  }
  return initPromise;
}

if (!process.env.VERCEL) {
  ensureInit()
    .then(() => {
      app.listen(PORT, () => {
        console.log(`JalanKita backend berjalan di http://localhost:${PORT}`);
      });
      setInterval(() => {
        runRetentionCleanup(pool, false).catch(() => {});
      }, 60000);
    })
    .catch((err) => {
      console.error("Gagal menginisialisasi basis data PostgreSQL:", err.message);
      process.exit(1);
    });
}

module.exports = async (req, res) => {
  await ensureInit();
  return app(req, res);
};
