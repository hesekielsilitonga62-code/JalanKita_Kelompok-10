"use strict";

const express = require("express");
const cors = require("cors");
const { createPublicRouter } = require("./routes/public");
const { createAdminRouter } = require("./routes/admin");

function createApp(pool) {
  const app = express();
  app.use(cors());
  app.use(express.json({ limit: "10mb" }));

  app.use("/api", createPublicRouter(pool));
  app.use("/api/admin", createAdminRouter(pool));

  return app;
}

module.exports = { createApp };
