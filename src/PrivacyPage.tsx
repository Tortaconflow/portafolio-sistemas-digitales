import { SiteFooter, SiteHeader } from "./KnowledgePage.tsx";
import { content as c } from "./content.ts";

export const PRIVACY_PAGE = {
  path: "/privacidad/",
  title: "Aviso de privacidad | CÍDIKS",
  description:
    "Qué datos usa el sitio de CÍDIKS, para qué, qué servicios participan y cómo pedir que se consulten, corrijan o eliminen.",
  updated: "2026-12-25",
  updatedLabel: "25 de diciembre de 2026",
};

/** Describe solo lo que el código hace hoy. Actualizar si cambian la analítica, el chat o el formulario. */
export function PrivacyPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="container editorial-main">
        <article className="editorial-article">
          <header className="editorial-article-head">
            <h1>Aviso de privacidad</h1>
            <p className="editorial-deck">Qué datos usa este sitio, para qué y qué puedes pedir.</p>
          </header>
          <h2>Quién es responsable</h2>
          <p>
            {c.owner.name} (CÍDIKS), {c.owner.location}. Para cualquier tema de datos personales escribe
            a <a href={`mailto:${c.links.email}`}>{c.links.email}</a>.
          </p>
          <h2>Cuando me contactas</h2>
          <p>
            El formulario prepara un mensaje en tu navegador; no lo guarda ni lo envía a un servidor de
            CÍDIKS. Tú decides si lo mandas por WhatsApp, correo o Messenger. Si lo envías, uso tu nombre,
            tus datos de contacto y lo que me cuentes para responderte, preparar una propuesta y dar
            seguimiento al proyecto. Cada servicio aplica también su propio aviso.
          </p>
          <h2>Chat con IA</h2>
          <p>
            Cuando usas el chat, tu mensaje y hasta seis mensajes anteriores pueden procesarse con una IA
            de Cloudflare. El sistema intenta ocultar teléfonos y correos antes de enviarlos al modelo,
            pero no compartas datos bancarios, contraseñas ni información delicada. Los registros técnicos
            del chat guardan categorías y contadores, no el texto de la conversación. Cloudflare también
            verifica que no seas un robot; para limitar abusos se usa un identificador cifrado derivado de
            tu dirección IP.
          </p>
          <h2>Medición de visitas</h2>
          <p>
            La página de inicio y las guías usan Google Analytics, que puede usar cookies y recibir datos
            técnicos de tu visita, como el dispositivo y las páginas vistas. Los eventos propios del sitio
            no incluyen tu nombre ni tus mensajes. Puedes bloquear las cookies en tu navegador y el sitio
            seguirá funcionando.
          </p>
          <h2>Comunidad</h2>
          <p>
            Tus notas y avances de Comunidad se guardan solo en tu navegador. Puedes borrarlos eliminando
            los datos de este sitio.
          </p>
          <h2>Tus derechos</h2>
          <p>
            Puedes pedir acceder a tus datos, corregirlos, cancelarlos u oponerte a su uso, o retirar tu
            consentimiento. Escribe al correo de arriba con tu nombre, el medio por el que me contactaste y
            lo que necesitas.
          </p>
          <p>Última actualización: <time dateTime={PRIVACY_PAGE.updated}>{PRIVACY_PAGE.updatedLabel}</time>.</p>
        </article>
      </main>
      <SiteFooter />
    </>
  );
}

export function NotFoundPage() {
  return (
    <>
      <SiteHeader />
      <main id="main" className="container editorial-main">
        <h1>No encontramos esta página</h1>
        <p className="editorial-deck">Puede que el enlace haya cambiado o tenga un error. Prueba por aquí:</p>
        <nav className="aero-footer-journeys" aria-label="Páginas principales">
          <a href="/">Ir al inicio</a>
          <a href="/#casos">Ver proyectos</a>
          <a href="/conocimiento/">Leer las guías</a>
          <a href="/#contacto">Escribirme</a>
        </nav>
      </main>
      <SiteFooter />
    </>
  );
}
