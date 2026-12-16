"use strict";

const crypto = require("crypto");
const express = require("express");
const { STATUS_LABELS, STAFF_ID } = require("../config/constants");
const { activeSessions, requireAdmin } = require("../middleware/auth");
const { addAudit, runRetentionCleanup } = require("../services/retention");

function createAdminRouter(pool) {
  const router = express.Router();
  let pendingOtp = null;

  router.post("/login/step1", (req, res) => {
    const staffId = String(req.body?.staffId || "").trim().toUpperCase();
    if (staffId !== STAFF_ID) {
      return res.status(401).json({
        error: `ID petugas tidak dikenal. ID untuk demo: ${STAFF_ID}.`,
      });
    }
    const code = String(crypto.randomInt(100000, 1000000));
    pendingOtp = { code, tries: 0, expiresAt: Date.now() + 5 * 60000 };
    res.json({ ok: true, demoCode: code });
  });

  router.post("/login/step2", (req, res) => {
    if (!pendingOtp || Date.now() > pendingOtp.expiresAt) {
      pendingOtp = null;
      return res.status(401).json({ reset: true, error: "Kode kedaluwarsa. Ulangi dari langkah 1." });
    }
    const inputCode = String(req.body?.code || "").trim();
    if (inputCode === pendingOtp.code) {
      pendingOtp = null;
      const token = crypto.randomBytes(24).toString("hex");
      activeSessions.add(token);
      return res.json({ ok: true, token });
    }
    pendingOtp.tries += 1;
    if (pendingOtp.tries >= 3) {
      pendingOtp = null;
      return res.status(401).json({ reset: true, error: "Kode salah 3 kali. Ulangi dari langkah 1." });
    }
    return res.status(401).json({
      reset: false,
      remainingTries: 3 - pendingOtp.tries,
      error: `Kode salah. Sisa percobaan: ${3 - pendingOtp.tries}.`,
    });
  });

  router.post("/logout", requireAdmin, (req, res) => {
    activeSessions.delete(req.adminToken);
    res.json({ ok: true });
  });

  router.get("/reports", requireAdmin, async (_req, res) => {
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
          COUNT(c.id)::int AS "contribCount",
          (
            SELECT c2.photo
            FROM contributions c2
            WHERE c2.report_id = r.id
            ORDER BY c2.id DESC
            LIMIT 1
          ) AS "latestPhoto",
          EXISTS (
            SELECT 1 FROM contributions c3 WHERE c3.report_id = r.id
          ) AS "hasContrib"
        FROM reports r
        LEFT JOIN contributions c ON c.report_id = r.id
        GROUP BY r.id
        ORDER BY r.id ASC
      `);
      res.json({ reports: result.rows });
    } catch {
      res.status(500).json({ error: "Gagal mengambil antrean petugas." });
    }
  });

  router.get("/audit", requireAdmin, async (_req, res) => {
    try {
      const result = await pool.query(
        "SELECT time_label AS time, report_id AS id, action, reason FROM audit_logs ORDER BY id DESC",
      );
      res.json({ audit: result.rows });
    } catch {
      res.status(500).json({ error: "Gagal mengambil log audit." });
    }
  });

  router.patch("/reports/:id/status", requireAdmin, async (req, res) => {
    const reportId = req.params.id;
    const { status, reason } = req.body || {};

    if (!STATUS_LABELS[status]) {
      return res.status(400).json({ error: "Status tidak valid." });
    }
    if (!reason || !String(reason).trim()) {
      return res.status(400).json({ error: "Alasan wajib diisi." });
    }

    const client = await pool.connect();
    try {
      await client.query("BEGIN");
      const cur = await client.query("SELECT status FROM reports WHERE id = $1", [reportId]);
      if (cur.rows.length === 0) {
        await client.query("ROLLBACK");
        return res.status(404).json({ error: "Laporan tidak ditemukan." });
      }
      const oldStatus = cur.rows[0].status;
      if (oldStatus === status) {
        await client.query("ROLLBACK");
        return res.status(400).json({ error: "Pilih status yang berbeda." });
      }

      await client.query("UPDATE reports SET status = $1, reason = $2 WHERE id = $3", [
        status,
        String(reason).trim(),
        reportId,
      ]);
      await addAudit(
        client,
        reportId,
        `${STATUS_LABELS[oldStatus]} -> ${STATUS_LABELS[status]}`,
        String(reason).trim(),
      );
      await client.query("COMMIT");
      res.json({ ok: true });
    } catch {
      await client.query("ROLLBACK");
      res.status(500).json({ error: "Gagal memperbarui status laporan." });
    } finally {
      client.release();
    }
  });

  router.post("/retention/run", requireAdmin, async (req, res) => {
    try {
      const simulateExpired = Boolean(req.body?.simulateExpired);
      const deletedCount = await runRetentionCleanup(pool, simulateExpired);
      res.json({ ok: true, deletedCount });
    } catch {
      res.status(500).json({ error: "Gagal menjalankan pembersihan retensi foto." });
    }
  });

  return router;
}

module.exports = { createAdminRouter };
