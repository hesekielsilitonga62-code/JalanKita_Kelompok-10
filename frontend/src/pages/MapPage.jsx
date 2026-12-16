import { Icon } from "../components/Icon.jsx";
import { StatsRow } from "../components/StatsRow.jsx";
import { MapBoard } from "../components/MapBoard.jsx";

export function MapPage({ reports, selectedPublic, onSelectPublic, loading, error }) {
  return (
    <section id="map" className="view active">
      <div className="pagehead">
        <p className="eyebrow">Pantau kondisi jalan</p>
        <h1>Peta laporan publik</h1>
        <p>Pilih kategori atau status, lalu klik titik untuk membaca detail laporan.</p>
      </div>
      <div className="stats">
        <StatsRow reports={reports} />
      </div>
      <MapBoard
        reports={reports}
        selectedId={selectedPublic}
        onSelect={onSelectPublic}
        loading={loading}
        error={error}
      />
      <div className="notice">
        <Icon name="eye" />
        <p>
          Lokasi publik dibulatkan ke kelipatan 20 unit dan foto tidak ditampilkan kepada publik. Peta
          merupakan ilustrasi, bukan peta navigasi.
        </p>
      </div>
    </section>
  );
}
