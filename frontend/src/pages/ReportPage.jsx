import { useEffect, useRef, useState } from "react";
import { Icon } from "../components/Icon.jsx";
import { MapArt } from "../components/MapArt.jsx";
import { apiFetch } from "../api/client.js";
import {
  categories,
  categoryGroups,
  catIcon,
  severityLabels,
  statusLabels,
} from "../constants/config.js";
import { countReports, locationName } from "../utils/helpers.js";

function drawSampleScene(c, kind) {
  const ctx = c.getContext("2d");
  const w = c.width;
  const h = c.height;
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.45);
  sky.addColorStop(0, "#cde0e6");
  sky.addColorStop(1, "#e7f0ea");
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.45);
  ctx.fillStyle = "#5f6869";
  ctx.fillRect(0, h * 0.45, w, h * 0.55);
  ctx.fillStyle = "#7a8485";
  ctx.fillRect(0, h * 0.45, w, 12);

  if (kind === "road") {
    ctx.fillStyle = "#2b2f30";
    ctx.beginPath();
    ctx.ellipse(270, 310, 110, 48, 0.08, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = "#9aa3a4";
    ctx.lineWidth = 4;
    ctx.stroke();
  } else if (kind === "pole") {
    ctx.strokeStyle = "#626b6e";
    ctx.lineWidth = 16;
    ctx.beginPath();
    ctx.moveTo(260, 410);
    ctx.lineTo(310, 60);
    ctx.stroke();
  } else {
    ctx.fillStyle = "#626b6e";
    ctx.fillRect(260, 140, 12, 260);
    ctx.fillStyle = "#e6a22d";
    ctx.beginPath();
    ctx.moveTo(266, 70);
    ctx.lineTo(325, 165);
    ctx.lineTo(207, 165);
    ctx.closePath();
    ctx.fill();
  }

  ctx.fillStyle = "#f1c29b";
  ctx.beginPath();
  ctx.arc(540, 145, 36, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = "#1f2d2a";
  ctx.fillRect(465, 290, 165, 62);
  ctx.fillStyle = "#ffffff";
  ctx.font = "bold 24px sans-serif";
  ctx.fillText("B 1234 XX", 486, 330);
}

function blurRect(ctx, source, x, y, w, h) {
  const rx = Math.max(0, Math.round(x));
  const ry = Math.max(0, Math.round(y));
  const rw = Math.min(source.width - rx, Math.round(w));
  const rh = Math.min(source.height - ry, Math.round(h));
  if (rw < 4 || rh < 4) return;
  const cells = 7;
  const sw = Math.max(2, Math.round((rw / Math.max(rw, rh)) * cells));
  const sh = Math.max(2, Math.round((rh / Math.max(rw, rh)) * cells));
  const tmp = document.createElement("canvas");
  tmp.width = sw;
  tmp.height = sh;
  const tctx = tmp.getContext("2d");
  tctx.drawImage(source, rx, ry, rw, rh, 0, 0, sw, sh);
  ctx.save();
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(tmp, 0, 0, sw, sh, rx, ry, rw, rh);
  ctx.restore();
}

export function ReportPage({
  cfg,
  publicReports,
  onSubmitted,
  onNavigate,
  onToast,
  onOpenDeleteModal,
}) {
  const [step, setStep] = useState(1);
  const [hasPhoto, setHasPhoto] = useState(false);
  const [sampleKind, setSampleKind] = useState("road");
  const [masks, setMasks] = useState([]);
  const [reviewed, setReviewed] = useState(false);
  const [cat, setCat] = useState("");
  const [sev, setSev] = useState("");
  const [locationPoint, setLocationPoint] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);

  const canvasRef = useRef(null);
  const sourceCanvasRef = useRef(null);
  const dragRef = useRef(null);
  const startTimeRef = useRef(0);
  const loadVersionRef = useRef(0);
  const camInputRef = useRef(null);
  const fileInputRef = useRef(null);

  function redrawCanvas(nextMasks = masks, activeDrag = dragRef.current) {
    const cv = canvasRef.current;
    const src = sourceCanvasRef.current;
    if (!cv || !src) return;
    cv.width = src.width;
    cv.height = src.height;
    const ctx = cv.getContext("2d");
    ctx.drawImage(src, 0, 0);
    for (const m of nextMasks) {
      blurRect(ctx, src, m.x, m.y, m.w, m.h);
      ctx.strokeStyle = "#f0b13a";
      ctx.lineWidth = 2;
      ctx.strokeRect(m.x, m.y, m.w, m.h);
    }
    if (activeDrag) {
      const rx = Math.min(activeDrag.x0, activeDrag.x1);
      const ry = Math.min(activeDrag.y0, activeDrag.y1);
      const rw = Math.abs(activeDrag.x1 - activeDrag.x0);
      const rh = Math.abs(activeDrag.y1 - activeDrag.y0);
      ctx.strokeStyle = "#145f4a";
      ctx.lineWidth = 2;
      ctx.setLineDash([6, 4]);
      ctx.strokeRect(rx, ry, rw, rh);
      ctx.setLineDash([]);
    }
  }

  useEffect(() => {
    if (hasPhoto) redrawCanvas();
  }, [hasPhoto, masks]);

  async function handleFileSelect(file) {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
      onToast("Format foto harus JPEG, PNG, atau WebP.");
      return;
    }
    if (file.size > 10 * 1024 * 1024) {
      onToast("Ukuran foto maksimal 10 MB.");
      return;
    }
    const ver = ++loadVersionRef.current;
    try {
      const bmp = await createImageBitmap(file);
      if (ver !== loadVersionRef.current) {
        bmp.close();
        return;
      }
      const scale = Math.min(1, 1000 / Math.max(bmp.width, bmp.height));
      const w = Math.round(bmp.width * scale);
      const h = Math.round(bmp.height * scale);
      const off = document.createElement("canvas");
      off.width = w;
      off.height = h;
      off.getContext("2d").drawImage(bmp, 0, 0, w, h);
      bmp.close();

      sourceCanvasRef.current = off;
      if (!startTimeRef.current) startTimeRef.current = Date.now();
      setMasks([]);
      setReviewed(false);
      setHasPhoto(true);
    } catch {
      onToast("Foto tidak dapat dibaca.");
    }
  }

  function loadSample(kind = sampleKind) {
    loadVersionRef.current += 1;
    const off = document.createElement("canvas");
    off.width = 720;
    off.height = 420;
    drawSampleScene(off, kind);
    sourceCanvasRef.current = off;
    if (!startTimeRef.current) startTimeRef.current = Date.now();
    const initialMasks = [
      { x: 495, y: 100, w: 90, h: 90 },
      { x: 455, y: 280, w: 185, h: 80 },
    ];
    setMasks(initialMasks);
    setReviewed(false);
    setHasPhoto(true);
    if (kind === "road") setCat(categories[0]);
    if (kind === "pole") setCat(categories[4]);
    if (kind === "sign") setCat(categories[3]);
  }

  function canvasCoords(e) {
    const cv = canvasRef.current;
    const r = cv.getBoundingClientRect();
    return {
      x: ((e.clientX - r.left) * cv.width) / r.width,
      y: ((e.clientY - r.top) * cv.height) / r.height,
    };
  }

  function onPointerDown(e) {
    if (!hasPhoto) return;
    const p = canvasCoords(e);
    dragRef.current = { x0: p.x, y0: p.y, x1: p.x, y1: p.y };
    e.currentTarget.setPointerCapture(e.pointerId);
    redrawCanvas(masks, dragRef.current);
  }

  function onPointerMove(e) {
    if (!dragRef.current) return;
    const p = canvasCoords(e);
    dragRef.current.x1 = p.x;
    dragRef.current.y1 = p.y;
    redrawCanvas(masks, dragRef.current);
  }

  function onPointerUp() {
    if (!dragRef.current) return;
    const d = dragRef.current;
    dragRef.current = null;
    const rw = Math.abs(d.x1 - d.x0);
    const rh = Math.abs(d.y1 - d.y0);
    if (rw >= 5 && rh >= 5) {
      const next = [...masks, { x: Math.min(d.x0, d.x1), y: Math.min(d.y0, d.y1), w: rw, h: rh }];
      setMasks(next);
      setReviewed(false);
    } else {
      redrawCanvas(masks, null);
    }
  }

