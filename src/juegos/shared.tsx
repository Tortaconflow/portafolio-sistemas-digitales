import { useEffect, useRef, useState, type ReactNode } from "react";

export type SaveWork = (title: string, text: string) => boolean | void;
type Note = "toca" | "bien" | "mal" | "gana";
const TUNES: Record<Note, number[]> = { toca: [420], bien: [520, 780], mal: [260, 200], gana: [523, 659, 784, 1047] };
let audio: AudioContext | undefined;

/** Sonido opcional, apagado al entrar. Ninguna información depende de él. */
export function useSound() {
  const [on, setOn] = useState(false);
  const play = (note: Note) => {
    if (!on) return;
    try {
      audio ??= new AudioContext();
      const ctx = audio;
      TUNES[note].forEach((pitch, i) => {
        const at = ctx.currentTime + i * 0.1, tone = ctx.createOscillator(), gain = ctx.createGain();
        tone.type = "sine"; tone.frequency.setValueAtTime(pitch, at); tone.frequency.exponentialRampToValueAtTime(pitch * 1.25, at + 0.12);
        gain.gain.setValueAtTime(0.0001, at); gain.gain.exponentialRampToValueAtTime(0.12, at + 0.02); gain.gain.exponentialRampToValueAtTime(0.0001, at + 0.2);
        tone.connect(gain).connect(ctx.destination); tone.start(at); tone.stop(at + 0.22);
      });
    } catch { /* Sin audio disponible: el juego sigue. */ }
  };
  const toggle = <button type="button" className="juego-sonido" aria-pressed={on} onClick={() => setOn(!on)}>Sonido: {on ? "sí" : "no"}</button>;
  return { play, toggle };
}

export type Mood = "feliz" | "atenta" | "preocupada";
export function Gota({ mood = "feliz", size = 72 }: { mood?: Mood; size?: number }) {
  return <svg className={`gota gota--${mood}`} width={size} height={size} viewBox="0 0 80 80" aria-hidden="true">
    <path d="M40 17c-2-8 3-13 12-13-1 8-5 12-12 13ZM40 17c1-7-4-11-12-11 1 7 5 10 12 11Z" fill="#6cc04a" />
    <path d="M40 16c12 12 24 23 24 38a24 23 0 0 1-48 0c0-15 12-26 24-38Z" fill="#48c6d8" />
    <path d="M25 47c2-7 6-12 10-16" stroke="#e2fdff" strokeWidth="5" strokeLinecap="round" fill="none" />
    <g fill="#0b3550"><ellipse cx="31" cy="53" rx="3.6" ry="5" /><ellipse cx="49" cy="53" rx="3.6" ry="5" /></g>
    <path d={mood === "feliz" ? "M33 62q7 8 14 0" : mood === "atenta" ? "M36 64h8" : "M34 67q6-6 12 0"} stroke="#0b3550" strokeWidth="3" strokeLinecap="round" fill="none" />
  </svg>;
}

export function GameFrame({ id, kicker, title, promise, how, sound, children }: { id: string; kicker: string; title: string; promise: string; how: string[]; sound: ReactNode; children: ReactNode }) {
  return <article className="juego" aria-labelledby={`${id}-title`}>
    <header className="juego-head"><div><p className="aprende-kicker">{kicker}</p><h2 id={`${id}-title`}>{title}</h2><p>{promise}</p></div>{sound}</header>
    <details className="juego-ayuda"><summary>Cómo se juega</summary><ol>{how.map((step) => <li key={step}>{step}</li>)}</ol><p>Es un caso ficticio. No hay reloj: piensa lo que necesites.</p></details>
    {children}
  </article>;
}

/** Resultado que recibe el foco al aparecer, para que teclado y lector de pantalla no se pierdan. */
export function GameResult({ tone, title, mood, children }: { tone: "gana" | "sigue"; title: string; mood: Mood; children: ReactNode }) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => { heading.current?.focus(); }, []);
  return <section className={`juego-final juego-final--${tone}`}><Gota mood={mood} size={88} /><div><h3 ref={heading} tabIndex={-1}>{title}</h3>{children}</div></section>;
}

export function TakeAway({ id, question, placeholder, title, context, onSave }: { id: string; question: string; placeholder: string; title: string; context: string; onSave: SaveWork }) {
  const [text, setText] = useState("");
  const [notice, setNotice] = useState("");
  return <div className="juego-llevar">
    <h3>Llévalo a tu realidad</h3>
    <div className="aprende-field"><label htmlFor={id}>{question}</label><textarea id={id} value={text} maxLength={4000} placeholder={placeholder} onChange={(event) => { setText(event.target.value); setNotice(""); }} /></div>
    <button type="button" className="aprende-btn aprende-btn--secondary" disabled={!text.trim()} onClick={() => setNotice(onSave(title, `${context}\n\n${question}\n${text.trim()}`) === false ? "No se pudo guardar en este navegador. Copia tu texto antes de salir." : "Guardado en Mi espacio.")}>Guardar en Mi espacio</button>
    <p role="status">{notice}</p>
  </div>;
}
