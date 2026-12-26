import type { CommunityRouteId } from "./comunidad.ts";
import type { SceneMood } from "./comunidad-misiones.ts";

/**
 * Lámina editorial principal para la portada de CÍDIKS Comunidad.
 */
export function HeroTallerIllustration() {
  return (
    <figure className="taller-hero-figure">
      <div className="taller-hero-frame">
        <picture>
          <source
            type="image/webp"
            srcSet="/aprende/plaza-taller-hero-sm.webp 560w, /aprende/plaza-taller-hero.webp 1040w"
            sizes="(max-width: 768px) calc(100vw - 40px), 540px"
          />
          <img
            src="/aprende/plaza-taller-hero.webp"
            alt="Ilustración de una mesa de lectura comunitaria bajo lámpara verde junto a un taller textil y de barro negro en una calle de Oaxaca con la sierra al fondo"
            width={1040}
            height={777}
            fetchPriority="high"
            decoding="async"
            className="taller-hero-img"
          />
        </picture>
      </div>
      <figcaption className="taller-hero-caption">
        <span>Lámina 01 · Plaza y taller abierto</span>
        <span>Observar, medir en libreta y conversar antes de construir.</span>
      </figcaption>
    </figure>
  );
}

const ROUTE_ART_MAP: Record<
  CommunityRouteId,
  { base: string; alt: string; badge: string }
> = {
  "empezar-a-vender": {
    base: "/aprende/ruta-ventas-taller",
    alt: "Mesa de taller textil con telas dobladas, balanza de latón, libreta de pedidos abierta y celular",
    badge: "Estación I · Ventas",
  },
  "organizar-mi-negocio": {
    base: "/aprende/ruta-organizar-cocina",
    alt: "Mostrador ordenado de cafetería y panadería local con pizarra de cinco pasos, reloj de pared y frascos",
    badge: "Estación II · Operación",
  },
  "mejorar-mi-presencia-digital": {
    base: "/aprende/ruta-presencia-barrio",
    alt: "Fachada de esquina de tienda de barrio con tejado de barro, macetas y visitante ubicándola desde su celular",
    badge: "Estación III · Presencia",
  },
};

export function RouteEditorialArt({ routeId }: { routeId: CommunityRouteId }) {
  const art = ROUTE_ART_MAP[routeId];
  return (
    <figure className="taller-route-figure">
      <picture>
        <source
          type="image/webp"
          srcSet={`${art.base}-sm.webp 420w, ${art.base}.webp 720w`}
          sizes="(max-width: 768px) calc(100vw - 48px), 360px"
        />
        <img
          src={`${art.base}.webp`}
          alt={art.alt}
          width={720}
          height={483}
          decoding="async"
          loading="lazy"
          className="taller-route-img"
        />
      </picture>
      <figcaption className="taller-route-art-tag">{art.badge}</figcaption>
    </figure>
  );
}

/**
 * Escenario arquitectónico vivo inspirado en calles comerciales de barrio (estilo Minami Lane).
 * Cambia visualmente según el local elegido y la consecuencia de la decisión tomada.
 */
