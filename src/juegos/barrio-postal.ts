/** Postal del barrio: el dibujo tal como va, más sus números, en una imagen para compartir. */
const W = 1080, H = 1350;
/** La isla va de 30 a 822 y la palmera asoma por arriba: este encuadre deja aire en las tres orillas. */
const MARCO = { y: -40, w: 852, h: 600 };

const load = (src: string) => new Promise<HTMLImageElement>((resolve, reject) => {
  const image = new Image();
  image.onload = () => resolve(image);
  image.onerror = () => reject(new Error("No se pudo dibujar"));
  image.src = src;
});
const dataUrl = async (url: string) => {
  const blob = await (await fetch(url)).blob();
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
};

export async function crearPostal(scene: SVGSVGElement, fondo: string, lines: { titulo: string; datos: string; pie: string }) {
  const copy = scene.cloneNode(true) as SVGSVGElement;
  const originals = [...scene.querySelectorAll("image")];
  // Una imagen SVG no puede pedir archivos: las piezas viajan dentro, con el tinte del ambiente.
  await Promise.all([...copy.querySelectorAll("image")].map(async (image, i) => {
    image.setAttribute("href", await dataUrl(image.getAttribute("href")!));
    const filter = getComputedStyle(originals[i]).filter;
    if (filter !== "none") image.setAttribute("filter", filter);
  }));
  copy.setAttribute("xmlns", "http://www.w3.org/2000/svg");
  copy.setAttribute("viewBox", `0 ${MARCO.y} ${MARCO.w} ${MARCO.h}`);
  copy.setAttribute("width", String(MARCO.w * 2));
  copy.setAttribute("height", String(MARCO.h * 2));
  const barrio = await load(`data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(copy))}`);
  const cidi = await load("/barrio/cidi-festeja.webp");
  await document.fonts.ready;

  const canvas = document.createElement("canvas");
  canvas.width = W; canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = fondo; ctx.fillRect(0, 0, W, H);
  ctx.drawImage(barrio, 0, 310, W, W * MARCO.h / MARCO.w);
  ctx.textAlign = "center";
  ctx.fillStyle = "#fffdf6"; ctx.beginPath(); ctx.roundRect(60, 60, W - 120, 250, 40); ctx.fill();
  ctx.fillStyle = "#22343f";
  ctx.font = '800 92px "Space Grotesk", sans-serif'; ctx.fillText(lines.titulo, W / 2, 180, W - 200);
  ctx.font = '600 40px "Manrope Variable", sans-serif'; ctx.fillText(lines.datos, W / 2, 258, W - 180);
  ctx.drawImage(cidi, 40, H - 380, 280, 280);
  ctx.fillStyle = "#22343f"; ctx.fillRect(0, H - 110, W, 110);
  ctx.fillStyle = "#fff"; ctx.font = '700 38px "Manrope Variable", sans-serif'; ctx.fillText(lines.pie, W / 2, H - 42, W - 80);
  return canvas;
}
