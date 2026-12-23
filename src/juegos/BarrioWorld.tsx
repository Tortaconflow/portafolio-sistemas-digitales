import { createContext, useContext, type CSSProperties, type ReactNode } from "react";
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
/** Rectángulo sobre la pared del frente (y fija) o la lateral (x fija). */
const Front = ({ x, y, w, z, h, fill }: { x: number; y: number; w: number; z: number; h: number; fill: string }) => <polygon points={pts([x, y, z], [x + w, y, z], [x + w, y, z + h], [x, y, z + h])} fill={fill} />;
const Side = ({ x, y, d, z, h, fill }: { x: number; y: number; d: number; z: number; h: number; fill: string }) => <polygon points={pts([x, y, z], [x, y + d, z], [x, y + d, z + h], [x, y, z + h])} fill={fill} />;
function Box({ x, y, w, d, z = 0, h, color, top }: { x: number; y: number; w: number; d: number; z?: number; h: number; color: string; top?: string }) {
  return <g><Front x={x} y={y + d} w={w} z={z} h={h} fill={color} /><Side x={x + w} y={y} d={d} z={z} h={h} fill={shade(color, -0.17)} /><Flat x={x} y={y} w={w} d={d} z={z + h} fill={top ?? shade(color, 0.35)} /></g>;
}
/** Techo de dos aguas con hileras de teja. */
function Roof({ x, y, w, d, h, rise, color }: { x: number; y: number; w: number; d: number; h: number; rise: number; color: string }) {
  const o = 0.28, mid = y + d / 2, x0 = x - o, x1 = x + w + o, front = y + d + o, low = h - 5;
  return <g>
    <polygon points={pts([x + w, y, h], [x + w, y + d, h], [x + w, mid, h + rise])} fill={shade(color, 0.55)} />
    <polygon points={pts([x0, front, low], [x1, front, low], [x1, mid, h + rise + 4], [x0, mid, h + rise + 4])} fill={color} />
    {[0.33, 0.66].map((t) => <line key={t} x1={at(x0, front + (mid - front) * t, low + (rise + 9) * t)[0]} y1={at(x0, front + (mid - front) * t, low + (rise + 9) * t)[1]} x2={at(x1, front + (mid - front) * t, low + (rise + 9) * t)[0]} y2={at(x1, front + (mid - front) * t, low + (rise + 9) * t)[1]} stroke={shade(color, -0.25)} />)}
    <polygon points={pts([x1, front, low], [x1, front, low - 6], [x0, front, low - 6], [x0, front, low])} fill={shade(color, -0.25)} />
  </g>;
}
function Awning({ x, y, w, z, colors }: { x: number; y: number; w: number; z: number; colors: [string, string] }) {
  const n = Math.round(w * 3);
  return <g>{Array.from({ length: n }, (_, i) => { const a = x + (w * i) / n, b = x + (w * (i + 1)) / n; return <g key={i}><polygon points={pts([a, y, z], [b, y, z], [b, y + 0.75, z - 13], [a, y + 0.75, z - 13])} fill={colors[i % 2]} /><polygon points={pts([a, y + 0.75, z - 13], [b, y + 0.75, z - 13], [b, y + 0.75, z - 20], [a, y + 0.75, z - 20])} fill={shade(colors[i % 2], -0.12)} /></g>; })}</g>;
}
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
/** Banderines de papel entre dos puntos. */
function Bunting({ from, to }: { from: [number, number, number]; to: [number, number, number] }) {
  const a = at(...from), b = at(...to), n = 8, sag = 20, colors = ["#e4577a", "#ffc94d", "#2fa7b8", "#8a5cc2"];
  const point = (t: number): [number, number] => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + Math.sin(Math.PI * t) * sag];
  const mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 + sag * 2];
  return <g className="barrio-banderines"><path d={`M${a}Q${mid} ${b}`} fill="none" />{Array.from({ length: n }, (_, i) => { const [x, y] = point((i + 0.5) / n); return <path key={i} d={`M${x - 8} ${y}h16v13l-4-3-4 4-4-4-4 3Z`} fill={colors[i % 4]} strokeWidth="1.4" />; })}</g>;
}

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

