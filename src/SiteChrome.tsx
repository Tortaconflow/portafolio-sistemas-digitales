import { PortfolioBrand } from "./PortfolioBrand.tsx";
import { content as c } from "./content.ts";

export function SiteHeader({ currentPath, portfolio = false }: { currentPath?: string; portfolio?: boolean } = {}) {
  return (
    <>
      <a className="skip-link" href="#main">
        Ir al contenido
      </a>
      <header className="editorial-header">
        <div className="container">
          <a
            className="brand"
            href="/#inicio"
            aria-label="Cídiks · Reily Castro · Inicio"
          >
            {portfolio ? <PortfolioBrand /> : <>
            <img src={c.brand.symbol} width="40" height="40" alt="" />
            <span>
              <img
                className="cidiks-wordmark"
                src={c.brand.wordmark}
                width="96"
                height="40"
                alt="Cídiks"
              />
              <small>Reily Castro</small>
            </span>
            </>}
          </a>
          <nav aria-label="Principal">
            <a
              href="/comunidad/"
              aria-current={currentPath === "/comunidad/" ? "page" : undefined}
            >
              Comunidad
            </a>
            <a
              href="/conocimiento/"
              aria-current={currentPath === "/conocimiento/" ? "page" : undefined}
            >
              Conocimiento
            </a>
            <a
              href="/asesor-ia/"
              aria-current={currentPath === "/asesor-ia/" ? "page" : undefined}
            >
              Diagnóstico
            </a>
            <a href="/#casos">Proyectos</a>
            <a href="/#contacto" className="editorial-nav-cta">
              Quiero un diagnóstico <span aria-hidden="true">↗</span>
            </a>
          </nav>
        </div>
      </header>
    </>
  );
}

export function SiteFooter() {
  return (
    <footer className="editorial-footer container">
      <nav className="aero-footer-journeys" aria-label="Explorar el ecosistema CÍDIKS">
        <a href="/#servicios">Soluciones digitales</a>
        <a href="/comunidad/">Aprender jugando</a>
        <a href="/conocimiento/">Guías abiertas</a>
        <a href="/asesor-ia/">Preparar un diagnóstico</a>
      </nav>
      <a href="/#inicio">Cídiks · Reily Castro</a>
      <p>Comprender la raíz. Construir con sentido. · Oaxaca, México</p>
      <a href="/#contacto">Cuéntame qué quieres resolver ↗</a>
      <a href="/origins/">CÍDIKS Origins V45</a>
      <a href="/privacidad/">Aviso de privacidad</a>
    </footer>
  );
}
