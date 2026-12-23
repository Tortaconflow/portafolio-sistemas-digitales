import "./comunidad.css";
import "./aprende-integrado.css";
import "./aprende-ia.css";
import "./aprende-aero.css";
import "./aprende-zero-journey.css";
import "./comunidad-mejoras.css";
import "./juegos/juegos.css";
import "./juegos/barrio.css";
import { createElement } from "react";
import { hydrateRoot } from "react-dom/client";
import { ComunidadPage } from "./ComunidadPage.tsx";

const rootEl = document.getElementById("comunidad-root");
if (rootEl) {
  hydrateRoot(rootEl, createElement(ComunidadPage));
}
