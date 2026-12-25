// Coordinates in the original illustration at half resolution.
export const silhouette = "M602 195 Q602 181 599 173 Q578 184 557 160 Q580 139 601 162 Q612 130 650 139 Q640 177 609 172 Q604 182 610 194 Q653 196 671 235 Q690 220 704 235 Q714 260 682 277 Q681 310 648 327 Q663 346 643 349 Q623 351 615 337 L595 337 Q581 355 562 347 Q553 342 559 329 L536 313 Q508 313 524 286 Q517 242 549 213 Q554 198 541 199 Q525 182 551 177 Q570 172 594 194 Z";
const orbs = [[421, 69, 22], [392, 139, 30], [335, 206, 12], [474, 350, 18]] as const;
const tau = Math.PI * 2;

export function buildLake(image: HTMLImageElement, stage: HTMLElement, scale: 1 | 2) {
  const plate = document.createElement("canvas");
  const w = 836 * scale;
  const h = Math.ceil(470.5 * scale);
  plate.width = w;
  plate.height = h;
  const p = plate.getContext("2d")!;
  const cidi = new Path2D(silhouette);

  // Compute background edge extension on a half-resolution scratch patch (34k pixels instead of 542k).
  // Bilinear upscaling into the silhouette naturally feathers the 8px motion rim without slow software blur().
  const patchScale = 0.5;
  const pLeft = Math.floor(315 * patchScale);
  const pTop = Math.floor(36 * patchScale);
  const stride = Math.ceil(401 * patchScale);
  const rows = Math.ceil(338 * patchScale);

  const scratch = document.createElement("canvas");
  scratch.width = Math.ceil(836 * patchScale);
  scratch.height = Math.ceil(470.5 * patchScale);
  const sp = scratch.getContext("2d", { willReadFrequently: true })!;
  sp.scale(patchScale, patchScale);
  sp.fill(cidi);
  sp.lineWidth = 4;
  sp.stroke(cidi);
  for (const [x, y, r] of orbs) {
    sp.beginPath();
    sp.arc(x, y, r + 1.5, 0, tau);
    sp.fill();
  }
  const mask = sp.getImageData(pLeft, pTop, stride, rows).data;
  sp.clearRect(0, 0, 836, 470.5);
  sp.drawImage(image, 0, 0, 836, 470.5);
  const pixels = sp.getImageData(pLeft, pTop, stride, rows);
  const colors = new Uint32Array(pixels.data.buffer);
  const queue = new Uint32Array(colors.length);
  let end = 0;

  for (let y = 1; y < rows - 1; y++) {
    const rowOff = y * stride;
    for (let x = 1; x < stride - 1; x++) {
      const i = rowOff + x;
      const a = i * 4 + 3;
      if (mask[a] && !(mask[a - 4] && mask[a + 4] && mask[a - 4 * stride] && mask[a + 4 * stride])) {
        queue[end++] = i;
        mask[a] = 1;
      }
    }
  }
  const steps = [-1, 1, -stride, stride];
  for (let k = 0; k < end; k++) {
    const i = queue[k];
    const x = i % stride;
    const y = (i / stride) | 0;
    let sample = -1;
    for (const d of steps) {
      if ((d === -1 && x === 0) || (d === 1 && x === stride - 1) || (d === -stride && y === 0) || (d === stride && y === rows - 1)) continue;
      const j = i + d;
      if (!mask[j * 4 + 3]) sample = j;
      else if (mask[j * 4 + 3] !== 1) {
        mask[j * 4 + 3] = 1;
        queue[end++] = j;
      }
    }
    if (sample >= 0) {
      colors[i] = colors[sample];
      mask[i * 4 + 3] = 0;
    }
  }
  sp.putImageData(pixels, pLeft, pTop);

  // Draw sharp base lake and overlay feathered inpainted mask strictly inside Cidi + orb rims
  p.scale(scale, scale);
  p.drawImage(image, 0, 0, 836, 470.5);
  p.save();
  const maskClip = new Path2D(silhouette);
  for (const [x, y, r] of orbs) {
    maskClip.moveTo(x + r + 1, y);
    maskClip.arc(x, y, r + 1, 0, tau);
  }
  p.clip(maskClip);
  p.imageSmoothingEnabled = true;
  p.imageSmoothingQuality = "high";
  p.drawImage(scratch, 0, 0, scratch.width, scratch.height, 0, 0, 836, 470.5);
  p.restore();

  function crop(x: number, y: number, cw: number, ch: number, clip: Path2D) {
    const tile = document.createElement("canvas");
    tile.width = cw * scale;
    tile.height = ch * scale;
    const c = tile.getContext("2d")!;
    c.setTransform(scale, 0, 0, scale, -x * scale, -y * scale);
    c.clip(clip);
    c.drawImage(image, 0, 0, 836, 470.5);
    return tile;
  }

  const figure = crop(510, 130, 204, 226, cidi);
  const bubbles = orbs.map(([x, y, r]) => {
    const disk = new Path2D();
    disk.arc(x, y, r + 0.5, 0, tau);
    return crop(x - r - 1, y - r - 1, 2 * r + 2, 2 * r + 2, disk);
  });

  function place(node: HTMLElement, name: string, x: number, y: number, width: number, height: number) {
    node.className = name;
    Object.assign(node.style, {
      left: (x / 836) * 100 + "%",
      top: (y / 470.5) * 100 + "%",
      width: (width / 836) * 100 + "%",
      height: (height / 470.5) * 100 + "%",
    });
    stage.append(node);
    return node;
  }

  place(plate, "lake-base", 0, 0, 836, 470.5);

  // Bake vertical alpha feather directly into 3 water-ripple strips so the GPU composites plain textures
  // without creating 6 live CSS mask-image render surfaces every frame.
  for (let i = 0; i < 3; i++) {
    const y = 329 + i * 40;
    const strip = document.createElement("canvas");
    strip.width = 812 * scale;
    strip.height = 42 * scale;
    const sc = strip.getContext("2d")!;
    sc.drawImage(plate, 12 * scale, y * scale, strip.width, strip.height, 0, 0, strip.width, strip.height);
    sc.globalCompositeOperation = "destination-in";
    const fade = sc.createLinearGradient(0, 0, 0, strip.height);
    fade.addColorStop(0, "transparent");
    fade.addColorStop(0.32, "#000");
    fade.addColorStop(0.68, "#000");
    fade.addColorStop(1, "transparent");
    sc.fillStyle = fade;
    sc.fillRect(0, 0, strip.width, strip.height);
    place(strip, "lake-ripple", 12, y, 812, 42);
    strip.style.animationDelay = -i * 1.12 + "s";
  }

  for (let i = 0; i < 3; i++) {
    place(document.createElement("i"), "lake-ring", 512, 328, 180, 36).style.animationDelay = -i * 0.9 + "s";
  }
  bubbles.forEach((node, i) => {
    const [x, y, r] = orbs[i];
    place(node, "lake-orb", x - r - 1, y - r - 1, r * 2 + 2, r * 2 + 2).style.animationDelay = -i * 1.32 + "s";
  });
  for (let i = 0; i < 9; i++) {
    const d = 8 + ((i * 7) % 24);
    const bubble = place(document.createElement("i"), "lake-pearl", 420 + ((i * 107) % 370), 352, d, d);
    bubble.style.animationDelay = -i * 1.73 + "s";
    bubble.style.animationDuration = 8 + i * 0.45 + "s";
  }
  const body = place(document.createElement("div"), "lake-body", 510, 130, 204, 226);
  body.append(figure);
  const eyes = document.createElement("canvas");
  eyes.width = 100 * scale;
  eyes.height = 62 * scale;
  const brush = eyes.getContext("2d")!;
  brush.scale(scale, scale);
  for (const [x, y] of [[25, 36], [77, 26]]) {
    brush.save();
    brush.translate(x, y);
    brush.rotate(-0.23);
    brush.fillStyle = "#00e8ec";
    brush.beginPath();
    brush.ellipse(0, 0, 12, 17, 0, 0, tau);
    brush.fill();
    brush.lineWidth = 4;
    brush.lineCap = "round";
    brush.strokeStyle = "#062859";
    brush.beginPath();
    brush.moveTo(-8, 2);
    brush.quadraticCurveTo(0, -10, 8, 2);
    brush.stroke();
    brush.restore();
  }
  eyes.className = "lake-eyes";
  body.append(eyes);
}
