import { createContext, useContext, useId, type CSSProperties } from "react";
import { PIEZAS } from "./barrio-piezas.ts";
import type { Place } from "./barrio.ts";

/** Mundo propio dibujado en isométrico: x avanza a la derecha, y hacia el frente, z hacia arriba. */
export const VIEW = { w: 820, h: 560 };
const at = (x: number, y: number, z = 0): [number, number] => [390 + (x - y) * 30, 96 + (x + y) * 15 - z];
const pts = (...list: [number, number, number][]) => list.map(([x, y, z]) => at(x, y, z).map((n) => n.toFixed(1)).join(",")).join(" ");
const INK = "#22343f";

/** Sombra suave: aclara u oscurece un color sin salir de su tono. */
function shade(hex: string, amount: number) {
  const n = parseInt(hex.slice(1), 16);
  const mix = (c: number) => Math.round(amount > 0 ? c + (255 - c) * amount : c * (1 + amount));
  return `rgb(${mix(n >> 16)},${mix((n >> 8) & 255)},${mix(n & 255)})`;
}
const Flat = ({ x, y, w, d, z = 0, fill, line = true }: { x: number; y: number; w: number; d: number; z?: number; fill: string; line?: boolean }) =>
  <polygon points={pts([x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z])} fill={fill} stroke={line ? INK : "none"} />;
