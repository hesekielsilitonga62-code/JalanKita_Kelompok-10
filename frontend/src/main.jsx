import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "./App.jsx";

import "./styles/base.css";
import "./styles/layout.css";
import "./styles/home.css";
import "./styles/cards-map.css";
import "./styles/report.css";
import "./styles/admin.css";
import "./styles/privacy.css";
import "./styles/overlays.css";
import "./styles/responsive.css";

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <App />
  </StrictMode>,
);

if ("serviceWorker" in navigator && window.location.protocol.startsWith("http")) {
  navigator.serviceWorker.register("/sw.js").catch(() => {});
}
