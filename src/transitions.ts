/** Anima un cambio de contenido cuando el navegador lo permite; si no, cambia sin animar. */
export function transition(name: string, update: () => void) {
  const page = document.documentElement;
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    update();
    return;
  }
  page.classList.add(name);
  const run = document.startViewTransition(update);
  run.ready.catch(() => {});
  run.finished.catch(() => {}).finally(() => page.classList.remove(name));
}
