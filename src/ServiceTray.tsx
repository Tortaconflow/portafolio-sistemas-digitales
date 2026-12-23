import { track } from "./analytics";
import { buildWhatsAppUrl } from "./contact-utils";
import { content as c } from "./content";

/** Reúne las necesidades elegidas en un solo mensaje. Nada se guarda ni se envía solo. */
export function ServiceTray({ slugs, onClear, onForm }: {
  slugs: string[];
  onClear: () => void;
  onForm: (titles: string) => void;
}) {
  const chosen = c.services.items.filter((s) => slugs.includes(s.slug));
  const count = chosen.length;
  const message = [
    "Hola, Reily. Quiero conversar sobre esto:",
    ...chosen.map((s) => `• ${s.title}`),
    "",
    "Mi negocio es: ",
  ].join("\n");
  return (
    <>
      <p className="visually-hidden" role="status">
        {count ? `${count} ${count === 1 ? "necesidad" : "necesidades"} en tu consulta` : ""}
      </p>
      {count > 0 && (
        <aside className="service-tray" aria-label="Mi consulta">
          <p>
            <strong key={count}>{count}</strong>
            <span>{count === 1 ? chosen[0].title : "necesidades en tu consulta"}</span>
          </p>
          <div>
            <button type="button" onClick={onClear}>Vaciar</button>
            <a href="#contacto" onClick={() => onForm(chosen.map((s) => s.title).join(" · "))}>Formulario</a>
            <a
              className="service-tray-send"
              href={buildWhatsAppUrl(message, c.links.whatsapp)}
              target="_blank"
              rel="noopener"
              onClick={() => track("contact_click", { channel: "whatsapp", origin: "direct" })}
            >
              WhatsApp <span aria-hidden="true">↗</span>
            </a>
          </div>
        </aside>
      )}
    </>
  );
}
