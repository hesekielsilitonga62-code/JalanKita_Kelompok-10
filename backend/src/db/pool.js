"use strict";

const fs = require("fs");
const path = require("path");
const { Pool } = require("pg");

const connectionString =
  process.env.DATABASE_URL || "postgresql://postgres:postgres@localhost:5432/jalankita";

const isLocal =
  connectionString.includes("localhost") || connectionString.includes("127.0.0.1");

const pool = new Pool({
  connectionString,
  ssl: isLocal ? false : { rejectUnauthorized: false },
});

async function initDb() {
  const schemaPath = path.join(__dirname, "../../schema.sql");
  const sql = fs.readFileSync(schemaPath, "utf8");
  await pool.query(sql);
}

module.exports = { pool, initDb };
