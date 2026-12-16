"use strict";

const activeSessions = new Set();

function requireAdmin(req, res, next) {
  const auth = req.headers.authorization || "";
  const token = auth.startsWith("Bearer ") ? auth.slice(7) : "";
  if (!token || !activeSessions.has(token)) {
    return res.status(401).json({ error: "Sesi petugas tidak valid atau sudah berakhir." });
  }
  req.adminToken = token;
  next();
}

module.exports = { activeSessions, requireAdmin };
