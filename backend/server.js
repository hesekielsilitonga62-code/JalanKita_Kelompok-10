"use strict";

require("dotenv").config();
const { pool, initDb } = require("./src/db/pool");
const { createApp } = require("./src/app");
const { runRetentionCleanup } = require("./src/services/retention");

const PORT = Number(process.env.PORT || 3000);
const app = createApp(pool);

initDb()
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
