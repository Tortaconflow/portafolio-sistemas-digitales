import "./comunidad.css";
import { createElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { ComunidadPage } from "./ComunidadPage.tsx";

const rootEl = document.getElementById("comunidad-root");
if (rootEl) {
  hydrateRoot(rootEl, createElement(ComunidadPage));
}
