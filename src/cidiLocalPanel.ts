/* CÍDIKS Comunidad: bridge to the recovered Cidi local motor. No API, storage or microphone. */
import "./cidi-local.css";
import { CIDI_DEFAULT, type CidiPilotState } from "./cidi/cidiPilotCore.ts";
import { respondWithSoulV03, type SoulSessionContext } from "./cidi/cidiSoulEngine.ts";

function mountCidiLocalPanel(): void {
  const home = document.querySelector<HTMLElement>('.aprende[data-ap-page="inicio"]');
  const hero = home?.querySelector<HTMLElement>(".ap-hero");
  if (!home || !hero || home.querySelector("#ap-cidi-local")) return;
  const wrap = document.createElement("div");
  wrap.className = "ap-wrap ap-cidi-wrap";
  const panel = document.createElement("details");
  panel.id = "ap-cidi-local";
  panel.className = "ap-cidi-local";
  panel.innerHTML = `
    <summary class="ap-cidi-summary">
      <img src="/aprende/aero/comunidad-cidi.webp" alt="" width="72" height="72" loading="lazy">
      <span class="ap-cidi-heading"><span class="ap-cidi-kicker">TU COMPAÑERO DE APRENDIZAJE</span>
        <strong>Hablar con Cidi</strong><span>Un espacio para pensar y aprender a tu ritmo.</span></span>
      <span class="ap-cidi-chevron" aria-hidden="true"></span>
    </summary>
    <div class="ap-cidi-content">
      <p class="ap-cidi-note">Piloto local: responde mediante reglas, no es una IA generativa. La conversación es temporal, no se guarda ni se envía a un servicio de IA. No compartas contraseñas ni datos sensibles.</p>
      <div class="ap-cidi-suggestions" role="group" aria-label="Ideas para iniciar la conversación">
        <button type="button" data-cidi-prompt="¿Cómo calculo mi precio?">Calcular mi precio</button>
        <button type="button" data-cidi-prompt="Tengo otras diez ideas, pero ya es tarde. Necesito dormir.">Organizar mis ideas</button>
        <button type="button" data-cidi-prompt="Hoy no quiero consejos. Solo necesitaba contarlo.">Solo quiero hablar</button>
      </div>
      <div class="ap-cidi-history" role="log" aria-label="Conversación temporal" aria-live="polite" aria-relevant="additions"></div>
      <form class="ap-cidi-form">
        <label for="ap-cidi-input">Escribe tu pregunta</label>
        <div class="ap-cidi-input-row"><input id="ap-cidi-input" type="text" maxlength="400" autocomplete="off" required placeholder="¿En qué quieres pensar hoy?"><button type="submit" class="ap-button">Enviar</button></div>
      </form>
      <div class="ap-cidi-actions"><button type="button" class="ap-cidi-reset">Borrar conversación</button></div>
      <nav aria-label="Rutas de aprendizaje de Comunidad" class="ap-cidi-routes">
        <strong>Si prefieres aprender por tu cuenta:</strong>
        <a href="/comunidad/empezar-a-vender/">Empezar a vender</a>
        <a href="/comunidad/organizar-mi-negocio/">Organizar mi negocio</a>
        <a href="/comunidad/mejorar-mi-presencia-digital/">Mejorar mi presencia digital</a>
      </nav>
    </div>`;
  const history = panel.querySelector<HTMLElement>(".ap-cidi-history")!;
  const input = panel.querySelector<HTMLInputElement>("#ap-cidi-input")!;
  const form = panel.querySelector<HTMLFormElement>("form")!;
  let state: CidiPilotState = { ...CIDI_DEFAULT, memory: [] };
  let context: SoulSessionContext = {};
  function addMessage(author: string, content: string, kind: "user" | "cidi"): void {
    const message = document.createElement("div");
    message.className = `ap-cidi-message ap-cidi-message--${kind}`;
    const heading = document.createElement("strong");
    heading.textContent = author;
    const text = document.createElement("p");
    text.textContent = content;
    message.append(heading, text);
    history.append(message);
    while (history.children.length > 16) history.firstElementChild?.remove();
  }
  function reset(): void {
    state = { ...CIDI_DEFAULT, memory: [] };
    context = {};
    input.value = "";
    history.replaceChildren();
  }
  function respond(value: string): void {
    const question = value.trim().slice(0, 400);
    if (!question) return;
    input.value = "";
    try {
      const reply = respondWithSoulV03(question, state, context);
      // No persistent memory is enabled in this integration. Never echo credentials in the transcript.
      if (reply.intent === "privacy_limit") {
        addMessage("Cidi", reply.text, "cidi");
        return;
      }
      if (reply.intent === "memory_revoke") {
        reset();
        addMessage("Cidi", "Borré esta conversación temporal. No hay memoria permanente activada en esta vista.", "cidi");
        return;
      }
      if (reply.nextState) state = { ...reply.nextState, proactive: false, memory: [] };
      context = reply.nextContext;
      addMessage("Tú", question, "user");
      addMessage("Cidi", reply.text, "cidi");
    } catch {
      addMessage("Cidi", "No pude procesar esa pregunta. Puedes intentar otra o explorar las rutas de aprendizaje.", "cidi");
    }
  }
  form.addEventListener("submit", (event) => { event.preventDefault(); respond(input.value); });
  panel.querySelectorAll<HTMLButtonElement>("[data-cidi-prompt]").forEach((button) => {
    button.addEventListener("click", () => respond(button.dataset.cidiPrompt ?? ""));
  });
  panel.querySelector<HTMLButtonElement>(".ap-cidi-reset")!.addEventListener("click", () => {
    reset(); addMessage("Cidi", "Conversación borrada. Puedes empezar de nuevo cuando quieras.", "cidi");
  });
  panel.addEventListener("toggle", () => { if (!panel.open) reset(); });
  window.addEventListener("pagehide", reset);
  wrap.append(panel);
  hero.after(wrap);
}

if (typeof document !== "undefined") {
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountCidiLocalPanel, { once: true });
  else mountCidiLocalPanel();
}
