import { useEffect, useRef, useState } from "react";
import { SvgSprite } from "./components/Icon.jsx";
import { Header } from "./components/Header.jsx";
import { Footer } from "./components/Footer.jsx";
import { DeleteModal } from "./components/DeleteModal.jsx";
import { Toast } from "./components/Toast.jsx";
import { HomePage } from "./pages/HomePage.jsx";
import { MapPage } from "./pages/MapPage.jsx";
import { ReportPage } from "./pages/ReportPage.jsx";
import { AdminPage } from "./pages/AdminPage.jsx";
import { PrivacyPage } from "./pages/PrivacyPage.jsx";
import { apiFetch } from "./api/client.js";
import { defaultCfg } from "./constants/config.js";

const HASH_TO_VIEW = {
  beranda: "home",
  peta: "map",
  lapor: "report",
  privasi: "privacy",
  petugas: "admin",
};

const VIEW_TO_HASH = {
  home: "beranda",
  map: "peta",
  report: "lapor",
  privacy: "privasi",
  admin: "petugas",
};

export function App() {
  const initialHash = window.location.hash.slice(1);
  const [activeView, setActiveView] = useState(HASH_TO_VIEW[initialHash] || "home");
  const [reports, setReports] = useState([]);
  const [cfg, setCfg] = useState(defaultCfg);
  const [selectedPublic, setSelectedPublic] = useState("JK-101");
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const toastTimerRef = useRef(null);

  function showToast(msg) {
    setToastMsg(msg);
    clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(""), 3000);
  }

  async function refreshPublicReports() {
    try {
      setLoadError("");
      const data = await apiFetch("/reports");
      setReports(data.reports || []);
      if (data.cfg) setCfg(data.cfg);
    } catch {
      setLoadError("Backend belum terhubung. Jalankan server di folder backend terlebih dahulu.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshPublicReports();
  }, []);

  function navigate(view) {
    setActiveView(view);
    const hash = VIEW_TO_HASH[view] || "beranda";
    window.history.replaceState(null, "", `#${hash}`);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <>
      <SvgSprite />
      <Header activeView={activeView} onNavigate={navigate} />

      <main className="wrap">
        {activeView === "home" && (
          <HomePage
            reports={reports}
            selectedPublic={selectedPublic}
            onSelectPublic={setSelectedPublic}
            onNavigate={navigate}
            loading={loading}
            error={loadError}
          />
        )}
        {activeView === "map" && (
          <MapPage
            reports={reports}
            selectedPublic={selectedPublic}
            onSelectPublic={setSelectedPublic}
            loading={loading}
            error={loadError}
          />
        )}
        {activeView === "report" && (
          <ReportPage
            cfg={cfg}
            publicReports={reports}
            onSubmitted={async (newId) => {
              setSelectedPublic(newId);
              await refreshPublicReports();
            }}
            onNavigate={navigate}
            onToast={showToast}
            onOpenDeleteModal={() => setDeleteOpen(true)}
          />
        )}
        {activeView === "admin" && (
          <AdminPage
            cfg={cfg}
            publicReports={reports}
            onPublicRefresh={refreshPublicReports}
            onToast={showToast}
            onOpenDeleteModal={() => setDeleteOpen(true)}
          />
        )}
        {activeView === "privacy" && (
          <PrivacyPage onOpenDeleteModal={() => setDeleteOpen(true)} />
        )}
      </main>

      <Footer />

      <DeleteModal
        open={deleteOpen}
        onClose={() => setDeleteOpen(false)}
        onDeleted={refreshPublicReports}
        onToast={showToast}
      />
      <Toast message={toastMsg} />
    </>
  );
}
