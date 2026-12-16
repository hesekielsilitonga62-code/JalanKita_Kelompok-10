import { Icon } from "../components/Icon.jsx";

export function PrivacyPage({ onOpenDeleteModal }) {
  return (
    <section id="privacy" className="view active">
      <div className="pagehead">
        <p className="eyebrow">Etika profesi · Kelompok 10</p>
        <h1>Privasi, keamanan, dan tanggung jawab</h1>
        <p>
          JalanKita dirancang untuk mendorong laporan yang bermanfaat tanpa merugikan orang lain.
        </p>
      </div>

      <div className="privacy-grid">
        <article className="card">
          <span className="bubble">
            <Icon name="shield" />
          </span>
          <h2>Minimisasi data</h2>
          <p>
            Tidak ada akun dan tidak ada tabel pelapor. Sistem tidak menyimpan nama, email, nomor
            HP, alamat IP, ID perangkat, maupun teks bebas. Lokasi dibulatkan untuk tampilan publik.
          </p>
        </article>
        <article className="card">
          <span className="bubble">
            <Icon name="camera" />
          </span>
          <h2>Privasi sejak desain, gagal dengan aman</h2>
          <p>
            Wajah dan pelat nomor diburamkan di browser, lalu gambar dibuat ulang sebagai JPEG tanpa
            EXIF. Jika pemrosesan gagal, foto tidak dikirim ke server.
          </p>
        </article>
        <article className="card">
          <span className="bubble orange">
            <Icon name="list" />
          </span>
          <h2>Laporan tentang benda, bukan orang</h2>
          <p>
            Hanya kategori, lokasi, dan tingkat bahaya. Tidak ada kolom narasi, jadi tidak ada
            ruang untuk menuduh oknum, kontraktor, atau pejabat. Laporan serupa digabung menjadi satu
            titik "N warga melaporkan". Pembatasan laju mencegah spam.
          </p>
        </article>
        <article className="card">
          <span className="bubble blue">
            <Icon name="eye" />
          </span>
          <h2>Transparansi &amp; akuntabilitas</h2>
          <p>
            Status dan alasan berkode A1 hingga A6 dapat dibaca publik. Setiap perubahan status
            tercatat di log audit PostgreSQL beserta alasannya, dashboard petugas memakai login dua
            langkah, dan foto dihapus otomatis setelah masa retensi 30 hari.
          </p>
        </article>
        <article className="card">
          <span className="bubble">
            <Icon name="lock" />
          </span>
          <h2>Dasar etika dan hukum</h2>
          <p>
            Rancangan mengacu pada Kode Etik ACM (2018), IEEE Code of Ethics, serta UU Pelindungan
            Data Pribadi (UU No. 27 Tahun 2022).
          </p>
        </article>
        <article className="card">
          <span className="bubble orange">
            <Icon name="alert" />
          </span>
          <h2>Jujur soal keterbatasan</h2>
          <p>
            Verifikasi petugas tetap diperlukan karena foto dan lokasi bisa keliru atau
            dimanipulasi. Deteksi wajah otomatis berbasis MediaPipe WASM merupakan pengembangan
            lanjutan dari masking manual saat ini.
          </p>
        </article>
      </div>

      <div className="notice warn">
        <Icon name="alert" />
        <p>
          <strong>Batas prototipe:</strong> aplikasi ini terhubung ke backend Express dan PostgreSQL
          lokal untuk penyimpanan laporan, kunci penghapusan SHA-256, dan log audit, tetapi belum
          terhubung ke GPS nyata maupun instansi pemerintah.
        </p>
      </div>

      <div className="sectionhead">
        <div>
          <h2>Hapus kontribusi laporan</h2>
          <p>
            Gunakan kunci penghapusan yang diberikan setelah melapor untuk menghapus kontribusi Anda.
          </p>
        </div>
        <button type="button" className="btn secondary" onClick={onOpenDeleteModal}>
          <Icon name="trash" />
          Hapus laporan
        </button>
      </div>
    </section>
  );
}
