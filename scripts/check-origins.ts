import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import { join, resolve } from "node:path";
import { execSync } from "node:child_process";

interface MetricsFileEntry {
  bytes: number;
  sha256: string;
  resolution: number;
  quality: number;
}

interface MetricsV45 {
  files: Record<string, MetricsFileEntry>;
}

const EXPECTED_TEXTURES = [
  "v45_albedo_1024.webp",
  "v45_albedo_512.webp",
  "v45_normal_1024.webp",
  "v45_normal_512.webp",
  "v45_roughness_1024.webp",
  "v45_roughness_512.webp",
  "v45_ao_1024.webp",
  "v45_ao_512.webp",
] as const;

function sha256File(filePath: string): { sha256: string; bytes: number } {
  const buf = readFileSync(filePath);
  return {
    sha256: createHash("sha256").update(buf).digest("hex"),
    bytes: buf.length,
  };
}

function walkFiles(dir: string, out: string[] = []): string[] {
  if (!existsSync(dir)) return out;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(full, out);
    } else {
      out.push(full);
    }
  }
  return out;
}

function checkTextures(): void {
  const metricsPath = "public/origins/showcase/metrics_v45_pbr.json";
  assert.ok(existsSync(metricsPath), `Missing ${metricsPath}`);
  const metrics = JSON.parse(readFileSync(metricsPath, "utf8")) as MetricsV45;
  assert.ok(metrics.files && typeof metrics.files === "object", "metrics_v45_pbr.json missing files map");

  for (const fileName of EXPECTED_TEXTURES) {
    const expected = metrics.files[fileName];
    assert.ok(expected, `metrics_v45_pbr.json missing entry for ${fileName}`);

    for (const root of ["public/origins/textures", "dist/origins/textures"]) {
      const target = join(root, fileName);
      assert.ok(existsSync(target), `Missing texture: ${target}`);
      const actual = sha256File(target);
      assert.equal(
        actual.bytes,
        expected.bytes,
        `Byte size mismatch for ${target}: expected ${expected.bytes}, got ${actual.bytes}`,
      );
      assert.equal(
        actual.sha256,
        expected.sha256,
        `SHA256 mismatch for ${target}: expected ${expected.sha256}, got ${actual.sha256}`,
      );
    }
  }
}