function Tree({ x, y, size = 1, color = "#4f9a5b" }: { x: number; y: number; size?: number; color?: string }) {
  const [px, py] = at(x, y);
  return <g transform={`translate(${px} ${py}) scale(${size})`}><ellipse cx="4" cy="1" rx="26" ry="10" fill="#22343f" opacity=".16" stroke="none" /><path d="M-5 0-3-34h7l3 34Z" fill="#9b6b48" /><g className="barrio-copa"><path d="M-30-46c-10-13 0-28 14-26 2-16 26-20 34-6 16-3 24 14 14 26 4 14-12 22-22 14-8 12-28 10-30-1-8 3-14-1-10-7Z" fill={color} /><path d="M-18-52c4-6 9-8 15-7M6-66c6-2 11 0 14 4M4-40c5 3 10 2 14-1" fill="none" stroke={shade(color, 0.4)} /></g></g>;
}
function Palm({ x, y }: { x: number; y: number }) {
  const [px, py] = at(x, y);
  return <g transform={`translate(${px} ${py})`}><ellipse cx="4" cy="1" rx="20" ry="8" fill="#22343f" opacity=".16" stroke="none" /><path d="M-4 0c2-34 4-56 14-84l7 2C8-54 6-30 6 0Z" fill="#c39a6b" /><g className="barrio-copa">{["M13-84c-18-18-38-12-46 4 16-6 32-4 46-4Z", "M13-84c-4-24 14-34 32-28-14 6-24 14-32 28Z", "M13-84c20-14 40-4 44 14-14-10-28-14-44-14Z", "M13-84c-22-4-36 10-34 28 8-14 20-22 34-28Z", "M13-84c16 2 24 18 18 34-4-14-10-24-18-34Z"].map((d) => <path key={d} d={d} fill="#5fae62" />)}</g><circle cx="10" cy="-80" r="5" fill="#8a5a3a" /><circle cx="18" cy="-79" r="5" fill="#8a5a3a" /></g>;
}
function Bush({ x, y, flower }: { x: number; y: number; flower?: string }) {
  const [px, py] = at(x, y);
  return <g transform={`translate(${px} ${py})`}><path d="M-17 2c-7-9 2-18 10-14 3-9 17-9 20 0 9-3 14 8 7 14Z" fill="#76b765" />{flower && [[-8, -5], [2, -10], [11, -4], [2, -2]].map(([a, b]) => <circle key={a + "," + b} cx={a} cy={b} r="3.4" fill={flower} strokeWidth="1.2" />)}</g>;
}
function Lamp({ x, y }: { x: number; y: number }) { const [px, py] = at(x, y); return <g transform={`translate(${px} ${py})`}><path d="M-2 0v-62h4V0Z" fill="#3f6470" /><path d="M-8-62h16l-3-14h-10Z" fill="#ffe08a" /><path d="M-10-76h20l-10-7Z" fill="#3f6470" /></g>; }
export type PersonId = "Doña Meche" | "Nico" | "Beto" | "Lupita" | "Don Chuy" | "Maestra Inés" | "Abril" | "Vecina" | "Vecino";
const LOOK: Record<PersonId, { skin: string; hair: string; shirt: string; legs: string; style: "chongo" | "corto" | "gorra" | "largo" | "sombrero" | "rizos" }> = {
  "Doña Meche": { skin: "#c98d62", hair: "#6d6a6c", shirt: "#f3f0e4", legs: "#e4577a", style: "chongo" },
  Nico: { skin: "#a86c45", hair: "#2f2422", shirt: "#ffc94d", legs: "#3b6fa8", style: "corto" },
  Beto: { skin: "#8f5a39", hair: "#231c1b", shirt: "#2fa7b8", legs: "#4a5560", style: "gorra" },
  Lupita: { skin: "#d29a70", hair: "#4a2b22", shirt: "#8a5cc2", legs: "#46345e", style: "largo" },
  "Don Chuy": { skin: "#b57a50", hair: "#dcd9d2", shirt: "#e9e2cb", legs: "#7d6a4f", style: "sombrero" },
  "Maestra Inés": { skin: "#9a6340", hair: "#221b1a", shirt: "#e36a4c", legs: "#2f4d5f", style: "rizos" },
  Abril: { skin: "#dca97f", hair: "#7a3f24", shirt: "#6bb26a", legs: "#a35f3c", style: "chongo" },
  Vecina: { skin: "#a86c45", hair: "#2f2422", shirt: "#f08a5d", legs: "#fff3d6", style: "largo" },
  Vecino: { skin: "#c98d62", hair: "#3a2b22", shirt: "#4f9a8c", legs: "#5b5148", style: "corto" },
};
function Head({ id }: { id: PersonId }) {
  const { skin, hair, style, shirt } = LOOK[id];
  return <g>
    {style === "largo" && <path d="M-15-46c-6 14-5 24-3 30h36c2-6 3-16-3-30Z" fill={hair} />}
    {style === "rizos" && <path d="M-17-34c-9-6-5-18 2-20 0-12 14-15 19-9 9-5 19 4 16 12 8 5 5 17-3 18Z" fill={hair} />}
    {style === "chongo" && <circle cx="1" cy="-65" r="8" fill={hair} />}
    <ellipse cx="0" cy="-41" rx="15" ry="15.5" fill={skin} />
    {style !== "rizos" && style !== "gorra" && style !== "sombrero" && <path d="M-16-41c-1-14 7-20 16-20s17 6 16 20c-4-3-6-8-7-11-6 5-15 6-20 4-1 3-3 5-5 7Z" fill={hair} />}
    {style === "rizos" && <path d="M-14-46c4-8 22-9 28 0-3-13-25-14-28 0Z" fill={hair} />}
    {style === "gorra" && <><path d="M-16-45c0-12 8-18 16-18s16 6 16 18Z" fill={shade(shirt, -0.25)} /><path d="M-2-46h26c1 4-2 5-5 5H0Z" fill={shade(shirt, -0.4)} /></>}
    {style === "sombrero" && <><path d="M-27-47c10-5 44-5 54 0-6 8-48 8-54 0Z" fill="#f0d796" /><path d="M-13-49c0-12 6-16 13-16s13 4 13 16c-6 3-20 3-26 0Z" fill="#f0d796" /><path d="M-13-51c6 3 20 3 26 0" fill="none" stroke="#b4502f" strokeWidth="3" /><path d="M-8-33c4-4 12-4 16 0-4 3-12 3-16 0Z" fill={hair} strokeWidth="1.2" /></>}
    <g fill={INK} stroke="none"><circle cx="-5.5" cy="-39" r="1.9" /><circle cx="6" cy="-39" r="1.9" /></g>
    {style !== "sombrero" && <path d="M-4-32q4 3.5 8 0" fill="none" strokeWidth="1.8" />}
    <g fill="#e4577a" opacity=".35" stroke="none"><circle cx="-10" cy="-34" r="3" /><circle cx="10.5" cy="-34" r="3" /></g>
  </g>;
}
function Body({ id }: { id: PersonId }) {
  const { shirt, legs, skin } = LOOK[id];
  return <g><g className="barrio-pierna"><path d="M-7-10h6V2h-7Z" fill={legs} /></g><g className="barrio-pierna barrio-pierna--otra"><path d="M1-10h6l1 12H1Z" fill={legs} /></g><path d="M-10-28c-7 5-8 12-7 18l5 0 2-8M10-28c7 5 8 12 7 18l-5 0-2-8" fill={skin} /><path d="M-11-29q11-5 22 0l1 21h-24Z" fill={shirt} /></g>;
}
/** En la portada estática no se escriben estilos en línea: la política de seguridad del sitio los bloquea. */
const Still = createContext(false);