export function CalleVivaSceneSvg({
  routeId,
  mood,
}: {
  routeId: CommunityRouteId;
  mood: SceneMood;
}) {
  const isClear = mood === "clear";
  const isOverload = mood === "overload";
  const isDiscount = mood === "discount";

  return (
    <svg
      viewBox="0 0 560 270"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`calle-scene-svg calle-scene-svg--${mood}`}
      role="img"
      aria-label={
        isClear
          ? "Escena del negocio local con información clara, pizarra ordenada y clientes conversando con certeza"
          : isOverload
            ? "Escena del negocio local saturado de dudas repetidas en la entrada"
            : isDiscount
              ? "Escena del negocio local con cartel confuso y dudas sin resolver"
              : "Escena inicial del negocio local antes de tomar una decisión"
      }
    >
      {/* Cielo cálido y silueta de la Sierra */}
      <rect
        width="560"
        height="270"
        rx="16"
        fill={isClear ? "#E6EFE6" : isOverload ? "#F4E5DC" : "#EFE8D8"}
      />
      <path
        d="M0 156C64 130 118 122 178 140C238 158 300 108 378 120C438 130 498 112 560 132V210H0V156Z"
        fill="#CBD9E6"
      />
      <path
        d="M0 172C82 154 156 164 236 150C318 136 410 152 560 144V210H0V172Z"
        fill="#B5C8D8"
      />

      {/* Sol / Estado luminoso */}
      <circle
        cx="486"
        cy="52"
        r="24"
        fill={isClear ? "#E8BA5A" : isOverload ? "#D98C72" : "#E5C687"}
        stroke="#131E24"
        strokeWidth="2"
      />

      {/* Jacaranda a la izquierda */}
      <rect x="46" y="138" width="14" height="68" rx="4" fill="#6E4730" stroke="#131E24" strokeWidth="2" />
      <circle cx="38" cy="118" r="24" fill="#9E8BC2" stroke="#131E24" strokeWidth="2" />
      <circle cx="68" cy="122" r="22" fill="#B2A1D2" stroke="#131E24" strokeWidth="2" />
      <circle cx="53" cy="96" r="26" fill="#8D79B4" stroke="#131E24" strokeWidth="2" />

      {/* Acera de cantera y calle */}
      <rect x="0" y="202" width="560" height="28" fill="#DED3BE" stroke="#131E24" strokeWidth="2" />
      <path d="M70 202L54 230M165 202L152 230M265 202L256 230M365 202L360 230M465 202L464 230" stroke="#A6987D" strokeWidth="1.5" />
      <rect x="0" y="230" width="560" height="40" fill="#B9AE9A" />
      <path d="M24 250H84M150 250H210M286 250H346M422 250H482" stroke="#F6F1E6" strokeWidth="3" strokeLinecap="round" />

      {/* Edificio / Local protagonista según la ruta */}
      {routeId === "empezar-a-vender" && (
        <g>
          {/* Taller Bruma Textil */}
          <rect x="118" y="76" width="234" height="126" rx="6" fill="#F8F2E4" stroke="#131E24" strokeWidth="2.4" />
          {/* Tejado de barro */}
          <path d="M106 80L132 50H338L364 80H106Z" fill="#C66B49" stroke="#131E24" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M148 50L134 80M192 50L184 80M236 50V80M280 50L288 80M322 50L336 80" stroke="#131E24" strokeWidth="1.8" />
          {/* Telares colgados */}
          <rect x="136" y="96" width="34" height="62" rx="3" fill="#B84A39" stroke="#131E24" strokeWidth="2" />
          <path d="M140 112H166M140 126H166M140 140H166" stroke="#F4E4BC" strokeWidth="3" />
          <rect x="180" y="96" width="34" height="62" rx="3" fill="#2A4D73" stroke="#131E24" strokeWidth="2" />
          <path d="M185 114L197 104L209 114L197 124Z" fill="#E8BA5A" />
          {/* Puerta y mostrador */}
          <rect x="232" y="102" width="56" height="100" rx="4" fill="#6E4730" stroke="#131E24" strokeWidth="2.2" />
          <rect x="240" y="110" width="40" height="44" rx="2" fill="#DCE8EE" stroke="#131E24" strokeWidth="1.8" />
          {/* Pizarra exterior de oferta */}
          <rect
            x="304"
            y="126"
            width="40"
            height="58"
            rx="4"
            fill={isClear ? "#1B4735" : isDiscount ? "#8F3424" : "#5D666D"}
            stroke="#131E24"
            strokeWidth="2.2"
          />
          {isClear ? (
            <g stroke="#F8F2E4" strokeWidth="2.4" strokeLinecap="round">
              <path d="M312 139H336" />
              <path d="M312 150H330" />
              <path d="M312 161H334" />
              <circle cx="333" cy="173" r="5" fill="#E8BA5A" stroke="none" />
            </g>
          ) : (
            <path d="M315 152H333" stroke="#D5DADF" strokeWidth="2.2" strokeLinecap="round" strokeDasharray="3 4" />
          )}
        </g>
      )}

      {routeId === "organizar-mi-negocio" && (
        <g>
          {/* Cocina y Café La Raíz */}
          <rect x="118" y="78" width="234" height="124" rx="6" fill="#F6EFE0" stroke="#131E24" strokeWidth="2.4" />
          {/* Toldo verde monte y crema */}
          <path d="M108 78H362L350 108H120L108 78Z" fill="#1F4E3B" stroke="#131E24" strokeWidth="2.4" strokeLinejoin="round" />
          <path d="M150 78L144 108M194 78L191 108M235 78V108M278 78L281 108M320 78L326 108" stroke="#F6EFE0" strokeWidth="6" />
          <path d="M108 78H362L350 108H120L108 78Z" stroke="#131E24" strokeWidth="2.4" strokeLinejoin="round" />
          {/* Ventana de barra y reloj */}
          <rect x="140" y="118" width="112" height="54" rx="4" fill="#FFFDF8" stroke="#131E24" strokeWidth="2.2" />
          <rect x="134" y="170" width="124" height="10" rx="3" fill="#B57B52" stroke="#131E24" strokeWidth="2" />
          {/* Tablero de 5 pasos */}
          <circle cx="298" cy="134" r="18" fill="#FFFDF8" stroke="#131E24" strokeWidth="2.2" />
          <path d="M298 123V134L306 139" stroke="#131E24" strokeWidth="2.2" strokeLinecap="round" />
          <rect
            x="278"
            y="160"
            width="56"
            height="30"
            rx="4"
            fill={isClear ? "#DCE9DF" : "#F3DFD6"}
            stroke="#131E24"
            strokeWidth="2"
          />
          <path
            d={isClear ? "M286 175L294 182L308 168" : "M286 175H324"}
            stroke="#131E24"
            strokeWidth="2.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </g>
      )}

      {routeId === "mejorar-mi-presencia-digital" && (
        <g>
          {/* Tienda Esquina Viva */}
          <rect x="118" y="76" width="234" height="126" rx="6" fill="#F7EBD9" stroke="#131E24" strokeWidth="2.4" />
          <path d="M106 80L136 48H334L364 80H106Z" fill="#B85D3B" stroke="#131E24" strokeWidth="2.4" strokeLinejoin="round" />
          {/* Ventana y puerta acogedora */}
          <rect x="142" y="108" width="76" height="56" rx="4" fill="#DCE7F3" stroke="#131E24" strokeWidth="2.2" />
          <path d="M180 108V164M142 136H218" stroke="#131E24" strokeWidth="1.8" />
          <rect x="242" y="104" width="56" height="98" rx="4" fill="#5C3A24" stroke="#131E24" strokeWidth="2.2" />
          {/* Rótulo de horario y pin */}
          <rect
            x="252"
            y="118"
            width="36"
            height="22"
            rx="3"
            fill={isClear ? "#DCE9DF" : "#F5D9D2"}
            stroke="#131E24"
            strokeWidth="1.8"
          />
          {/* Pin de ubicación sobre el local */}
          <path
            d="M326 98C316 98 308 106 308 116C308 129 326 146 326 146C326 146 344 129 344 116C344 106 336 98 326 98Z"
            fill={isClear ? "#1F4E3B" : "#9A4232"}
            stroke="#131E24"
            strokeWidth="2.2"
          />
          <circle cx="326" cy="115" r="6" fill="#FBF8F1" />
        </g>
      )}

      {/* Macetas de barro en la entrada */}
      <rect x="96" y="180" width="18" height="22" rx="3" fill="#B85D3B" stroke="#131E24" strokeWidth="2" />
      <path d="M95 180C95 168 105 162 105 162C105 162 115 168 115 180" fill="#3B6E4C" stroke="#131E24" strokeWidth="2" />

      {/* Vecinos / Clientes en la acera reaccionando */}
      <g>
        {/* Cliente principal */}
        <circle cx="416" cy="158" r="13" fill="#D59B78" stroke="#131E24" strokeWidth="2.2" />
        <path d="M398 202C398 182 406 173 416 173C426 173 434 182 434 202H398Z" fill="#2A4D73" stroke="#131E24" strokeWidth="2.2" />

        {/* Globo visual sobre el cliente según el estado */}
        {isClear && (
          <g>
            <rect x="432" y="114" width="96" height="34" rx="10" fill="#1B4735" stroke="#131E24" strokeWidth="2" />
            <circle cx="450" cy="131" r="8" fill="#E8BA5A" />
            <path d="M446 131L449 134L455 128" stroke="#131E24" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M466 127H514M466 136H502" stroke="#FBF8F1" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        )}

        {isOverload && (
          <g>
            {/* Fila extra de personas con dudas */}
            <circle cx="462" cy="162" r="12" fill="#C98A67" stroke="#131E24" strokeWidth="2" />
            <path d="M446 202C446 184 453 176 462 176C471 176 478 184 478 202H446Z" fill="#8F3424" stroke="#131E24" strokeWidth="2" />
            <circle cx="504" cy="165" r="11" fill="#E0AC8B" stroke="#131E24" strokeWidth="2" />
            <path d="M490 202C490 186 496 178 504 178C512 178 518 186 518 202H490Z" fill="#694812" stroke="#131E24" strokeWidth="2" />
            <rect x="394" y="106" width="44" height="30" rx="8" fill="#FBE4DC" stroke="#131E24" strokeWidth="2" />
            <path d="M412 115C412 112 419 112 419 116C419 119 415 119 415 123M415 128V129" stroke="#8F3424" strokeWidth="2.5" strokeLinecap="round" />
            <rect x="452" y="112" width="44" height="30" rx="8" fill="#FBE4DC" stroke="#131E24" strokeWidth="2" />
            <path d="M470 121C470 118 477 118 477 122C477 125 473 125 473 129M473 134V135" stroke="#8F3424" strokeWidth="2.5" strokeLinecap="round" />
          </g>
        )}

        {(mood === "initial" || isDiscount) && (
          <g>
            <rect x="432" y="114" width="84" height="32" rx="10" fill="#FBF8F1" stroke="#131E24" strokeWidth="2" />
            <path d="M448 126H498M448 135H482" stroke="#5D666D" strokeWidth="2.4" strokeLinecap="round" />
          </g>
        )}
      </g>
    </svg>
  );
}

export function TallerStoneBand() {
  return (
    <svg className="taller-stone-band" width="100%" height="52" aria-hidden="true">
      <defs>
        <pattern id="taller-zapotec-stone" width="240" height="52" patternUnits="userSpaceOnUse">
          <g fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinejoin="round">
            <path d="M2 2H52L48 22H4Z M56 2H118L114 18H52Z M122 2H170L174 24H118Z M174 2H238V20H178Z" />
            <path d="M4 26H40L44 50H2Z M48 26H96L92 50H46Z M100 22H170L166 36H98Z M98 40H160L162 50H96Z M174 28H210L206 50H168Z M214 24H238V50H210Z" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill="url(#taller-zapotec-stone)" />
    </svg>
  );
}
