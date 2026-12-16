import { Icon } from "../components/Icon.jsx";
import { StatsRow } from "../components/StatsRow.jsx";
import { MapBoard } from "../components/MapBoard.jsx";
import { categories, categoryGroups, catIcon } from "../constants/config.js";

export function HomePage({
  reports,
  selectedPublic,
  onSelectPublic,
  onNavigate,
  loading,
  error,
}) {
  return (
    <section id="home" className="view active">
      <div className="hero band">
        <div className="band-in hero-in">
          <div className="hero-text">
            <p className="eyebrow">Inisiatif warga · Privasi sejak desain</p>
            <h1>
              Lapor <span className="mark">aman.</span>
              <br />
              Jalan nyaman.
            </h1>
            <p className="lead">
              Laporkan lubang, tiang miring, rambu rusak, dan fasilitas jalan lainnya tanpa akun.
              Foto diproses di perangkatmu, dan status penanganannya bisa dilihat siapa saja.
            </p>
            <div className="actions">
              <button type="button" className="btn amber" onClick={() => onNavigate("report")}>
                <Icon name="camera" />
                Buat laporan
              </button>
              <button type="button" className="btn ghost" onClick={() => onNavigate("map")}>
                <Icon name="map" />
                Lihat peta
              </button>
            </div>
            <div className="trust">
              <span>
                <Icon name="check" />
                Tanpa akun warga
              </span>
              <span>
                <Icon name="shield" />
                Foto diproses lokal
              </span>
              <span>
                <Icon name="list" />
                Tanpa kolom tuduhan
              </span>
            </div>
          </div>

          <div className="hero-art">
            <svg
              viewBox="0 0 480 420"
              role="img"
              aria-label="Ilustrasi jalan berlubang yang ditandai pin laporan"
            >
              <path
                d="M0 160 L74 118 L152 148 L246 100 L334 144 L424 108 L480 132 V420 H0Z"
                fill="#17644f"
              />
              <path
                d="M0 200 L96 158 L196 184 L306 148 L404 178 L480 160 V420 H0Z"
                fill="#124f3e"
              />
              <path d="M214 182 H266 L456 420 H24Z" fill="#06201a" />
              <path
                d="M214 182 L24 420 M266 182 L456 420"
                stroke="#d9efe3"
                strokeWidth="3"
                opacity=".75"
                fill="none"
              />
              <g stroke="#f0b13a" fill="none">
                <path d="M240 190v9" strokeWidth="2" />
                <path d="M240 210v15" strokeWidth="3.5" />
                <path d="M240 244v23" strokeWidth="5.5" />
                <path d="M240 292v34" strokeWidth="8" />
                <path d="M240 354v56" strokeWidth="12" />
              </g>
              <g stroke="#9fd0b9" strokeWidth="5" strokeLinecap="round" fill="none">
                <path d="M60 352 L66 282" />
                <path d="M66 282 L92 266" />
              </g>
              <g transform="translate(66 296) scale(.55)">
                <path
                  d="M0 0c-20-24-30-36-30-52a30 30 0 1 1 60 0c0 16-10 28-30 52z"
                  fill="#5fb0d6"
                />
                <path
                  d="M-12-52l8 8 16-18"
                  stroke="#06201a"
                  strokeWidth="6"
                  fill="none"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </g>
              <ellipse cx="338" cy="338" rx="56" ry="17" fill="#020b09" />
              <ellipse
                cx="338"
                cy="336"
                rx="56"
                ry="17"
                fill="none"
                stroke="#2b4a41"
                strokeWidth="3"
              />
              <ellipse
                className="pulse"
                cx="338"
                cy="338"
                rx="56"
                ry="17"
                fill="none"
                stroke="#f0b13a"
                strokeWidth="2.5"
              />
              <g transform="translate(338 330)">
                <path
                  d="M0 0c-20-24-30-36-30-52a30 30 0 1 1 60 0c0 16-10 28-30 52z"
                  fill="#f0b13a"
                />
                <circle cy="-52" r="18" fill="#0b2f26" />
                <text
                  y="-46"
                  textAnchor="middle"
                  fill="#fff"
                  fontSize="18"
                  fontWeight="800"
                  fontFamily="Bricolage Grotesque,Segoe UI,sans-serif"
                >
                  3
                </text>
              </g>
            </svg>
            <div className="chip chip-a">
              <span className="bubble orange">
                <Icon name="road" />
              </span>
              <div>
                <strong>Jalan berlubang</strong>
                <small>3 laporan · Menunggu verifikasi</small>
              </div>
            </div>
            <div className="chip chip-b">
              <span className="bubble">
                <Icon name="shield" />
              </span>
              <div>
                <strong>Identitas diburamkan</strong>
                <small>Sebelum foto dikirim</small>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="stats">
        <StatsRow reports={reports} />
      </div>

      <div className="sectionhead">
        <div>
          <p className="eyebrow">Cakupan laporan</p>
          <h2>Apa saja yang bisa dilaporkan?</h2>
          <p>Kerusakan jalan dan fasilitas pendukung keselamatan lalu lintas.</p>
        </div>
      </div>
      <div className="scope-grid">
        {categoryGroups.map((group, i) => (
          <article key={group.title} className={`scope scope-${i}`}>
            <span className="scope-num">0{i + 1}</span>
            <h3>
              <Icon name={group.ico} />
              {group.title}
            </h3>
            <p>{group.desc}</p>
            <ul>
              {group.indices.map((idx) => (
                <li key={categories[idx]}>
                  <Icon name={catIcon(categories[idx])} />
                  {categories[idx]}
                </li>
              ))}
            </ul>
          </article>
        ))}
      </div>

      <div className="flow band">
        <div className="band-in">
          <div className="sectionhead">
            <div>
              <p className="eyebrow">Alur laporan</p>
              <h2>Dari foto sampai status publik</h2>
            </div>
          </div>
          <ol className="route">
            <li>
              <span className="stop">1</span>
              <h3>Foto dari perangkatmu</h3>
              <p>Ambil atau pilih foto kerusakan. Pemrosesan terjadi di browser.</p>
            </li>
            <li>
              <span className="stop">2</span>
              <h3>Buramkan identitas</h3>
              <p>
                Seret kotak di atas wajah atau pelat nomor; area itu diburamkan di perangkatmu
                sebelum lanjut.
              </p>
            </li>
            <li>
              <span className="stop">3</span>
              <h3>Kategori, bahaya, titik</h3>
              <p>Tanpa kolom teks bebas, jadi tidak ada ruang untuk menuduh.</p>
            </li>
            <li>
              <span className="stop">4</span>
              <h3>Pantau statusnya</h3>
              <p>Petugas memverifikasi, lalu status dan alasannya tampil di peta publik.</p>
            </li>
          </ol>
        </div>
      </div>

      <div className="sectionhead">
        <div>
          <p className="eyebrow">Peta publik</p>
          <h2>Kerusakan jalan dan fasilitas</h2>
          <p>Pantau lokasi dan status laporan warga pada peta contoh.</p>
        </div>
        <button type="button" className="btn secondary" onClick={() => onNavigate("map")}>
          Lihat semua
          <Icon name="arrow" />
        </button>
      </div>
      <MapBoard
        reports={reports}
        selectedId={selectedPublic}
        onSelect={onSelectPublic}
        loading={loading}
        error={error}
      />

      <div className="pledge-band band">
        <div className="band-in pledge-grid">
          <div>
            <p className="eyebrow">Tiga komitmen etika</p>
            <p className="pledge-quote">
              Melapor tanpa mengorbankan privasi siapa pun dan{" "}
              <em>tanpa menyalahkan siapa pun.</em>
            </p>
          </div>
          <ol className="pledge">
            <li>
              <b>01</b>
              <h3>Privasi sejak awal</h3>
              <p>Foto disanitasi di browser; identitas pelapor tidak diminta.</p>
            </li>
            <li>
              <b>02</b>
              <h3>Fokus pada kerusakan</h3>
              <p>Kategori terstruktur, bukan tuduhan terhadap orang atau pihak tertentu.</p>
            </li>
            <li>
              <b>03</b>
              <h3>Transparan</h3>
              <p>
                Status dan alasan penanganan dapat dilihat publik tanpa menampilkan foto pribadi.
              </p>
            </li>
          </ol>
        </div>
      </div>
    </section>
  );
}
