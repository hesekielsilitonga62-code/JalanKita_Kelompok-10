import { useEffect, useState } from "react";
import { Icon } from "../components/Icon.jsx";
import { StatsRow } from "../components/StatsRow.jsx";
import { apiFetch } from "../api/client.js";
import {
  categories,
  catIcon,
  reasons,
  severityLabels,
  statusLabels,
} from "../constants/config.js";
import { countReports, locationName } from "../utils/helpers.js";

export function AdminPage({
  cfg,
  publicReports,
  onPublicRefresh,
  onToast,
  onOpenDeleteModal,
}) {
  const [adminToken, setAdminToken] = useState("");
  const [adminStep, setAdminStep] = useState(1);
  const [staffId, setStaffId] = useState("");
  const [staffCode, setStaffCode] = useState("");
  const [demoCode, setDemoCode] = useState("");
  const [gateError, setGateError] = useState("");

  const [adminReports, setAdminReports] = useState([]);
  const [audit, setAudit] = useState([]);
  const [statusFilter, setStatusFilter] = useState("all");
  const [catFilter, setCatFilter] = useState("all");
  const [selectedId, setSelectedId] = useState("JK-101");
  const [newStatus, setNewStatus] = useState("wait");
  const [statusReason, setStatusReason] = useState("");
  const [loadingAdmin, setLoadingAdmin] = useState(false);

  async function loadAdminData(token = adminToken) {
    if (!token) return;
    setLoadingAdmin(true);
    try {
      const [repData, audData] = await Promise.all([
        apiFetch("/admin/reports", {}, token),
        apiFetch("/admin/audit", {}, token),
      ]);
      setAdminReports(repData.reports || []);
      setAudit(audData.audit || []);
    } catch (err) {
      onToast(err.message || "Gagal memuat data petugas.");
    } finally {
      setLoadingAdmin(false);
    }
  }

  useEffect(() => {
    if (!adminToken) return;
    const timer = setInterval(() => {
      loadAdminData(adminToken);
    }, 60000);
    return () => clearInterval(timer);
  }, [adminToken]);

  const sevOrder = { high: 3, medium: 2, low: 1 };
  const sourceList = adminReports.length ? adminReports : publicReports;
  const filtered = sourceList
    .filter(
      (r) =>
        (statusFilter === "all" || r.status === statusFilter) &&
        (catFilter === "all" || r.cat === catFilter),
    )
    .sort((a, b) => sevOrder[b.sev] - sevOrder[a.sev] || countReports(b) - countReports(a));

  const selected = filtered.find((r) => r.id === selectedId) || filtered[0] || null;

  useEffect(() => {
    if (selected) {
      setNewStatus(selected.status);
      setStatusReason("");
    }
  }, [selected?.id, selected?.status]);

  function resetGate(msg = "") {
    setAdminStep(1);
    setDemoCode("");
    setStaffId("");
    setStaffCode("");
    setGateError(msg);
  }

  async function handleStep1() {
    try {
      const res = await apiFetch("/admin/login/step1", {
        method: "POST",
        body: JSON.stringify({ staffId: staffId.trim().toUpperCase() }),
      });
      setDemoCode(res.demoCode);
      setAdminStep(2);
      setGateError("");
    } catch (err) {
      setGateError(err.message);
    }
  }

  async function handleStep2() {
    try {
      const res = await apiFetch("/admin/login/step2", {
        method: "POST",
        body: JSON.stringify({ code: staffCode.trim() }),
      });
      setAdminToken(res.token);
      resetGate("");
      await loadAdminData(res.token);
      onToast("Verifikasi dua langkah berhasil. Masuk sebagai petugas.");
    } catch (err) {
      if (err.data?.reset) {
        resetGate(err.message);
      } else {
        setGateError(err.message);
      }
    }
  }

  async function handleLogout() {
    try {
      await apiFetch("/admin/logout", { method: "POST" }, adminToken);
    } catch {
      // Abaikan bila sesi sudah habis
    }
    setAdminToken("");
    setAdminReports([]);
    setAudit([]);
    resetGate("");
  }

  async function handleSaveStatus() {
    if (!selected) return;
    if (newStatus === selected.status) {
      onToast("Pilih status yang berbeda.");
      return;
    }
    if (!statusReason) {
      onToast("Alasan wajib diisi.");
      return;
    }
    try {
      await apiFetch(
        `/admin/reports/${encodeURIComponent(selected.id)}/status`,
        {
          method: "PATCH",
          body: JSON.stringify({ status: newStatus, reason: statusReason }),
        },
        adminToken,
      );
      await Promise.all([onPublicRefresh(), loadAdminData(adminToken)]);
      onToast("Status laporan diperbarui.");
    } catch (err) {
      onToast(err.message || "Gagal memperbarui status.");
    }
  }

  async function handleRunRetention() {
    try {
      const res = await apiFetch(
        "/admin/retention/run",
        {
          method: "POST",
          body: JSON.stringify({ simulateExpired: true }),
        },
        adminToken,
      );
      await loadAdminData(adminToken);
      onToast(
        res.deletedCount
          ? `${res.deletedCount} foto melewati masa simpan dan dihapus otomatis.`
          : "Belum ada foto yang bisa dihapus. Kirim laporan dulu.",
      );
    } catch (err) {
      onToast(err.message || "Gagal menjalankan pembersihan retensi.");
    }
  }

  return (
    <section id="admin" className="view active">
      <div className="pagehead">
        <p className="eyebrow">Ruang petugas · PostgreSQL</p>
        <h1>Dashboard petugas</h1>
        <p>Verifikasi laporan, tentukan tindak lanjut, dan catat alasan perubahan status.</p>
      </div>

      {!adminToken ? (
        <div className="card cardpad gate">
          <span className="bubble gate-icon">
            <Icon name="lock" />
          </span>
          <h2>Masuk petugas</h2>
          <p className="subtle">
            Langkah {adminStep} dari 2 · {adminStep === 1 ? "ID petugas" : "Kode verifikasi"}
          </p>

          {adminStep === 1 ? (
            <div>
              <div className="field">
                <label htmlFor="staffId">ID petugas</label>
                <input
                  id="staffId"
                  type="text"
                  autoComplete="off"
                  placeholder="PETUGAS-01"
                  value={staffId}
                  onChange={(e) => setStaffId(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleStep1();
                  }}
                />
              </div>
              <button type="button" className="btn primary btn-full" onClick={handleStep1}>
                Lanjut
              </button>
            </div>
          ) : (
            <div>
              <div className="notice">
                <Icon name="shield" />
                <p>
                  Kode demo (pengganti aplikasi autentikator):{" "}
                  <strong className="gate-code">{demoCode}</strong>
                </p>
              </div>
              <div className="field">
                <label htmlFor="staffCode">Kode verifikasi 6 digit</label>
                <input
                  id="staffCode"
                  type="text"
                  inputMode="numeric"
                  maxLength={6}
                  autoComplete="off"
                  value={staffCode}
                  onChange={(e) => setStaffCode(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") handleStep2();
                  }}
                />
              </div>
              <button type="button" className="btn primary btn-full" onClick={handleStep2}>
                Masuk
              </button>
            </div>
          )}

          {gateError && (
            <p className="form-error" role="alert">
              {gateError}
            </p>
          )}
          <p className="subtle">
            Autentikasi dua langkah terhubung ke sesi backend Express dan basis data PostgreSQL.
          </p>
        </div>
      ) : (
        <div>
          <div className="stats">
            <StatsRow reports={publicReports} />
          </div>

          <div className="sectionhead">
            <div>
              <h2>Antrean penanganan</h2>
              <p>Diurutkan menurut tingkat bahaya, lalu jumlah warga yang melaporkan.</p>
            </div>
            <div className="actions">
              <button type="button" className="btn secondary" onClick={onOpenDeleteModal}>
                <Icon name="trash" /> Hapus dengan kunci
              </button>
              <button type="button" className="btn secondary" onClick={handleLogout}>
                Keluar
              </button>
            </div>
          </div>

          <div className="admin-grid">
            <div className="card">
              <div className="map-top">
                <strong>Daftar laporan</strong>
                <select
                  className="select"
                  aria-label="Filter kategori petugas"
                  value={catFilter}
                  onChange={(e) => setCatFilter(e.target.value)}
                >
                  <option value="all">Semua kategori</option>
                  {categories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
                <select
                  className="select"
                  aria-label="Filter laporan petugas"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">Semua status</option>
                  {Object.entries(statusLabels).map(([k, v]) => (
                    <option key={k} value={k}>
                      {v}
                    </option>
                  ))}
                </select>
              </div>

              <div className="admin-list">
                {loadingAdmin ? (
                  <div className="empty">Memuat antrean petugas...</div>
                ) : filtered.length ? (
                  filtered.map((lap) => (
                    <button
                      key={lap.id}
                      type="button"
                      className={`adminrow ${lap.id === selected?.id ? "selected" : ""}`}
                      onClick={() => setSelectedId(lap.id)}
                    >
                      <span className={`bubble ${lap.sev === "high" ? "orange" : ""}`}>
                        <Icon name={catIcon(lap.cat)} />
                      </span>
                      <span className="rrtext">
                        <strong>
                          {lap.cat} · {lap.id}
                        </strong>
                        <small>
                          {locationName(lap.x, lap.y)} · {countReports(lap)} warga melaporkan ·{" "}
                          {severityLabels[lap.sev]}
                        </small>
                      </span>
                      <span className={`pill ${lap.status}`}>{statusLabels[lap.status]}</span>
                    </button>
                  ))
                ) : (
                  <div className="empty">Tidak ada laporan pada filter ini.</div>
                )}
              </div>
            </div>

            <div className="card cardpad admin-detail">
              {selected ? (
                <div>
                  <div className="detail-head">
                    <h3>{selected.id} · Detail laporan</h3>
                    <span className={`pill ${selected.status}`}>{statusLabels[selected.status]}</span>
                  </div>

                  {selected.latestPhoto ? (
                    <img
                      className="admin-photo"
                      src={selected.latestPhoto}
                      alt="Foto laporan yang area sensitifnya sudah diburamkan"
                    />
                  ) : selected.hasContrib ? (
                    <div className="admin-sample">
                      <Icon name="trash" /> Foto sudah dihapus otomatis (retensi {cfg.retensiHari} hari).
                    </div>
                  ) : (
                    <div className="admin-sample">
                      <Icon name="camera" /> Bukti foto contoh tidak disertakan pada data awal.
                    </div>
                  )}

                  <div className="summary detail-summary">
                    <div className="summary-row">
                      <span>Kategori</span>
                      <strong>{selected.cat}</strong>
                    </div>
                    <div className="summary-row">
                      <span>Bahaya</span>
                      <span className={`pill ${selected.sev}`}>{severityLabels[selected.sev]}</span>
                    </div>
                    <div className="summary-row">
                      <span>Lokasi internal</span>
                      <strong>
                        {selected.x}, {selected.y}
                      </strong>
                    </div>
                    <div className="summary-row">
                      <span>Warga melaporkan</span>
                      <strong>{countReports(selected)}</strong>
                    </div>
                  </div>

                  <p>Alasan saat ini: {selected.reason}</p>

                  <div className="field">
                    <label htmlFor="newStatus">Ubah status</label>
                    <select
                      id="newStatus"
                      className="select"
                      value={newStatus}
                      onChange={(e) => setNewStatus(e.target.value)}
                    >
                      {Object.entries(statusLabels).map(([k, v]) => (
                        <option key={k} value={k}>
                          {v}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="field">
                    <label htmlFor="statusReason">Alasan perubahan (berkode) *</label>
                    <select
                      id="statusReason"
                      className="select"
                      value={statusReason}
                      onChange={(e) => setStatusReason(e.target.value)}
                    >
                      <option value="">Pilih alasan</option>
                      {reasons.map((r) => (
                        <option key={r} value={r}>
                          {r}
                        </option>
                      ))}
                    </select>
                  </div>

                  <button type="button" className="btn primary btn-full" onClick={handleSaveStatus}>
                    Simpan perubahan status
                  </button>
                </div>
              ) : (
                <div className="empty">Pilih laporan untuk melihat detail.</div>
              )}
            </div>
          </div>

          <div className="sectionhead">
            <div>
              <h2>Riwayat perubahan status</h2>
              <p>Setiap perubahan status dan aktivitas penting tercatat bersama alasannya.</p>
            </div>
          </div>
          <div
            className="card audit-wrap"
            tabIndex={0}
            role="region"
            aria-label="Tabel riwayat perubahan status (geser untuk melihat semua kolom)"
          >
            <table className="audit">
              <thead>
                <tr>
                  <th>Waktu</th>
                  <th>Nomor</th>
                  <th>Aktivitas</th>
                  <th>Alasan</th>
                </tr>
              </thead>
              <tbody>
                {audit.length ? (
                  audit.map((row, idx) => (
                    <tr key={`${row.id}-${row.time}-${idx}`}>
                      <td>{row.time}</td>
                      <td>{row.id}</td>
                      <td>{row.action}</td>
                      <td>{row.reason}</td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={4}>Belum ada perubahan.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>

          <div className="sectionhead">
            <div>
              <h2>Retensi foto</h2>
              <p>
                Foto dihapus otomatis {cfg.retensiHari} hari setelah dikirim, tanpa menunggu
                petugas ingat. Pembersihan berjalan saat halaman dibuka dan tiap menit.
              </p>
            </div>
            <button type="button" className="btn secondary" onClick={handleRunRetention}>
              <Icon name="trash" /> Simulasikan 31 hari berlalu
            </button>
          </div>
        </div>
      )}
    </section>
  );
}
