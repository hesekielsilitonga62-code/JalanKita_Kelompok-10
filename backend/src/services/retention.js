"use strict";

const { cfg } = require("../config/constants");

function nowTimeLabel() {
  return new Date().toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}

async function addAudit(client, reportId, action, reason) {
  await client.query(
    "INSERT INTO audit_logs (time_label, report_id, action, reason) VALUES ($1, $2, $3, $4)",
    [nowTimeLabel(), reportId, action, reason],
  );
}

async function runRetentionCleanup(pool, simulateExpired = false) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const condition = simulateExpired
      ? "photo IS NOT NULL"
      : "photo IS NOT NULL AND created_at < NOW() - ($1 || ' days')::interval";
    const params = simulateExpired ? [] : [String(cfg.retensiHari)];

    const cleared = await client.query(
      `UPDATE contributions SET photo = NULL WHERE ${condition} RETURNING report_id`,
      params,
    );

    const perReport = {};
    for (const row of cleared.rows) {
      perReport[row.report_id] = (perReport[row.report_id] || 0) + 1;
    }

    for (const [reportId, countCleared] of Object.entries(perReport)) {
      await addAudit(
        client,
        reportId,
        "Foto dihapus otomatis",
        `Retensi ${cfg.retensiHari} hari (${countCleared} foto)`,
      );
    }

    await client.query("COMMIT");
    return cleared.rows.length;
  } catch (err) {
    await client.query("ROLLBACK");
    throw err;
  } finally {
    client.release();
  }
}

module.exports = { addAudit, runRetentionCleanup };
