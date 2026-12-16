CREATE TABLE IF NOT EXISTS reports (
  id VARCHAR(20) PRIMARY KEY,
  cat VARCHAR(100) NOT NULL,
  sev VARCHAR(20) NOT NULL CHECK (sev IN ('low', 'medium', 'high')),
  x INTEGER NOT NULL CHECK (x >= 0 AND x <= 800),
  y INTEGER NOT NULL CHECK (y >= 0 AND y <= 450),
  status VARCHAR(20) NOT NULL DEFAULT 'wait' CHECK (status IN ('wait', 'verified', 'fixed', 'rejected', 'quarantine')),
  reason TEXT NOT NULL,
  base_count INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS contributions (
  id SERIAL PRIMARY KEY,
  report_id VARCHAR(20) NOT NULL REFERENCES reports(id) ON DELETE CASCADE,
  key_hash VARCHAR(64) NOT NULL UNIQUE,
  photo TEXT,
  sev VARCHAR(20) NOT NULL CHECK (sev IN ('low', 'medium', 'high')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS audit_logs (
  id SERIAL PRIMARY KEY,
  time_label VARCHAR(50) NOT NULL,
  report_id VARCHAR(20) NOT NULL,
  action TEXT NOT NULL,
  reason TEXT NOT NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

INSERT INTO reports (id, cat, sev, x, y, status, reason, base_count) VALUES
  ('JK-101', 'Jalan berlubang', 'high', 286, 152, 'wait', 'Menunggu pemeriksaan petugas', 3),
  ('JK-102', 'Aspal amblas', 'high', 543, 250, 'verified', 'A1 · Lokasi dan kerusakan sesuai', 5),
  ('JK-103', 'Lampu jalan mati', 'medium', 165, 330, 'fixed', 'A5 · Perbaikan tercatat selesai', 2),
  ('JK-104', 'Rambu lalu lintas rusak', 'low', 672, 108, 'wait', 'Menunggu pemeriksaan petugas', 1),
  ('JK-105', 'Jalan berlubang', 'medium', 420, 365, 'rejected', 'A2 · Bukti tidak menunjukkan kerusakan', 1),
  ('JK-106', 'Tiang bengkok / miring', 'high', 145, 246, 'wait', 'Menunggu pemeriksaan petugas', 2),
  ('JK-107', 'Tiang roboh', 'high', 280, 412, 'verified', 'A1 · Lokasi dan kerusakan sesuai', 3),
  ('JK-108', 'Lampu lalu lintas rusak', 'high', 540, 118, 'wait', 'Menunggu pemeriksaan petugas', 2),
  ('JK-109', 'Rambu hilang / terhalang', 'medium', 690, 250, 'verified', 'A1 · Lokasi dan kerusakan sesuai', 1)
ON CONFLICT (id) DO NOTHING;

INSERT INTO audit_logs (time_label, report_id, action, reason)
SELECT v.time_label, v.report_id, v.action, v.reason
FROM (
  VALUES
    ('Data contoh', 'JK-103', 'Terverifikasi → Diperbaiki', 'A5 · Perbaikan tercatat selesai'),
    ('Data contoh', 'JK-102', 'Menunggu verifikasi → Terverifikasi', 'A1 · Lokasi dan kerusakan sesuai'),
    ('Data contoh', 'JK-105', 'Menunggu verifikasi → Ditolak', 'A2 · Bukti tidak menunjukkan kerusakan')
) AS v(time_label, report_id, action, reason)
WHERE NOT EXISTS (SELECT 1 FROM audit_logs);