function checkOriginsHtmlAndBundles(): void {
  const htmlPath = "dist/origins/index.html";
  assert.ok(existsSync(htmlPath), `Missing ${htmlPath} — run npm run build first`);
  const html = readFileSync(htmlPath, "utf8");

  assert.ok(!/<style[\s>]/i.test(html), "dist/origins/index.html must contain zero <style> tags");

  const scriptOpenTags = html.match(/<script\b[^>]*>/gi) ?? [];
  const fullScripts = [...html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
  assert.equal(
    fullScripts.length,
    scriptOpenTags.length,
    "dist/origins/index.html has unclosed <script> tags",
  );
  assert.ok(fullScripts.length >= 1, "dist/origins/index.html must link the origins module script");

  let linkedOriginsJs = false;
  for (const [, attrs, body] of fullScripts) {
    assert.equal(body.trim(), "", "dist/origins/index.html must have zero inline <script> bodies");
    const src = attrs.match(/\bsrc="([^"]+)"/i)?.[1];
    assert.ok(src, `Script tag in dist/origins/index.html missing src: ${attrs}`);
    assert.ok(
      src.startsWith("../assets/"),
      `Script src in dist/origins/index.html must be relative (../assets/): got ${src}`,
    );
    const resolved = resolve("dist/origins", src);
    assert.ok(existsSync(resolved), `Linked origins JS missing on disk: ${resolved}`);
    if (/^\.\.\/assets\/origins-[A-Za-z0-9_-]+\.js$/.test(src)) {
      linkedOriginsJs = true;
    }
  }
  assert.ok(linkedOriginsJs, "dist/origins/index.html must link ../assets/origins-*.js");

  const cssLinks = [...html.matchAll(/<link\b[^>]*rel="stylesheet"[^>]*>/gi)];
  assert.ok(cssLinks.length >= 1, "dist/origins/index.html must link at least one stylesheet");
  for (const [tag] of cssLinks) {
    const href = tag.match(/\bhref="([^"]+)"/i)?.[1];
    assert.ok(href, `Stylesheet link missing href: ${tag}`);
    assert.ok(
      href.startsWith("../assets/"),
      `Stylesheet href in dist/origins/index.html must be relative (../assets/): got ${href}`,
    );
    const resolved = resolve("dist/origins", href);
    assert.ok(existsSync(resolved), `Linked origins CSS missing on disk: ${resolved}`);
  }

  for (const match of html.matchAll(/\b(?:src|href)="([^"]+)"/gi)) {
    const ref = match[1];
    if (ref.startsWith("#") || ref.startsWith("data:") || ref.startsWith("http")) continue;
    assert.ok(
      ref.startsWith("./") || ref.startsWith("../"),
      `dist/origins/index.html must use relative asset paths (found "${ref}")`,
    );
    const cleanRef = ref.split("#")[0].split("?")[0];
    let target = resolve("dist/origins", cleanRef);
    if (cleanRef.endsWith("/")) {
      target = join(target, "index.html");
    }
    assert.ok(existsSync(target), `Relative reference in dist/origins/index.html missing: ${ref} -> ${target}`);
  }

  const assetFiles = readdirSync("dist/assets");
  const originsChunks = assetFiles.filter((f) =>
    /^(?:origins|origins-three|temple45|aldea-scene)-[A-Za-z0-9_-]+\.js$/.test(f),
  );
  assert.ok(
    originsChunks.some((f) => f.startsWith("origins-")),
    "Missing dist/assets/origins-*.js chunk",
  );
  for (const chunkFile of originsChunks) {
    const content = readFileSync(join("dist/assets", chunkFile), "utf8");
    assert.ok(
      !content.includes('"/assets/') && !content.includes("'/assets/"),
      `Chunk dist/assets/${chunkFile} contains root-anchored "/assets/" path (subpath portability broken)`,
    );
  }

  const originsCssFiles = assetFiles.filter((f) => /^origins-[A-Za-z0-9_-]+\.css$/.test(f));
  assert.ok(originsCssFiles.length >= 1, "Missing dist/assets/origins-*.css stylesheet");
  for (const cssFile of originsCssFiles) {
    const css = readFileSync(join("dist/assets", cssFile), "utf8");
    assert.ok(
      !css.includes("data:image"),
      `Stylesheet dist/assets/${cssFile} still contains embedded data:image base64`,
    );
    assert.ok(
      !/url\(\s*["']?\/(?:origins|assets)\//i.test(css) &&
        !css.includes('"/origins/') &&
        !css.includes("'/origins/") &&
        !css.includes('"/assets/') &&
        !css.includes("'/assets/"),
      `Stylesheet dist/assets/${cssFile} contains root-anchored /origins/ or /assets/ URL`,
    );
    for (const plateMatch of css.matchAll(/\.\.\/origins\/plates\/([A-Za-z0-9._-]+)/g)) {
      const plateFile = plateMatch[1];
      const distPlate = join("dist/origins/plates", plateFile);
      assert.ok(existsSync(distPlate), `Referenced origins plate missing in dist: ${distPlate}`);
      assert.ok(statSync(distPlate).size > 0, `Referenced origins plate is empty: ${distPlate}`);
    }
  }
}

function checkDistAssets(): void {
  const archivePath = "dist/origins/archive33.json";
  assert.ok(existsSync(archivePath), `Missing ${archivePath}`);
  const archiveSize = statSync(archivePath).size;
  assert.equal(
    archiveSize,
    22348435,
    `archive33.json size mismatch: expected 22348435, got ${archiveSize}`,
  );
  const archiveParsed = JSON.parse(readFileSync(archivePath, "utf8")) as unknown;
  assert.ok(
    Array.isArray(archiveParsed) &&
      archiveParsed.length === 2 &&
      typeof archiveParsed[0] === "string" &&
      typeof archiveParsed[1] === "object" &&
      archiveParsed[1] !== null,
    "dist/origins/archive33.json is not a valid [html, assets] tuple",
  );

  const originsDataPath = "dist/origins/origins-data.json";
  assert.ok(existsSync(originsDataPath), `Missing ${originsDataPath}`);
  const originsData = JSON.parse(readFileSync(originsDataPath, "utf8")) as {
    ORIGINS_AUDIO?: Record<string, unknown>;
    ORIGINS_REFUGES?: unknown;
  };
  assert.ok(
    originsData.ORIGINS_AUDIO &&
      typeof originsData.ORIGINS_AUDIO === "object" &&
      Object.keys(originsData.ORIGINS_AUDIO).length >= 2,
    "dist/origins/origins-data.json missing valid ORIGINS_AUDIO",
  );
  assert.ok(
    typeof originsData.ORIGINS_REFUGES === "string" && originsData.ORIGINS_REFUGES.length > 100,
    "dist/origins/origins-data.json missing valid ORIGINS_REFUGES",
  );

  const requiredFiles = [
    "dist/origins/showcase/cidiks_v45_pbr_showcase_v2.png",
    "dist/origins/showcase/cidiks_v45_pbr_ocaso_v2.jpg",
    "dist/origins/showcase/metrics_v45_pbr.json",
    "dist/projects/organic-aero/02-Kayak-A.webp",
    "dist/projects/organic-aero/02-Kayak-B.webp",
  ];
  for (const file of requiredFiles) {
    assert.ok(existsSync(file), `Missing required dist asset: ${file}`);
    assert.ok(statSync(file).size > 0, `Empty required dist asset: ${file}`);
  }
  JSON.parse(readFileSync("dist/origins/showcase/metrics_v45_pbr.json", "utf8"));
  assert.ok(
    readFileSync("dist/origins/showcase/metrics_v45_pbr.json", "utf8") ===
      readFileSync("public/origins/showcase/metrics_v45_pbr.json", "utf8"),
    "dist/origins/showcase/metrics_v45_pbr.json differs from public/",
  );
}

function checkSitemapAndHtaccess(): void {
  if (existsSync("dist/sitemap.xml")) {
    const sitemap = readFileSync("dist/sitemap.xml", "utf8");
    assert.ok(sitemap.includes("/origins/"), "dist/sitemap.xml does not include /origins/");
  }

  const htaccess = readFileSync("public/.htaccess", "utf8");
  const firstCsp = htaccess.match(/Header always set Content-Security-Policy "([^"]+)"/)?.[1];
  assert.ok(firstCsp, "Root Content-Security-Policy missing from public/.htaccess");
  assert.ok(
    firstCsp.includes("https://www.googletagmanager.com") && !firstCsp.includes("script-src 'self' 'unsafe-inline'"),
    "First root Content-Security-Policy in public/.htaccess was unexpectedly altered",
  );

  const originsBlock = htaccess.match(
    /<If "%\{REQUEST_URI\} =~ m#\^\/origins\/#">([\s\S]*?)<\/If>/,
  )?.[1];
  assert.ok(originsBlock, 'Missing <If "%{REQUEST_URI} =~ m#^/origins/#"> block in public/.htaccess');
  const originsCsp = originsBlock.match(/Header always set Content-Security-Policy "([^"]+)"/)?.[1];
  assert.ok(originsCsp, "Missing Header always set Content-Security-Policy inside /origins/ block");
  assert.ok(originsCsp.includes("frame-src 'self' data: blob:"), "/origins/ CSP missing frame-src 'self' data: blob:");
  assert.ok(originsCsp.includes("script-src 'self' 'unsafe-inline'"), "/origins/ CSP missing script-src 'self' 'unsafe-inline'");
  assert.ok(originsCsp.includes("style-src 'self' 'unsafe-inline'"), "/origins/ CSP missing style-src 'self' 'unsafe-inline'");

  if (existsSync("dist/.htaccess")) {
    assert.equal(
      readFileSync("dist/.htaccess", "utf8"),
      htaccess,
      "dist/.htaccess differs from public/.htaccess",
    );
  }
}