/** Colores de fachadas y techos por ambiente: panadería, taller, escuela y salón. */
const PALETTES = [
  { pan: "#f7b48b", panTecho: "#d8593f", taller: "#5fb7bd", cornisa: "#47959c", escuela: "#ffd98a", escuelaTecho: "#3f8f9b", salon: "#c79be0", salonBorde: "#8f62b3", suelo: "#f3e3c0", pasto: "#a8d67f" },
  { pan: "#ffd0a6", panTecho: "#b8405e", taller: "#ef8f6b", cornisa: "#c4633f", escuela: "#ffe2a8", escuelaTecho: "#a1476b", salon: "#e7a0b8", salonBorde: "#b35677", suelo: "#fbe0b8", pasto: "#c9cf74" },
  { pan: "#f4dc96", panTecho: "#4e8a4c", taller: "#7cc3a0", cornisa: "#4b8f70", escuela: "#f6b98b", escuelaTecho: "#2f7566", salon: "#a8cf7e", salonBorde: "#6a9a45", suelo: "#ecdfb6", pasto: "#83c56c" },
  { pan: "#8f86c9", panTecho: "#5a4a9c", taller: "#5a86bd", cornisa: "#3d6396", escuela: "#b49ad6", escuelaTecho: "#3c5590", salon: "#7f9ad6", salonBorde: "#50699f", suelo: "#b9bddb", pasto: "#6fa392" },
];
const Palette = createContext(PALETTES[0]);
const Grown = ({ on, children }: { on: boolean; children: ReactNode }) => on ? <g className="barrio-crece">{children}</g> : null;
const Lot = ({ on, children }: { on: boolean; children: ReactNode }) => <g className="barrio-lote" data-on={on}>{children}</g>;

