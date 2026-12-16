"use strict";

const express = require("express");
const cors = require("cors");
const { createPublicRouter } = require("./routes/public");
const { createAdminRouter } = require("./routes/admin");
const { pool } = require("./db/pool");

function createApp(dbPool) {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: "10mb" }));

  app.get("/", (_req, res) => {
    res.json({
      ok: true,
      service: "JalanKita Backend API",
      health: "/api/health",
      reports: "/api/reports",
    });
  });

  app.use("/api", createPublicRouter(dbPool));
  app.use("/api/admin", createAdminRouter(dbPool));

  return app;
}

const app = createApp(pool);

module.exports = app;
module.exports.app = app;
module.exports.createApp = createApp;