function checkNoStrayFiles(): void {
  const forbiddenExt = /\.(?:zip|bak|tmp|orig|rej)$/i;
  const dirsToScan = ["public", "src", "dist"];
  const offenders: string[] = [];

  for (const dir of dirsToScan) {
    for (const file of walkFiles(dir)) {
      if (forbiddenExt.test(file) || file.endsWith("~")) {
        offenders.push(file);
      }
    }
  }

  try {
    const gitStatus = execSync("git status --porcelain", { encoding: "utf8" });
    for (const line of gitStatus.split(/\r?\n/)) {
      if (!line.trim()) continue;
      const entry = line.slice(3).trim();
      if (forbiddenExt.test(entry) || entry.endsWith("~") || /^deliverables[\\/]/i.test(entry)) {
        offenders.push(`git:${entry}`);
      }
    }
  } catch {
    // Ignore if git is unavailable in isolated build context
  }

  assert.deepEqual(offenders, [], `Stray/forbidden files detected: ${offenders.join(", ")}`);
}

checkTextures();
checkOriginsHtmlAndBundles();
checkDistAssets();
checkSitemapAndHtaccess();
checkNoStrayFiles();

console.log(
  "OK: Origins V45 PBR texture SHA256/bytes (public & dist), relative subpath portability, archive33/origins-data/showcase/kayak assets, .htaccess CSP, sitemap, and clean tree verified.",
);
