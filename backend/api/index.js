"use strict";

require("dotenv").config();
const { pool, initDb } = require("../src/db/pool");
const { createApp } = require("../src/app");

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

module.exports = async (req, res) => {
  await ensureInit();
  return app(req, res);
};
