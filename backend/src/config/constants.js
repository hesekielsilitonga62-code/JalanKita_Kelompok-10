"use strict";

const cfg = {
  radiusGabung: 25,
  targetDetik: 60,
  batasLapor: Number(process.env.RATE_LIMIT_MAX || 5),
  jendelaMenit: Number(process.env.RATE_LIMIT_WINDOW_MIN || 10),
  retensiHari: Number(process.env.RETENTION_DAYS || 30),
};

const CATEGORIES = [
  "Jalan berlubang",
  "Aspal amblas",
  "Lampu jalan mati",
  "Rambu lalu lintas rusak",
  "Tiang bengkok / miring",
  "Tiang roboh",
  "Rambu hilang / terhalang",
  "Lampu lalu lintas rusak",
  "Pembatas jalan rusak",
  "Trotoar rusak",
];

const STATUS_LABELS = {
  wait: "Menunggu verifikasi",
  verified: "Terverifikasi",
  fixed: "Diperbaiki",
  rejected: "Ditolak",
  quarantine: "Karantina",
};

const SEV_RANK = { low: 1, medium: 2, high: 3 };
const STAFF_ID = (process.env.ADMIN_STAFF_ID || "PETUGAS-01").toUpperCase();

module.exports = { cfg, CATEGORIES, STATUS_LABELS, SEV_RANK, STAFF_ID };
