import type { CommunityRouteId } from "./comunidad.ts";

/**
 * Ilustración editorial protagonista para la portada de CÍDIKS Aprende.
 * Representa curiosidad, claridad y construcción de un negocio real.
 */
export function HeroEditorialIllustration() {
  return (
    <svg
      viewBox="0 0 480 380"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="aprende-hero-svg"
      role="img"
      aria-label="Ilustración editorial de una emprendedora analizando su negocio con claridad y herramientas digitales"
    >
      {/* Fondo orgánico suave */}
      <path
        d="M64 76C112 24 224 14 316 42C408 70 456 154 438 242C420 330 332 366 228 358C124 350 28 298 22 210C16 142 32 108 64 76Z"
        fill="#DCE7D8"
      />
      <circle cx="386" cy="84" r="36" fill="#F3E6BD" />
      <circle cx="88" cy="296" r="24" fill="#DDA687" fillOpacity="0.65" />

      {/* Cuaderno / tablero principal */}
      <rect x="92" y="72" width="276" height="218" rx="18" fill="#F7F4EB" stroke="#133B2D" strokeWidth="2.5" />
      <rect x="92" y="72" width="276" height="38" rx="18" fill="#133B2D" />
      <rect x="92" y="96" width="276" height="14" fill="#133B2D" />
      <circle cx="116" cy="91" r="5" fill="#DDA687" />
      <circle cx="134" cy="91" r="5" fill="#F3E6BD" />
      <circle cx="152" cy="91" r="5" fill="#D8EBAE" />

      {/* Tarjeta interna: métrica real */}
      <rect x="114" y="130" width="132" height="76" rx="12" fill="#D8EBAE" stroke="#133B2D" strokeWidth="1.75" />
      <text x="128" y="156" fill="#133B2D" fontSize="11" fontWeight="700" fontFamily="monospace">
        PEDIDOS REALES
      </text>
      <text x="128" y="186" fill="#133B2D" fontSize="26" fontWeight="800" fontFamily="sans-serif">
        +12
      </text>
      <path d="M188 184L202 170L214 176L230 156" stroke="#133B2D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />

      {/* Tarjeta interna: ruta */}
      <rect x="258" y="130" width="90" height="76" rx="12" fill="#E7E0F3" stroke="#133B2D" strokeWidth="1.75" />
      <circle cx="303" cy="158" r="14" fill="#133B2D" />
      <path d="M297 158L301 162L310 153" stroke="#F7F4EB" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
      <rect x="274" y="182" width="58" height="8" rx="4" fill="#133B2D" fillOpacity="0.25" />

      {/* Barra inferior de progreso */}
      <rect x="114" y="222" width="234" height="46" rx="12" fill="#FFFFFF" stroke="#133B2D" strokeWidth="1.75" />
      <rect x="128" y="236" width="120" height="8" rx="4" fill="#133B2D" />
      <rect x="128" y="250" width="198" height="6" rx="3" fill="#DCE7D8" />
      <rect x="128" y="250" width="132" height="6" rx="3" fill="#DDA687" />

      {/* Tarjeta flotante de aprendizaje */}
      <rect x="304" y="228" width="144" height="92" rx="14" fill="#F3E6BD" stroke="#133B2D" strokeWidth="2.5" />
      <text x="320" y="254" fill="#133B2D" fontSize="11" fontWeight="700" fontFamily="monospace">
        MISIÓN ACTIVA
      </text>
      <text x="320" y="276" fill="#17251E" fontSize="14" fontWeight="700" fontFamily="sans-serif">
        86 me gusta,
      </text>
      <text x="320" y="294" fill="#133B2D" fontSize="14" fontWeight="800" fontFamily="sans-serif">
        0 pedidos
      </text>
    </svg>
  );
}

/**
 * Ilustración editorial para cada ruta de aprendizaje.
 */
export function RouteIllustration({ routeId }: { routeId: CommunityRouteId }) {
  if (routeId === "empezar-a-vender") {
    return (
      <svg viewBox="0 0 120 88" fill="none" xmlns="http://www.w3.org/2000/svg" className="aprende-route-svg" aria-hidden="true">
        <rect width="120" height="88" rx="14" fill="#D8EBAE" />
        <rect x="18" y="18" width="54" height="52" rx="10" fill="#F7F4EB" stroke="#133B2D" strokeWidth="2" />
        <path d="M30 36H60M30 46H52" stroke="#133B2D" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="84" cy="48" r="20" fill="#DDA687" stroke="#133B2D" strokeWidth="2" />
        <path d="M77 48L82 53L92 43" stroke="#133B2D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (routeId === "organizar-mi-negocio") {
    return (
      <svg viewBox="0 0 120 88" fill="none" xmlns="http://www.w3.org/2000/svg" className="aprende-route-svg" aria-hidden="true">
        <rect width="120" height="88" rx="14" fill="#F3E6BD" />
        <rect x="16" y="18" width="38" height="22" rx="6" fill="#F7F4EB" stroke="#133B2D" strokeWidth="2" />
        <rect x="66" y="18" width="38" height="22" rx="6" fill="#DCE7D8" stroke="#133B2D" strokeWidth="2" />
        <rect x="40" y="50" width="42" height="22" rx="6" fill="#133B2D" />
        <path d="M35 40V46H61V50M85 40V46H61" stroke="#133B2D" strokeWidth="2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 88" fill="none" xmlns="http://www.w3.org/2000/svg" className="aprende-route-svg" aria-hidden="true">
      <rect width="120" height="88" rx="14" fill="#E7E0F3" />
      <circle cx="56" cy="44" r="24" fill="#F7F4EB" stroke="#133B2D" strokeWidth="2" />
      <path d="M56 26C56 26 68 37 68 45C68 51.6 62.6 57 56 57C49.4 57 44 51.6 44 45C44 37 56 26 56 26Z" fill="#DDA687" stroke="#133B2D" strokeWidth="1.8" />
      <circle cx="56" cy="44" r="4.5" fill="#133B2D" />
      <rect x="78" y="54" width="26" height="16" rx="8" fill="#133B2D" />
    </svg>
  );
}
