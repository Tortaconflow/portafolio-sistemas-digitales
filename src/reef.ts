const { sin } = Math;

function encodeSvg(svg: string): string {
  return `url("data:image/svg+xml,${svg
    .replace(/\s+/g, " ")
    .trim()
    .replace(/"/g, "'")
    .replace(/#/g, "%23")
    .replace(/</g, "%3C")
    .replace(/>/g, "%3E")}")`;
}

// Vector equivalent of the painted species sprite (exact 224x150 transform(2,0,0,2,130,75) coordinates).
// Registered once as 5 root CSS variables before React mounts: zero Canvas 2D, zero toDataURL() PNG zlib block,
// zero per-node ref callbacks, zero HTML duplication, and 100% compatible with CSP img-src 'self' data:.
function fishSvg(hue: string, shade: string): string {
  const stripes = [-18, -4, 10]
    .map((x) => `<path d="M${x - 7} -24Q${x - 13} -4 ${x} 24Q${x - 5} -4 ${x + 4} -23Z" fill="${shade}"/>`)
    .join("");
  let dots = "";
  for (let i = 0; i < 13; i++) {
    dots += `<circle cx="${-22 + i * 3}" cy="${(3 + sin(i * 5) * 4).toFixed(2)}" r=".85" fill="#ffffff99"/>`;
  }
  const bodyPath = "M-39 -4C-16 -6 -15 -29 14 -22Q33 -18 42 0Q10 43 -23 8L-39 4Z";
  return encodeSvg(
    `<svg xmlns="http://www.w3.org/2000/svg" width="224" height="150" viewBox="-65 -37.5 112 75">` +
      `<defs>` +
      `<linearGradient id="t" gradientUnits="userSpaceOnUse" x1="-62" y1="0" x2="-34" y2="0">` +
      `<stop offset="0" stop-color="#ffffcd"/><stop offset=".32" stop-color="${hue}"/><stop offset="1" stop-color="${shade}"/>` +
      `</linearGradient>` +
      `<linearGradient id="b" gradientUnits="userSpaceOnUse" x1="0" y1="-24" x2="0" y2="22">` +
      `<stop offset="0" stop-color="${shade}"/><stop offset=".25" stop-color="${hue}"/><stop offset=".6" stop-color="#fffede"/><stop offset=".83" stop-color="${hue}"/><stop offset="1" stop-color="${shade}"/>` +
      `</linearGradient>` +
      `<clipPath id="c"><path d="${bodyPath}"/></clipPath>` +
      `</defs>` +
      `<path d="M-34 -2Q-49 -19 -61 -18Q-51 0 -61 18Q-49 19 -34 2Z" fill="url(#t)" stroke="#eeffff" stroke-width="1"/>` +
      `<path d="M-28 -9Q-23 -34 16 -29L8 -13M-27 9Q-17 29 6 31L11 10" fill="${hue}"/>` +
      `<path d="${bodyPath}" fill="url(#b)" stroke="#ddffffbc" stroke-width=".8"/>` +
      `<g clip-path="url(#c)">${stripes}<path d="M-16 -8Q5 -29 26 -15Q7 -20 -16 -8Z" fill="#ffffff99"/>${dots}</g>` +
      `<path d="M14 1Q6 2 -3 15Q12 14 14 1Z" fill="${hue}"/>` +
      `<circle cx="25" cy="-5" r="6" fill="#fffee1"/><circle cx="25" cy="-5" r="4.6" fill="#02245a"/><circle cx="27" cy="-7" r="1.6" fill="#fff"/>` +
      `</svg>`,
  );
}

const FISH_SPRITES = [
  fishSvg("#ffb51c", "#b83204"),
  fishSvg("#57ffec", "#073896"),
  fishSvg("#fff24e", "#175c98"),
  fishSvg("#f98cff", "#593eca"),
];

const GLOW_SPRITE = encodeSvg(
  `<svg xmlns="http://www.w3.org/2000/svg" width="204" height="144" viewBox="0 0 204 144">` +
    `<defs><radialGradient id="g"><stop offset="0" stop-color="#fff"/><stop offset=".22" stop-color="#79fff1" stop-opacity=".8"/><stop offset="1" stop-color="#54ffed" stop-opacity="0"/></radialGradient></defs>` +
    [[12, 23, 9], [42, 38, 6], [23, 12, 10], [136, 58, 7], [94, 14, 5], [165, 122, 9], [64, 105, 8], [13, 128, 6], [105, 89, 5], [191, 34, 5]]
      .map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="url(#g)"/>`)
      .join("") +
    `</svg>`,
);

let registered = false;
export function ensureReefSprites() {
  if (registered || typeof document === "undefined") return;
  registered = true;
  const rootStyle = document.documentElement.style;
  FISH_SPRITES.forEach((uri, i) => rootStyle.setProperty(`--fish-${i}`, uri));
  rootStyle.setProperty("--reef-glow", GLOW_SPRITE);
}

// Auto-register before first React mount on the client
ensureReefSprites();

export function fishClass(kind: number): string {
  return `fish-${((kind % 4) + 4) % 4}`;
}