function Bakery({ on }: { on: boolean }) {
  const c = useContext(Palette);
  return <Lot on={on}>
    <Box x={0.9} y={1} w={3} d={2.6} h={58} color={c.pan} /><Roof x={0.9} y={1} w={3} d={2.6} h={58} rise={34} color={c.panTecho} />
    <Front x={1.2} y={3.6} w={0.8} z={0} h={36} fill="#7d4630" /><Front x={2.35} y={3.6} w={1.25} z={13} h={23} fill="#bfeaf0" /><Side x={3.9} y={1.8} d={1} z={16} h={24} fill="#a5d8e0" />
    <Awning x={1} y={3.6} w={2.8} z={50} colors={["#fff6e2", "#e4577a"]} />
    {(() => { const [x, y] = at(2.4, 2.3, 106); return <g transform={`translate(${x} ${y})`}><path d="M-2 14v14h4V14Z" fill="#7d4630" /><path d="M-25 6c-3-14 9-22 25-22s28 8 25 22c-2 9-48 9-50 0Z" fill="#e9a84f" /><path d="M-13-9c2 6 1 12-1 17M0-13c2 8 2 15 0 23M13-9c2 6 1 12-1 17" fill="none" stroke="#a8652a" /></g>; })()}
    <Grown on={on}><Box x={2.5} y={4.3} w={0.9} d={0.5} h={13} color="#c98a52" /><Bush x={1.1} y={4.5} flower="#e4577a" />{(() => { const [x, y] = at(2.95, 4.5, 16); return <g transform={`translate(${x} ${y})`}><ellipse cx="-7" cy="0" rx="7" ry="4.5" fill="#f3c26b" /><ellipse cx="5" cy="2" rx="7" ry="4.5" fill="#e39a55" /></g>; })()}</Grown>
  </Lot>;
}
function Workshop({ on }: { on: boolean }) {
  const c = useContext(Palette);
  const [bx, by] = at(7.6, 4.35);
  return <Lot on={on}>
    <Box x={5} y={0.9} w={3.4} d={2.7} h={64} color={c.taller} top="#d8e6df" /><Box x={5} y={0.9} w={3.4} d={0.25} z={64} h={9} color={c.cornisa} /><Box x={5} y={3.35} w={3.4} d={0.25} z={64} h={9} color={c.cornisa} />
    <Front x={5.3} y={3.6} w={1.7} z={0} h={42} fill="#2e5560" />{[10, 20, 30].map((z) => <Front key={z} x={5.3} y={3.6} w={1.7} z={z} h={0.5} fill="#8fc4c9" />)}
    <Front x={7.3} y={3.6} w={0.8} z={16} h={22} fill="#d6f3f2" /><Front x={5.2} y={3.62} w={3} z={47} h={13} fill="#ffc94d" /><Side x={8.4} y={1.5} d={1.3} z={20} h={24} fill="#a5d8e0" />
    {(() => { const [x, y] = at(6.7, 2.2, 78); return <g transform={`translate(${x} ${y})`} className="barrio-rueda"><circle r="21" fill="none" stroke={INK} strokeWidth="6" /><circle r="21" fill="none" stroke="#ffc94d" strokeWidth="2.5" /><path d="M-19 0h38M0-19v38M-13-13l26 26M13-13l-26 26" strokeWidth="1.6" /><circle r="4" fill="#e4577a" /></g>; })()}
    <Grown on={on}><g transform={`translate(${bx} ${by}) skewY(26)`} fill="none"><circle cx="-13" cy="-8" r="9" fill="#fff8" /><circle cx="14" cy="-8" r="9" fill="#fff8" /><path d="m-13-8 8-14h13l6 14M-5-22l6 14 7-14M-8-26h6M8-22l-2-6h6" stroke="#e4577a" strokeWidth="3" /></g><Bush x={5} y={4.4} /></Grown>
  </Lot>;
}
function School({ on }: { on: boolean }) {
  const c = useContext(Palette);
  return <Lot on={on}>
    <Box x={9.6} y={0.7} w={3.8} d={2.9} h={76} color={c.escuela} /><Roof x={9.6} y={0.7} w={3.8} d={2.9} h={76} rise={30} color={c.escuelaTecho} />
    <Front x={11} y={3.6} w={1} z={0} h={38} fill="#8a5a3a" />{[9.9, 12.4].map((x) => <g key={x}><Front x={x} y={3.6} w={0.7} z={14} h={20} fill="#bfeaf0" /><Front x={x} y={3.6} w={0.7} z={46} h={18} fill="#bfeaf0" /></g>)}<Front x={11.05} y={3.6} w={0.9} z={46} h={18} fill="#fff6e2" />
    {[1.1, 2.4].map((y) => <Side key={y} x={13.4} y={y} d={0.7} z={42} h={20} fill="#a5d8e0" />)}
    {(() => { const [x, y] = at(11.5, 2.1, 112); return <g transform={`translate(${x} ${y})`}><path d="M-10 10h20v-20l-10-9-10 9Z" fill="#fff6e2" /><path d="M-5 5c0-9 2-11 5-11s5 2 5 11Z" fill="#ffc94d" /></g>; })()}
    <Grown on={on}><Bush x={10} y={4.4} flower="#ffc94d" /><Bush x={12.9} y={4.3} flower="#8a5cc2" />{(() => { const [x, y] = at(13.1, 1.2, 84); return <g transform={`translate(${x} ${y})`}><path d="M0 6v-48" /><path className="barrio-bandera" d="M0-42c9-5 15 5 25 0v17c-10 5-16-5-25 0Z" fill="#e4577a" /></g>; })()}</Grown>
  </Lot>;
}
function Hall({ on }: { on: boolean }) {
  const c = useContext(Palette);
  return <Lot on={on}>
    <Box x={0.9} y={7.9} w={3.9} d={2.7} h={46} color={c.salon} /><Box x={0.75} y={7.75} w={4.2} d={3} z={46} h={7} color={c.salonBorde} top={shade(c.salon, 0.6)} />
    {[1.2, 2.5, 3.8].map((x) => { const a = at(x, 10.6, 0), b = at(x + 0.7, 10.6, 0); return <path key={x} d={`M${a}L${a[0]} ${a[1] - 25}Q${(a[0] + b[0]) / 2} ${(a[1] + b[1]) / 2 - 42} ${b[0]} ${b[1] - 25}L${b}Z`} fill="#4d3766" />; })}
    {[8.4, 9.5].map((y) => <Side key={y} x={4.8} y={y} d={0.6} z={14} h={20} fill="#ffe9a8" />)}
    <Grown on={on}><Box x={1.6} y={8.4} w={0.6} d={1.7} z={53} h={8} color="#c98a52" top="#7cc06a" /><Box x={3.3} y={8.4} w={0.6} d={1.7} z={53} h={8} color="#c98a52" top="#7cc06a" /><Bunting from={[4.9, 10.7, 50]} to={[7.6, 10.7, 62]} /></Grown>
  </Lot>;
}
function Park({ on }: { on: boolean }) {
  const c = useContext(Palette);
  const [fx, fy] = at(10.3, 9.2);
  return <Lot on={on}>
    <Flat x={7.4} y={7.7} w={6} d={3.2} z={2} fill={c.pasto} /><polygon points={pts([9.4, 7.7, 2.5], [11.2, 7.7, 2.5], [11.2, 10.9, 2.5], [9.4, 10.9, 2.5])} fill="#f1d7a3" />
    <Tree x={8.3} y={8.3} /><g transform={`translate(${fx} ${fy})`}><ellipse cx="0" cy="4" rx="31" ry="15" fill="#d9c6a8" /><ellipse cx="0" cy="0" rx="25" ry="11" fill="#57c4d6" /><path d="M-4 0v-20h8V0Z" fill="#d9c6a8" /><path className="barrio-agua" d="M0-20c-13-12-18 0-19 14M0-20c13-12 18 0 19 14" fill="none" stroke="#e9fdff" strokeWidth="3" /></g>
    <Box x={11.8} y={9.9} w={1.2} d={0.4} z={4} h={6} color="#c98a52" />
    <Tree x={12.6} y={8.5} size={0.9} color="#6bab4e" />
    <Grown on={on}><Bush x={8} y={10.2} flower="#e4577a" /><Bush x={9} y={10.4} flower="#ffc94d" /><Bush x={11.7} y={8.1} flower="#fff6e2" />{(() => { const [x, y] = at(9, 9.5); return <g transform={`translate(${x} ${y})`}><path d="M-2 0v-15h4V0Z" fill="#7d4630" /><path d="M-13-30h26v16h-26Z" fill="#fff6e2" /><path d="M-7-22c4-6 10-6 14 0-4 5-10 5-14 0Z" fill="#6bab4e" /></g>; })()}</Grown>
  </Lot>;
}

