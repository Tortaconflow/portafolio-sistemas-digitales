// Entrada de /comunidad/…: estilos propios y mejora progresiva (misiones paso a paso,
// avance local, cursos guardados, laboratorio y lectura sin conexión). Ver vite.config.ts.
import "./comunidad.css";
import "./laboratorio/laboratorio.css";
import "./comunidad-app.ts";
import { initLabMission } from "./laboratorio/laboratorio-app.ts";

const labMission = document.querySelector<HTMLElement>('main[data-ap-page="laboratorio"] [data-lab-mission]');
if (labMission) initLabMission(labMission);