function Person({ id, x, y, walk, delay = 0, scale = 0.72 }: { id: PersonId; x: number; y: number; walk?: number; delay?: number; scale?: number }) {
  const still = useContext(Still);
  const [px, py] = at(x, y);
  return <g transform={`translate(${px} ${py})`}><g className={still ? undefined : walk ? "barrio-camina" : "barrio-espera"} style={still ? undefined : walk ? { "--dx": `${walk * 30}px`, "--dy": `${walk * 15}px`, animationDelay: `${delay}s`, animationDuration: `${Math.abs(walk) * 2.6}s` } as CSSProperties : { animationDelay: `${delay}s` }}><g transform={`scale(${scale})`}><ellipse cx="0" cy="2" rx="14" ry="5" fill={INK} opacity=".18" stroke="none" /><Body id={id} /><Head id={id} /></g></g></g>;
}
export function Portrait({ id }: { id: PersonId }) {
  return <svg className="barrio-retrato" viewBox="-34 -78 68 68" aria-hidden="true" stroke={INK} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round"><circle cx="0" cy="-44" r="33" fill="#ffe9bd" stroke="none" /><g><path d="M-22-6c0-16 10-22 22-22s22 6 22 22Z" fill={LOOK[id].shirt} /><Head id={id} /></g></svg>;
}

/** Suelo por ambiente. */
const SUELOS = ["#f3e3c0", "#fbe0b8", "#ecdfb6", "#b9bddb"];

/**
 * Las piezas 3D se hornean de día; cada ambiente las tiñe con una matriz de color.
 * Safari ignora los filtros CSS dentro de un dibujo SVG, así que el tinte es del propio dibujo y también viaja en la postal.
 */
const TINTES = [
  "",
  /* sepia(.28) saturate(1.15) */ ".917 .141 .046 0 0 .075 .943 .039 0 0 .05 .066 .855 0 0 0 0 0 1 0",
  /* hue-rotate(12deg) saturate(1.05) */ ".975 -.175 .201 0 0 .025 1.038 -.064 0 0 -.178 .137 1.041 0 0 0 0 0 1 0",
  /* brightness(.72) saturate(.8) hue-rotate(14deg) */ ".564 .016 .141 0 0 .054 .694 -.028 0 0 -.075 .215 .581 0 0 0 0 0 1 0",
];
const Tinte = createContext<string | undefined>(undefined);

/** Edificio renderizado en Blender con la misma proyección; apagado hasta que el barrio lo mejora. */
function Pieza({ place, on }: { place: Place; on: boolean }) {
  const filter = useContext(Tinte);
  const estado = on ? "si" : "no";
  return <g className={on ? "barrio-crece" : undefined}><image key={estado} className="barrio-pieza" href={`/barrio/${place}-${estado}.webp`} filter={filter} {...PIEZAS[place]} /></g>;
}

/** Centro visual de cada lugar, en porcentaje del dibujo: ahí se anclan los globos. */
export const ANCHOR: Record<Place, { left: number; top: number }> = Object.fromEntries((Object.entries({ panaderia: at(2.4, 2.3, 125), taller: at(6.7, 2.2, 112), escuela: at(11.5, 2.1, 142), salon: at(2.9, 9.2, 74), parque: at(10.6, 9, 62) }) as [Place, [number, number]][]).map(([place, [x, y]]) => [place, { left: (x / VIEW.w) * 100, top: (y / VIEW.h) * 100 }])) as Record<Place, { left: number; top: number }>;

