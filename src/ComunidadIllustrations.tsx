import type { CommunityRouteId } from "./comunidad.ts";

/**
 * Ilustración editorial protagonista para la portada de CÍDIKS Aprende.
 */
export function HeroEditorialIllustration() {
  return (
    <figure className="aprende-hero-figure">
      <img
        src="/aprende/hero-editorial.jpg"
        alt="Emprendedora universitaria revisando pedidos reales y planeando su negocio en un estudio luminoso"
        width={1200}
        height={900}
        className="aprende-hero-img"
      />
    </figure>
  );
}

/**
 * Ilustraciones editoriales temáticas para cada ruta de aprendizaje.
 */
export function RouteIllustration({ routeId }: { routeId: CommunityRouteId }) {
  if (routeId === "empezar-a-vender") {
    return (
      <svg viewBox="0 0 120 88" fill="none" xmlns="http://www.w3.org/2000/svg" className="aprende-route-svg" aria-hidden="true">
        <rect width="120" height="88" rx="14" fill="#D8EBAE" />
        {/* Bolsa de pedido y etiqueta de precio */}
        <path d="M26 32H64L60 70H30L26 32Z" fill="#F7F4EB" stroke="#133B2D" strokeWidth="2.2" strokeLinejoin="round" />
        <path d="M36 32V25C36 20.6 39.6 17 44 17H46C50.4 17 54 20.6 54 25V32" stroke="#133B2D" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="84" cy="48" r="19" fill="#DDA687" stroke="#133B2D" strokeWidth="2.2" />
        <path d="M77 48L82 53L92 43" stroke="#133B2D" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  if (routeId === "organizar-mi-negocio") {
    return (
      <svg viewBox="0 0 120 88" fill="none" xmlns="http://www.w3.org/2000/svg" className="aprende-route-svg" aria-hidden="true">
        <rect width="120" height="88" rx="14" fill="#F3E6BD" />
        {/* Reloj y flujo ordenado */}
        <circle cx="38" cy="44" r="20" fill="#F7F4EB" stroke="#133B2D" strokeWidth="2.2" />
        <path d="M38 33V44L46 49" stroke="#133B2D" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
        <rect x="66" y="24" width="36" height="16" rx="6" fill="#DCE7D8" stroke="#133B2D" strokeWidth="2" />
        <rect x="66" y="48" width="36" height="16" rx="6" fill="#133B2D" />
        <path d="M74 56H94" stroke="#F7F4EB" strokeWidth="2.2" strokeLinecap="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 120 88" fill="none" xmlns="http://www.w3.org/2000/svg" className="aprende-route-svg" aria-hidden="true">
      <rect width="120" height="88" rx="14" fill="#E7E0F3" />
      {/* Escaparate local y pin de ubicación */}
      <rect x="22" y="28" width="54" height="42" rx="8" fill="#F7F4EB" stroke="#133B2D" strokeWidth="2.2" />
      <path d="M22 38H76" stroke="#133B2D" strokeWidth="2" />
      <circle cx="84" cy="40" r="14" fill="#DDA687" stroke="#133B2D" strokeWidth="2.2" />
      <circle cx="84" cy="40" r="4.5" fill="#133B2D" />
    </svg>
  );
}