/** Centro visual de cada lugar, en porcentaje del dibujo: ahí se anclan los globos. */
export const ANCHOR: Record<Place, { left: number; top: number }> = Object.fromEntries((Object.entries({ panaderia: at(2.4, 2.3, 125), taller: at(6.7, 2.2, 112), escuela: at(11.5, 2.1, 142), salon: at(2.9, 9.2, 74), parque: at(10.6, 9, 62) }) as [Place, [number, number]][]).map(([place, [x, y]]) => [place, { left: (x / VIEW.w) * 100, top: (y / VIEW.h) * 100 }])) as Record<Place, { left: number; top: number }>;

export function BarrioScene({ grown, still = false, tono = 0 }: { grown: Place[]; still?: boolean; tono?: number }) {
  const on = (place: Place) => grown.includes(place);
  const tiles = [1.5, 3, 4.5, 6, 7.5, 9, 10.5, 12, 13.5];
  return <Still.Provider value={still}><Palette.Provider value={PALETTES[tono]}><svg className="barrio-escena" viewBox={`0 0 ${VIEW.w} ${VIEW.h}`} aria-hidden="true" stroke={INK} strokeWidth="2" strokeLinejoin="round" strokeLinecap="round">
    <g className="barrio-olas" fill="none" stroke="#dffaff" strokeWidth="4"><path d="M36 150q14-9 28 0t28 0M700 66q14-9 28 0t28 0M70 470q14-9 28 0t28 0M640 500q14-9 28 0t28 0M20 330q14-9 28 0M752 420q14-9 28 0" /></g>
    <g className="barrio-lancha" transform="translate(96 418)"><path d="M-36 0h76c-4 17-12 23-22 23h-32C-26 23-33 15-36 0Z" fill="#fff6e2" /><path d="M-34 6h70" stroke="#e4577a" strokeWidth="5" /><path d="M-4 0v-42" /><path d="M0-40c20 6 28 20 30 34H0Z" fill="#ffc94d" /></g>
    <Front x={0} y={12} w={14.4} z={-22} h={22} fill="#d49a63" /><Side x={14.4} y={0} d={12} z={-22} h={22} fill="#b67c4c" />
    <Flat x={0} y={0} w={14.4} d={12} fill={PALETTES[tono].suelo} />
    <Flat x={0} y={5.1} w={14.4} d={1.9} fill="#8b8f94" />{[0.7, 3, 5.3, 7.6, 9.9, 12.2].map((x) => <Flat key={x} x={x} y={6} w={1.2} d={0.14} fill="#ffe9a8" line={false} />)}
    <g stroke="#d9bd8d" strokeWidth="1.4">{tiles.map((x) => <g key={x}><line x1={at(x, 3.9)[0]} y1={at(x, 3.9)[1]} x2={at(x, 5.1)[0]} y2={at(x, 5.1)[1]} /><line x1={at(x, 7)[0]} y1={at(x, 7)[1]} x2={at(x, 7.6)[0]} y2={at(x, 7.6)[1]} /></g>)}</g>
    {[0, 1, 2, 3, 4].map((i) => <Flat key={i} x={8.7 + i * 0.001} y={5.22 + i * 0.36} w={1.1} d={0.2} fill="#fdf6e6" line={false} />)}
    <Palm x={0.45} y={0.6} /><Bakery on={on("panaderia")} /><Workshop on={on("taller")} /><School on={on("escuela")} />
    <Lamp x={4.45} y={4.6} /><Person id="Doña Meche" x={1.9} y={4.55} /><Person id="Beto" x={6.3} y={4.4} delay={-1} /><Person id="Maestra Inés" x={11.5} y={4.4} delay={-0.5} />
    <Person id="Vecina" x={0.7} y={4.9} walk={9} /><Person id="Nico" x={13.2} y={4.95} walk={-4} delay={-3} scale={0.62} />
    <Lamp x={7} y={7.3} /><Person id="Vecino" x={13.4} y={7.35} walk={-11} delay={-6} />
    <Hall on={on("salon")} /><Park on={on("parque")} />
    <Person id="Lupita" x={5.6} y={10.2} delay={-0.8} /><Person id="Don Chuy" x={12.4} y={10.5} delay={-1.6} /><Person id="Abril" x={9.7} y={10.6} delay={-0.3} scale={0.62} />
    <Bush x={0.6} y={11.3} flower="#e4577a" /><Bush x={6.3} y={11.4} /><Palm x={13.9} y={11.4} />
  </svg></Palette.Provider></Still.Provider>;
}