async function handleSubmit() {
    if (!cat || !sev || !locationPoint || !sourceCanvasRef.current || !reviewed) return;
    let sanitized = "";
    try {
      dragRef.current = null;
      const src = sourceCanvasRef.current;
      const out = document.createElement("canvas");
      out.width = src.width;
      out.height = src.height;
      const octx = out.getContext("2d");
      octx.drawImage(src, 0, 0);
      for (const m of masks) {
        blurRect(octx, src, m.x, m.y, m.w, m.h);
      }
      sanitized = out.toDataURL("image/jpeg", 0.83);
      if (!sanitized.startsWith("data:image/jpeg")) throw new Error("encode");
    } catch {
      onToast("Foto gagal diproses; laporan tidak dicatat.");
      setStep(1);
      setReviewed(false);
      return;
    }

    setSubmitting(true);
    try {
      const res = await apiFetch("/reports", {
        method: "POST",
        body: JSON.stringify({
          cat,
          sev,
          x: locationPoint.x,
          y: locationPoint.y,
          photo: sanitized,
        }),
      });
      const det = startTimeRef.current ? Math.round((Date.now() - startTimeRef.current) / 1000) : 0;
      startTimeRef.current = 0;
      setResult({ ...res, elapsedSec: det });
      sourceCanvasRef.current = null;
      setHasPhoto(false);
      setMasks([]);
      setReviewed(false);
      setStep(3);
      await onSubmitted(res.report.id);
    } catch (err) {
      onToast(err.message || "Gagal mengirim laporan ke server.");
    } finally {
      setSubmitting(false);
    }
  }

  function resetAll() {
    loadVersionRef.current += 1;
    startTimeRef.current = 0;
    sourceCanvasRef.current = null;
    dragRef.current = null;
    setHasPhoto(false);
    setMasks([]);
    setReviewed(false);
    setCat("");
    setSev("");
    setLocationPoint(null);
    setResult(null);
    setStep(1);
  }

  async function copyKey() {
    if (!result?.deleteKey) return;
    try {
      await navigator.clipboard.writeText(result.deleteKey);
      onToast("Kunci disalin.");
    } catch {
      onToast("Salin kunci secara manual dari kotak di layar.");
    }
  }

  return (
    <section id="report" className="view active">
      <div className="pagehead" style={{ maxWidth: 1050, margin: "4px auto 23px" }}>
        <p className="eyebrow">Pelaporan warga</p>
        <h1>Buat laporan kerusakan</h1>
        <p>
          Laporkan jalan atau fasilitas lalu lintas yang rusak, bukan identitas orang. Ambil foto
          dari tempat aman; jangan mendekati tiang roboh atau kabel listrik.
        </p>
      </div>

      <div className="report-layout">
        <div className="card">
          <div className="steps">
            <div className={`stepitem ${step === 1 ? "current" : step > 1 ? "done" : ""}`}>
              <span className="stepnum">1</span>
              Foto &amp; privasi
            </div>
            <div className={`stepitem ${step === 2 ? "current" : step > 2 ? "done" : ""}`}>
              <span className="stepnum">2</span>
              Detail laporan
            </div>
            <div className={`stepitem ${step === 3 ? "current" : ""}`}>
              <span className="stepnum">3</span>
              Konfirmasi
            </div>
          </div>

          {step === 1 && (
            <div className="step-pane active">
              <h2>Tambahkan bukti foto</h2>
              <p className="intro">
                Foto diproses di perangkat ini. Seret kotak di atas setiap wajah, pelat nomor, atau
                identitas lain; area itu diburamkan sebelum foto dikirim.
              </p>
              <div className="upload">
                <div className="bubble">
                  <Icon name="camera" />
                </div>
                <strong>Unggah foto kerusakan jalan atau fasilitas</strong>
                <p>JPG, PNG, atau WebP · maksimal 10 MB</p>
                <div className="actions" style={{ justifyContent: "center" }}>
                  <button
                    type="button"
                    className="btn primary"
                    onClick={() => camInputRef.current?.click()}
                  >
                    <Icon name="camera" /> Ambil foto
                  </button>
                  <button
                    type="button"
                    className="btn secondary"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Pilih dari galeri
                  </button>
                  <button
                    type="button"
                    className="btn secondary"
                    onClick={() => loadSample(sampleKind)}
                  >
                    Pakai foto contoh
                  </button>
                </div>
                <div className="sample-select">
                  <label htmlFor="sampleKind">Jenis ilustrasi contoh</label>
                  <select
                    id="sampleKind"
                    className="select"
                    value={sampleKind}
                    onChange={(e) => setSampleKind(e.target.value)}
                  >
                    <option value="road">Jalan berlubang</option>
                    <option value="pole">Tiang bengkok / miring</option>
                    <option value="sign">Rambu lalu lintas rusak</option>
                  </select>
                </div>
                <input
                  ref={camInputRef}
                  type="file"
                  accept="image/*"
                  capture="environment"
                  hidden
                  onChange={(e) => handleFileSelect(e.target.files?.[0])}
                />
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  hidden
                  onChange={(e) => handleFileSelect(e.target.files?.[0])}
                />
              </div>

              {hasPhoto && (
                <div className="preview show">
                  <div className="toolbar">
                    <strong>Pratinjau foto yang akan digunakan</strong>
                    <span className="subtle">{masks.length} area disamarkan</span>
                  </div>
                  <div className="canvas-shell">
                    <canvas
                      ref={canvasRef}
                      width={720}
                      height={420}
                      aria-label="Pratinjau foto; seret untuk memburamkan area identitas"
                      onPointerDown={onPointerDown}
                      onPointerMove={onPointerMove}
                      onPointerUp={onPointerUp}
                    />
                  </div>
                  <div className="toolbar">
                    <button
                      type="button"
                      className="btn secondary"
                      disabled={!masks.length}
                      onClick={() => {
                        setMasks((m) => m.slice(0, -1));
                        setReviewed(false);
                      }}
                    >
                      Urungkan area
                    </button>
                    <button
                      type="button"
                      className="btn secondary"
                      disabled={!masks.length}
                      onClick={() => {
                        setMasks([]);
                        setReviewed(false);
                      }}
                    >
                      Ulangi semua area
                    </button>
                    <span className="subtle">
                      Seret kotak di atas bagian sensitif untuk memburamkannya.
                    </span>
                  </div>
                  <div className="notice">
                    <Icon name="shield" />
                    <p>
                      Area bertanda diburamkan di browser. Gambar dibuat ulang sebagai JPEG dari
                      piksel hasil blur, jadi foto asli dan metadata EXIF tidak ikut. Jika
                      pemrosesan gagal, laporan tidak dikirim.
                    </p>
                  </div>
                  <label className="check">
                    <input
                      type="checkbox"
                      checked={reviewed}
                      onChange={(e) => setReviewed(e.target.checked)}
                    />
                    <span>
                      Saya telah memeriksa pratinjau; semua wajah, pelat nomor, dan identitas lain
                      sudah diburamkan atau tidak ada di dalam foto.
                    </span>
                  </label>
                </div>
              )}

              <div className="bottom-actions">
                <button type="button" className="btn secondary" onClick={() => onNavigate("home")}>
                  Kembali
                </button>
                <button
                  type="button"
                  className="btn primary"
                  disabled={!hasPhoto || !reviewed}
                  onClick={() => setStep(2)}
                >
                  Lanjut
                  <Icon name="arrow" />
                </button>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="step-pane active">
              <h2>Detail kerusakan</h2>
              <p className="intro">
                Pilih jenis kerusakan jalan atau fasilitas, tingkat bahaya, lalu tentukan lokasinya
                pada peta ilustrasi.
              </p>

              <div className="field">
                <span className="fieldtitle">Kategori kerusakan *</span>
                <div className="category-groups">
                  {categoryGroups.map((g) => (
                    <div key={g.title} className="category-group">
                      <h3>
                        <Icon name={g.ico} /> {g.title}
                      </h3>
                      <div className="choices">
                        {g.indices.map((i) => {
                          const c = categories[i];
                          return (
                            <button
                              key={c}
                              type="button"
                              className={`choice ${cat === c ? "active" : ""}`}
                              aria-pressed={cat === c}
                              onClick={() => setCat(c)}
                            >
                              <Icon name={catIcon(c)} />
                              {c}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="field">
                <span className="fieldtitle">Tingkat bahaya *</span>
                <p className="subtle" style={{ margin: "0 0 9px" }}>
                  Pilih tinggi jika berpotensi langsung membahayakan pengguna jalan, misalnya tiang
                  hampir roboh atau lampu lalu lintas tidak berfungsi.
                </p>
                <div className="severity">
                  {Object.entries(severityLabels).map(([k, v]) => (
                    <button
                      key={k}
                      type="button"
                      className={`choice ${sev === k ? "active" : ""}`}
                      aria-pressed={sev === k}
                      onClick={() => setSev(k)}
                    >
                      <i
                        className="dot"
                        style={{ background: { low: "#2e9567", medium: "#e6a22d", high: "#c65b43" }[k] }}
                      />
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              <div className="field">
                <span className="fieldtitle">Titik kerusakan *</span>
                <div
                  className="map locmap"
                  role="group"
                  aria-label="Pilih lokasi kerusakan pada peta simulasi"
                  onClick={(e) => {
                    const b = e.currentTarget.getBoundingClientRect();
                    setLocationPoint({
                      x: Math.round(Math.max(0, Math.min(800, ((e.clientX - b.left) * 800) / b.width))),
                      y: Math.round(Math.max(0, Math.min(450, ((e.clientY - b.top) * 450) / b.height))),
                    });
                  }}
                >
                  <MapArt />
                  <div className="pinlayer" style={{ pointerEvents: "none" }}>
                    {locationPoint && (
                      <span
                        className="map-pin verified"
                        style={{ left: `${locationPoint.x / 8}%`, top: `${locationPoint.y / 4.5}%` }}
                      >
                        <span>✓</span>
                      </span>
                    )}
                  </div>
                  <span className="map-note">Klik untuk menaruh pin · peta contoh</span>
                </div>
                <div className="toolbar">
                  <button
                    type="button"
                    className="btn secondary"
                    onClick={() => setLocationPoint({ x: 340, y: 245 })}
                  >
                    <Icon name="pin" /> Pilih titik contoh
                  </button>
                  <button
                    type="button"
                    className="btn secondary"
                    onClick={() => {
                      const r = publicReports.find((item) => item.id === "JK-101") || publicReports[0];
                      if (r) {
                        setLocationPoint({ x: r.x, y: r.y });
                        setCat(r.cat);
                        onToast("Titik dan kategori laporan lama dipilih.");
                      }
                    }}
                  >
                    Pakai titik laporan lama
                  </button>
                </div>
                <div className="location-label">
                  {locationPoint
                    ? `${locationName(locationPoint.x, locationPoint.y)} · titik simulasi (${locationPoint.x}, ${locationPoint.y})`
                    : "Klik peta untuk menaruh pin. Belum ada titik dipilih."}
                </div>
              </div>

              <div className="notice">
                <Icon name="list" />
                <p>
                  JalanKita tidak meminta nama, nomor telepon, email, maupun teks tuduhan. Pada
                  prototipe ini, lokasi hanya berupa koordinat simulasi.
                </p>
              </div>

              <div className="bottom-actions">
                <button type="button" className="btn secondary" onClick={() => setStep(1)}>
                  Kembali
                </button>
                <button
                  type="button"
                  className="btn primary"
                  disabled={!cat || !sev || !locationPoint || submitting}
                  onClick={handleSubmit}
                >
                  {submitting ? "Mengirim ke PostgreSQL..." : "Kirim laporan"}
                  <Icon name="arrow" />
                </button>
              </div>
            </div>
          )}

          {step === 3 && result && (
            <div className="step-pane active">
              <div className="success">
                <div className="bigcheck">
                  <Icon name="check" />
                </div>
                <h2>Laporan berhasil dicatat!</h2>
                <p className="intro">
                  {result.merged
                    ? "Kontribusi digabung dengan titik kerusakan yang sudah ada."
                    : "Laporan baru tersimpan di basis data dan menunggu verifikasi petugas."}
                </p>
                <div className="summary">
                  <div className="summary-row">
                    <span>Nomor titik</span>
                    <strong>{result.report.id}</strong>
                  </div>
                  <div className="summary-row">
                    <span>Kategori</span>
                    <strong>{result.report.cat}</strong>
                  </div>
                  <div className="summary-row">
                    <span>Tingkat bahaya</span>
                    <strong>{severityLabels[result.report.sev]}</strong>
                  </div>
                  <div className="summary-row">
                    <span>Lokasi</span>
                    <strong>{locationName(result.report.x, result.report.y)}</strong>
                  </div>
                  <div className="summary-row">
                    <span>Status</span>
                    <strong>{statusLabels[result.report.status]}</strong>
                  </div>
                  <div className="summary-row">
                    <span>Warga melaporkan</span>
                    <strong>{countReports(result.report)}</strong>
                  </div>
                  <div className="summary-row">
                    <span>Waktu pengisian</span>
                    <strong>
                      {result.elapsedSec} detik ·{" "}
                      {result.elapsedSec <= cfg.targetDetik ? "memenuhi" : "melewati"} target{" "}
                      {cfg.targetDetik} detik
                    </strong>
                  </div>
                </div>

                <div className="keybox">
                  <strong>
                    <Icon name="lock" /> Kunci penghapusan laporan
                  </strong>
                  <code>{result.deleteKey}</code>
                  <small>
                    Simpan kunci ini jika ingin menghapus kontribusi laporan dari basis data.
                  </small>
                  <div className="toolbar">
                    <button type="button" className="btn secondary" onClick={copyKey}>
                      <Icon name="copy" /> Salin kunci
                    </button>
                  </div>
                </div>

                <div className="success-actions">
                  <button type="button" className="btn primary" onClick={() => onNavigate("map")}>
                    Lihat peta laporan
                  </button>
                  <button type="button" className="btn secondary" onClick={resetAll}>
                    Buat laporan lain
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>

        <aside className="aside">
          <div className="card cardpad">
            <h3>
              <Icon name="shield" style={{ color: "#145f4a" }} />
              Privasi kamu penting
            </h3>
            <p>Rancangan pelaporan mengurangi data yang tidak diperlukan sejak awal.</p>
            <div className="aside-row">
              <Icon name="lock" />
              <div>
                <strong>Tanpa akun warga</strong>
                <p>Tidak ada formulir identitas atau kontak.</p>
              </div>
            </div>
            <div className="aside-row">
              <Icon name="eye" />
              <div>
                <strong>Foto tidak tampil publik</strong>
                <p>Hanya pratinjau foto yang telah diproses untuk petugas.</p>
              </div>
            </div>
            <div className="aside-row">
              <Icon name="check" />
              <div>
                <strong>Gagal aman</strong>
                <p>
                  Pengiriman dinonaktifkan sampai foto tersedia dan pemeriksaan privasi disetujui.
                </p>
              </div>
            </div>
          </div>
          <div className="card cardpad">
            <h3>Perlu menghapus laporan?</h3>
            <p>Masukkan kunci penghapusan yang diberikan saat pelaporan.</p>
            <button
              type="button"
              className="btn secondary"
              style={{ marginTop: 14, width: "100%" }}
              onClick={onOpenDeleteModal}
            >
              <Icon name="trash" /> Hapus kontribusi
            </button>
          </div>
        </aside>
      </div>
    </section>
  );
}
