import { Icon } from "./Icon.jsx";

export function Header({ activeView, onNavigate }) {
  const navItems = [
    { id: "home", label: "Beranda", icon: "road" },
    { id: "map", label: "Peta laporan", mobileLabel: "Peta", icon: "map" },
    { id: "privacy", label: "Privasi & etika", mobileLabel: "Privasi", icon: "shield" },
    { id: "admin", label: "Petugas", icon: "list" },
  ];

  return (
    <>
      <aside className="demo" aria-label="Pemberitahuan prototipe">
        <div className="wrap">
          <Icon name="alert" style={{ width: 15, height: 15 }} />
          <span>
            PROTOTIPE AKADEMIK · PostgreSQL + Express · Data dan peta contoh · Tidak terhubung ke layanan pemerintah
          </span>
        </div>
      </aside>

      <header className="top">
        <div className="wrap nav">
          <a
            className="brand"
            href="#beranda"
            onClick={(e) => {
              e.preventDefault();
              onNavigate("home");
            }}
          >
            <span className="logo">
              <Icon name="road" />
            </span>
            JalanKita
            <span className="dotmark">.</span>
          </a>

          <nav className="links" aria-label="Navigasi utama">
            {navItems.map((item) => (
              <button
                key={item.id}
                type="button"
                className={`navlink ${activeView === item.id ? "active" : ""}`}
                onClick={() => onNavigate(item.id)}
              >
                {item.label}
              </button>
            ))}
          </nav>

          <button type="button" className="btn primary" onClick={() => onNavigate("report")}>
            <Icon name="plus" />
            Lapor kerusakan
          </button>
        </div>
      </header>

      <nav className="tabbar" aria-label="Navigasi utama ponsel">
        <button
          type="button"
          className={`navlink ${activeView === "home" ? "active" : ""}`}
          onClick={() => onNavigate("home")}
        >
          <Icon name="road" />
          Beranda
        </button>
        <button
          type="button"
          className={`navlink ${activeView === "map" ? "active" : ""}`}
          onClick={() => onNavigate("map")}
        >
          <Icon name="map" />
          Peta
        </button>
        <button
          type="button"
          className="fab"
          aria-label="Buat laporan kerusakan"
          onClick={() => onNavigate("report")}
        >
          <Icon name="camera" />
        </button>
        <button
          type="button"
          className={`navlink ${activeView === "privacy" ? "active" : ""}`}
          onClick={() => onNavigate("privacy")}
        >
          <Icon name="shield" />
          Privasi
        </button>
        <button
          type="button"
          className={`navlink ${activeView === "admin" ? "active" : ""}`}
          onClick={() => onNavigate("admin")}
        >
          <Icon name="list" />
          Petugas
        </button>
      </nav>
    </>
  );
}
