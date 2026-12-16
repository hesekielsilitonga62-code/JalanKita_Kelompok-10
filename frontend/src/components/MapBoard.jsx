import { useState } from "react";
import { Icon } from "./Icon.jsx";
import { MapArt } from "./MapArt.jsx";
import { categories, catIcon, severityLabels, statusColors, statusLabels } from "../constants/config.js";
import { countReports, locationName } from "../utils/helpers.js";

export function MapBoard({ reports, selectedId, onSelect, loading, error }) {
  const [catFilter, setCatFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  const visible = reports.filter(
    (r) =>
      (catFilter === "all" || r.cat === catFilter) &&
      (statusFilter === "all" || r.status === statusFilter) &&
      r.status !== "quarantine",
  );
  const selected = visible.find((r) => r.id === selectedId) || visible[0] || null;

  return (
    <div className="map-grid">
      <div className="card map-panel">
        <div className="map-top">
          <strong>
            <Icon name="map" /> Peta ilustrasi
          </strong>
          <select
            className="select"
            aria-label="Filter kategori"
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
            aria-label="Filter status"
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

        <div className="map">
          <MapArt />
          <div className="pinlayer">
            {visible.map((r) => {
              const p = { x: Math.round(r.x / 20) * 20, y: Math.round(r.y / 20) * 20 };
              return (
                <button
                  key={r.id}
                  type="button"
                  className={`map-pin ${r.status} ${r.id === selected?.id ? "selected" : ""}`}
                  style={{ left: `${p.x / 8}%`, top: `${p.y / 4.5}%` }}
                  aria-label={`${countReports(r)} warga melaporkan, ${r.id}, ${r.cat}, ${statusLabels[r.status]}`}
                  onClick={() => onSelect(r.id)}
                >
                  <span>{countReports(r)}</span>
                </button>
              );
            })}
          </div>
          <span className="map-note">Peta skematik · posisi publik dibulatkan</span>
        </div>

        <div className="legend">
          {Object.entries(statusLabels).map(([k, v]) => (
            <span key={k}>
              <i className="dot" style={{ background: statusColors[k] }} />
              {v}
            </span>
          ))}
        </div>
      </div>

      <div className="card">
        <div className="map-top">
          <strong>Laporan di peta</strong>
          <span className="subtle">{visible.length} titik</span>
        </div>

        <div className="reportlist">
          {loading ? (
            <div className="empty">Memuat data laporan dari server...</div>
          ) : error ? (
            <div className="empty">{error}</div>
          ) : visible.length ? (
            visible.map((r) => (
              <button
                key={r.id}
                type="button"
                className={`reportrow ${r.id === selected?.id ? "selected" : ""}`}
                onClick={() => onSelect(r.id)}
              >
                <span className={`bubble ${r.sev === "high" ? "orange" : ""}`}>
                  <Icon name={catIcon(r.cat)} />
                </span>
                <span className="rrtext">
                  <strong>{r.cat}</strong>
                  <small>
                    {locationName(r.x, r.y)} · {countReports(r)} warga melaporkan
                  </small>
                </span>
                <span className={`pill ${r.status}`}>{statusLabels[r.status]}</span>
              </button>
            ))
          ) : (
            <div className="empty">Tidak ada laporan untuk filter ini.</div>
          )}
        </div>

        <div className="detailbox">
          {selected ? (
            <>
              <strong>
                {selected.id} · {selected.cat}
              </strong>
              <br />
              Tingkat bahaya: {severityLabels[selected.sev]} · {countReports(selected)} warga melaporkan
              <br />
              Alasan status: {selected.reason}
              <br />
              <span className="subtle">Foto dan lokasi presisi tidak ditampilkan.</span>
            </>
          ) : (
            "Tidak ada detail yang dapat ditampilkan."
          )}
        </div>
      </div>
    </div>
  );
}