export function BarrioScene({ grown, still = false, tono = 0 }: { grown: Place[]; still?: boolean; tono?: number }) {
  const on = (place: Place) => grown.includes(place);
  const tiles = [1.5, 3, 4.5, 6, 7.5, 9, 10.5, 12, 13.5];
  const id = useId();
  return <Still.Provider value={still}><Tinte.Provider value={TINTES[tono] ? `url(#${id})` : undefined}><svg className="barrio-escena" viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} aria-hidden="true" stroke={INK} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
    {TINTES[tono] && <filter id={id} colorInterpolationFilters="sRGB"><feColorMatrix values={TINTES[tono]} /></filter>}
    <g className="barrio-olas" fill="none" stroke="#dffaff" strokeWidth="4"><path d="M36 150q14-9 28 0t28 0M700 66q14-9 28 0t28 0M70 470q14-9 28 0t28 0M640 500q14-9 28 0t28 0M20 330q14-9 28 0M752 420q14-9 28 0" /></g>
    <g className="barrio-lancha" transform="translate(96 418)"><path d="M-36 0h76c-4 17-12 23-22 23h-32C-26 23-33 15-36 0Z" fill="#fff6e2" /><path d="M-34 6h70" stroke="#e4577a" strokeWidth="5" /><path d="M-4 0v-42" /><path d="M0-40c20 6 28 20 30 34H0Z" fill="#ffc94d" /></g>
    <polygon points={pts([0, 12, -22], [14.4, 12, -22], [14.4, 12, 0], [0, 12, 0])} fill="#d49a63" /><polygon points={pts([14.4, 0, -22], [14.4, 12, -22], [14.4, 12, 0], [14.4, 0, 0])} fill="#b67c4c" />
    <Flat x={0} y={0} w={14.4} d={12} fill={SUELOS[tono]} />
    <Flat x={0} y={5.1} w={14.4} d={1.9} fill="#8b8f94" />{[0.7, 3, 5.3, 7.6, 9.9, 12.2].map((x) => <Flat key={x} x={x} y={6} w={1.2} d={0.14} fill="#ffe9a8" line={false} />)}
    <g stroke="#d9bd8d" strokeWidth="1.4">{tiles.map((x) => <g key={x}><line x1={at(x, 3.9)[0]} y1={at(x, 3.9)[1]} x2={at(x, 5.1)[0]} y2={at(x, 5.1)[1]} /><line x1={at(x, 7)[0]} y1={at(x, 7)[1]} x2={at(x, 7.6)[0]} y2={at(x, 7.6)[1]} /></g>)}</g>
    {[0, 1, 2, 3, 4].map((i) => <Flat key={i} x={8.7 + i * 0.001} y={5.22 + i * 0.36} w={1.1} d={0.2} fill="#fdf6e6" line={false} />)}
    <Palm x={0.45} y={0.6} /><Pieza place="panaderia" on={on("panaderia")} /><Pieza place="taller" on={on("taller")} /><Pieza place="escuela" on={on("escuela")} />
    <Lamp x={4.45} y={4.6} /><Person id="Doña Meche" x={1.9} y={4.55} /><Person id="Beto" x={6.3} y={4.4} delay={-1} /><Person id="Maestra Inés" x={11.5} y={4.4} delay={-0.5} />
    <Person id="Vecina" x={0.7} y={4.9} walk={9} /><Person id="Nico" x={13.2} y={4.95} walk={-4} delay={-3} scale={0.62} />
    <Lamp x={7} y={7.3} /><Person id="Vecino" x={13.4} y={7.35} walk={-11} delay={-6} />
    <Pieza place="salon" on={on("salon")} /><Pieza place="parque" on={on("parque")} />
    <Person id="Lupita" x={5.6} y={10.2} delay={-0.8} /><Person id="Don Chuy" x={12.4} y={10.5} delay={-1.6} /><Person id="Abril" x={9.7} y={10.6} delay={-0.3} scale={0.62} />
    <Bush x={0.6} y={11.3} flower="#e4577a" /><Bush x={6.3} y={11.4} /><Palm x={13.9} y={11.4} />
  </svg></Tinte.Provider></Still.Provider>;
}
