"use strict";

const crypto = require("crypto");
const express = require("express");
const { cfg, CATEGORIES, SEV_RANK } = require("../config/constants");
const { addAudit } = require("../services/retention");

function hashKey(key) {
  return crypto.createHash("sha256").update(key).digest("hex");
}

function makeDeleteKey() {
  return "JK-" + crypto.randomBytes(12).toString("hex").toUpperCase();
}

function createPublicRouter(pool) {
  const router = express.Router();
  let sendTimestamps = [];

  router.get("/health", async (_req, res) => {
    try {
      await pool.query("SELECT 1");
      res.json({ ok: true, db: "postgresql" });
    } catch (err) {
      res.status(500).json({ ok: false, error: err.message });
    }
  });

  router.get("/reports", async (_req, res) => {
    try {
      const result = await pool.query(`
        SELECT
          r.id,
          r.cat,
          r.sev,
          r.x,
          r.y,
          r.status,
          r.reason,
          r.base_count AS "baseCount",
          COUNT(c.id)::int AS "contribCount"
        FROM reports r
        LEFT JOIN contributions c ON c.report_id = r.id
        GROUP BY r.id
        ORDER BY r.id ASC
      `);
      res.json({ reports: result.rows, cfg });
    } catch {
      res.status(500).json({ error: "Gagal mengambil data laporan." });
    }
  });

  router.post("/reports", async (req, res) => {
    const { cat, sev, x, y, photo } = req.body || {};

    if (!CATEGORIES.includes(cat)) {
      return res.status(400).json({ error: "Kategori kerusakan tidak valid." });
    }
    if (!["low", "medium", "high"].includes(sev)) {
      return res.status(400).json({ error: "Tingkat bahaya tidak valid." });
    }
    const numX = Math.round(Number(x));
    const numY = Math.round(Number(y));
    if (!Number.isFinite(numX) || !Number.isFinite(numY) || numX < 0 || numX > 800 || numY < 0 || numY > 450) {
      return res.status(400).json({ error: "Koordinat lokasi tidak valid." });
    }
    if (typeof photo !== "string" || !photo.startsWith("data:image/jpeg")) {
      return res.status(400).json({ error: "Foto hasil sanitasi JPEG tidak valid (fail-closed)." });
    }

    const now = Date.now();
    sendTimestamps = sendTimestamps.filter((t) => now - t < cfg.jendelaMenit * 60000);
    if (sendTimestamps.length >= cfg.batasLapor) {
      const waitMin = Math.ceil((sendTimestamps[0] + cfg.jendelaMenit * 60000 - now) / 60000);
      return res.status(429).json({
        error: `Batas ${cfg.batasLapor} laporan per ${cfg.jendelaMenit} menit tercapai. Coba lagi sekitar ${waitMin} menit lagi.`,
      });
    }

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const existingRes = await client.query(
        "SELECT id, sev, x, y, status, reason, base_count FROM reports WHERE cat = $1 AND status IN ('wait', 'verified')",
        [cat],
      );

      let target = null;
      let minDist = Infinity;
      for (const row of existingRes.rows) {
        const d = Math.hypot(row.x - numX, row.y - numY);
        if (d <= cfg.radiusGabung && d < minDist) {
          minDist = d;
          target = row;
        }
      }

      const merged = !!target;
      if (!target) {
        const seqRes = await client.query(
          "SELECT COALESCE(MAX(CAST(SUBSTRING(id FROM 4) AS INTEGER)), 109) + 1 AS next_seq FROM reports WHERE id ~ '^JK-[0-9]+$'",
        );
        const newId = "JK-" + seqRes.rows[0].next_seq;
        const insRes = await client.query(
          `INSERT INTO reports (id, cat, sev, x, y, status, reason, base_count)
           VALUES ($1, $2, $3, $4, $5, 'wait', 'Menunggu pemeriksaan petugas', 0)
           RETURNING id, cat, sev, x, y, status, reason, base_count`,
          [newId, cat, sev, numX, numY],
        );
        target = insRes.rows[0];
      } else if (SEV_RANK[sev] > SEV_RANK[target.sev]) {
        await client.query("UPDATE reports SET sev = $1 WHERE id = $2", [sev, target.id]);
        target.sev = sev;
      }

      const deleteKey = makeDeleteKey();
      await client.query(
        "INSERT INTO contributions (report_id, key_hash, photo, sev) VALUES ($1, $2, $3, $4)",
        [target.id, hashKey(deleteKey), photo, sev],
      );

      await addAudit(
        client,
        target.id,
        merged ? "Kontribusi digabung" : "Laporan dicatat",
        merged ? `Kategori sama dalam radius ${cfg.radiusGabung} unit simulasi` : "Laporan baru",
      );

      const cntRes = await client.query(
        "SELECT COUNT(*)::int AS c FROM contributions WHERE report_id = $1",
        [target.id],
      );

      await client.query("COMMIT");
      sendTimestamps.push(now);

      res.status(201).json({
        merged,
        deleteKey,
        report: {
          id: target.id,
          cat: target.cat || cat,
          sev: target.sev,
          x: target.x,
          y: target.y,
          status: target.status,
          reason: target.reason,
          baseCount: target.base_count,
          contribCount: cntRes.rows[0].c,
        },
      });
    } catch {
      await client.query("ROLLBACK");
      res.status(500).json({ error: "Gagal menyimpan laporan ke basis data." });
    } finally {
      client.release();
    }
  });

  router.delete("/contributions/:key", async (req, res) => {
    const rawKey = String(req.params.key || "").trim().toUpperCase();
    if (!rawKey) {
      return res.status(400).json({ error: "Kunci penghapusan wajib diisi." });
    }

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const found = await client.query(
        "SELECT id, report_id FROM contributions WHERE key_hash = $1",
        [hashKey(rawKey)],
      );
      if (found.rows.length === 0) {
        await client.query("ROLLBACK");
        return res.status(404).json({ error: "Kunci tidak ditemukan di basis data." });
      }

      const { id: contribId, report_id: reportId } = found.rows[0];
      await client.query("DELETE FROM contributions WHERE id = $1", [contribId]);

      const remRes = await client.query(
        `SELECT r.base_count, COUNT(c.id)::int AS contrib_count
         FROM reports r
         LEFT JOIN contributions c ON c.report_id = r.id
         WHERE r.id = $1
         GROUP BY r.id`,
        [reportId],
      );
      if (remRes.rows.length > 0 && remRes.rows[0].base_count + remRes.rows[0].contrib_count === 0) {
        await client.query("DELETE FROM reports WHERE id = $1", [reportId]);
      }

      await addAudit(client, reportId, "Kontribusi dihapus", "Kunci penghapusan cocok");
      await client.query("COMMIT");
      res.json({ ok: true, reportId });
    } catch {
      await client.query("ROLLBACK");
      res.status(500).json({ error: "Gagal menghapus kontribusi." });
    } finally {
      client.release();
    }
  });

  return router;
}

module.exports = { createPublicRouter };
