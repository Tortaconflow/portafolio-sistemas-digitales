import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { createElement } from "react";
import { renderToStaticMarkup, renderToString } from "react-dom/server";
import { fileURLToPath } from "node:url";
import { KnowledgePage } from "./src/KnowledgePage.tsx";
import { StaticHome } from "./src/StaticHome.tsx";
import { EDUCATION_ARTICLES } from "./src/education.ts";
import { content, isWebUrl, releaseIssues } from "./src/content.ts";
import { NotFoundPage, PRIVACY_PAGE, PrivacyPage } from "./src/PrivacyPage.tsx";
import { AdvisorPage } from "./src/advisor/AdvisorPage.tsx";
import { ComunidadPage } from "./src/ComunidadPage.tsx";
import {
  COMMUNITY_PAGE,
  COMMUNITY_ROUTES,
  communityRouteIssues,
} from "./src/comunidad.ts";
import { communityResourceIssues } from "./src/comunidad-recursos.ts";
import { renderOriginsDocument } from "./src/origins/template.ts";
const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
const socialTags = (title: string, description: string, url: string) =>
  `<meta property="og:title" content="${escapeHtml(title)}"><meta property="og:description" content="${escapeHtml(description)}"><meta property="og:url" content="${escapeHtml(url)}"><meta name="twitter:title" content="${escapeHtml(title)}"><meta name="twitter:description" content="${escapeHtml(description)}">`;
export default defineConfig({
  plugins: [
    react(),
    {
      name: "content-seo",
      buildStart() {
        this.emitFile({
          type: "chunk",
          id: fileURLToPath(new URL("./src/advisor/entry.tsx", import.meta.url)),
          name: "advisor",
        });
        this.emitFile({
          type: "chunk",
          id: fileURLToPath(
            new URL("./src/editorial-entry.ts", import.meta.url),
          ),
          name: "editorial",
        });
        // Solo aporta comunidad.css; /comunidad/ no carga JavaScript.
        this.emitFile({
          type: "chunk",
          id: fileURLToPath(new URL("./src/comunidad-entry.ts", import.meta.url)),
          name: "comunidad",
        });
        this.emitFile({
          type: "chunk",
          id: fileURLToPath(new URL("./src/origins/entry.ts", import.meta.url)),
          name: "origins",
        });
      },
      transformIndexHtml(html) {
        const domain = isWebUrl(content.links.domain)
          ? new URL(content.links.domain).origin
          : "";
        const title = content.seo.title;
        const schema = {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "WebSite",
              "@id": `${domain}/#website`,
              url: domain,
              name: title,
              description: content.seo.description,
              inLanguage: "es-MX",
              publisher: {
                "@id": `${domain}/#organization`,
              },
            },
            {
              "@type": ["ProfessionalService", "LocalBusiness"],
              "@id": `${domain}/#organization`,
              name: "Cídiks · Reily Castro",
              url: domain,
              logo: `${domain}${content.brand.symbol}`,
              image: `${domain}${content.seo.image}`,
              description: content.seo.description,
              telephone: "+529541621210",
              priceRange: "$$",
              address: {
                "@type": "PostalAddress",
                addressLocality: "Oaxaca",
                addressRegion: "OAX",
                addressCountry: "MX",
              },
              founder: {
                "@type": "Person",
                name: "Reily Castro",
                jobTitle: "Diseño y desarrollo de soluciones digitales",
                url: domain,
                sameAs: [
                  "https://github.com/Tortaconflow",
                  "https://wa.me/529541621210",
                ],
              },
              knowsAbout: [
                "Desarrollo web",
                "Diseño web responsive",
                "Automatización de procesos",
                "Inteligencia artificial para negocios",
                "Educación digital para emprendedores",
                "Integración de sistemas y APIs",
              ],
              areaServed: [
                { "@type": "AdministrativeArea", name: "Oaxaca" },
                { "@type": "Country", name: "México" },
              ],
            },
          ],
        };
        const verification = content.seo.googleSiteVerification
          ? `\n      <meta name="google-site-verification" content="${escapeHtml(content.seo.googleSiteVerification)}" />`
          : "";
        const tags = `<title>${escapeHtml(title)}</title>${verification}
      <meta name="description" content="${escapeHtml(content.seo.description)}" />
      <meta name="robots" content="${content.seo.allowIndexing && !releaseIssues().length ? "index, follow" : "noindex, nofollow"}" />
      <meta property="og:title" content="${escapeHtml(title)}" />
      <meta property="og:description" content="${escapeHtml(content.seo.description)}" />
      <meta property="og:type" content="website" /><meta property="og:locale" content="es_MX" />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content="${escapeHtml(title)}" />
      <meta name="twitter:description" content="${escapeHtml(content.seo.description)}" />
      <meta name="twitter:image:alt" content="Cídiks · Reily Castro · Diseño web, automatización e IA aplicada" />
      <meta property="og:image:alt" content="Cídiks · Reily Castro · Diseño web, automatización e IA aplicada" />
      ${domain ? `<meta name="twitter:image" content="${escapeHtml(domain + content.seo.image)}" />` : ""}
      ${domain ? `<link rel="canonical" href="${escapeHtml(domain)}/" /><meta property="og:url" content="${escapeHtml(domain)}/" /><meta property="og:image" content="${escapeHtml(domain + content.seo.image)}" /><meta property="og:image:width" content="1200" /><meta property="og:image:height" content="630" />` : ""}
      <script type="application/ld+json">${JSON.stringify(schema).replace(/</g, "\\u003c")}</script>`;
        return html
          .replace("<!-- SEO_CONTENT -->", () => tags) // Función: "$$" en el texto no se interpreta como patrón.
          .replace(
            '<div id="root"></div>',
            () => `<div id="root">${renderToStaticMarkup(createElement(StaticHome))}</div>`,
          );
      },
      generateBundle(_options, bundle) {
        const domain = isWebUrl(content.links.domain)
          ? new URL(content.links.domain).origin
          : "";
        const ready = content.seo.allowIndexing && !releaseIssues().length;
        // CSS dependencies precede each entry's own styles. Loading every emitted
        // stylesheet can reorder the global cascade and change existing pages.
        const stylesFor = (entryFile: string) => {
          const visited = new Set<string>();
          const styles = new Set<string>();
          const visit = (file: string) => {
            if (visited.has(file)) return;
            visited.add(file);
            const chunk = bundle[file];
            if (!chunk || chunk.type !== "chunk") return;
            chunk.imports.forEach(visit);
            const metadata = (chunk as typeof chunk & {
              viteMetadata?: { importedCss: Set<string> };
            }).viteMetadata;
            metadata?.importedCss.forEach((css) => styles.add(css));
          };
          visit(entryFile);
          return [...styles].map((fileName) => ({ fileName }));
        };
        const homeScript = Object.values(bundle).find(
          (item) => item.type === "chunk" && item.isEntry && item.name === "index",
        );
        const cssFiles = homeScript ? stylesFor(homeScript.fileName) : [];
        const editorialScript = Object.values(bundle).find(
          (item) => item.type === "chunk" && item.name === "editorial",
        );
        const advisorScript = Object.values(bundle).find(
          (item) => item.type === "chunk" && item.name === "advisor",
        );
        if (!advisorScript) throw new Error("Advisor assets missing");
        const advisorCss = stylesFor(advisorScript.fileName);
        const communityScript = Object.values(bundle).find(
          (item) => item.type === "chunk" && item.name === "comunidad",
        );
        const communityStyles = communityScript
          ? stylesFor(communityScript.fileName)
          : [];
        if (!communityScript || !communityStyles.length)
          throw new Error("Community assets missing");
        const originsScript = Object.values(bundle).find(
          (item) => item.type === "chunk" && item.isEntry && item.name === "origins",
        );
        const originsCss = originsScript
          ? stylesFor(originsScript.fileName)
          : [];
        if (!originsScript || !originsCss.length)
          throw new Error("Origins assets missing");
        for (const [fileName, asset] of Object.entries(bundle)) {
          if (asset.type === "asset" && /(?:^|\/)origins-[^/]+\.css$/.test(fileName)) {
            const text =
              typeof asset.source === "string"
                ? asset.source
                : Buffer.from(asset.source).toString("utf8");
            asset.source = text.replace(
              /url\((["']?)\/origins\/plates\//g,
              "url($1../origins/plates/",
            );
          }
        }
        // Sin esto el navegador descubre cada módulo hasta leer el anterior.
        const communityModules = new Set<string>();
        const collectModules = (file: string) => {
          const chunk = bundle[file];
          if (chunk?.type !== "chunk") return;
          for (const name of chunk.imports) if (!communityModules.has(name)) { communityModules.add(name); collectModules(name); }
        };
        collectModules(communityScript.fileName);
        if (!editorialScript || !cssFiles.length)
          throw new Error("Editorial assets missing");
        const pages = [
          { path: "/conocimiento/", article: undefined },
          ...EDUCATION_ARTICLES.map((article) => ({
            path: `/conocimiento/${article.slug}/`,
            article,
          })),
        ];
        const lastmod = "2026-10-04";
        for (const page of pages) {
          const title = page.article
            ? `${page.article.title} | CÍDIKS`
            : "Guías y Criterios sobre Soluciones Digitales | CÍDIKS";
          const description =
            page.article?.tagline ||
            "Guías sobre digitalización, desarrollo web, automatización, identidad y seguridad para tomar decisiones con criterio.";
          const url = domain + page.path;
          const breadcrumbs = page.article
            ? {
                "@type": "BreadcrumbList",
                itemListElement: [
                  {
                    "@type": "ListItem",
                    position: 1,
                    name: "Inicio",
                    item: `${domain}/`,
                  },
                  {
                    "@type": "ListItem",
                    position: 2,
                    name: "Conocimiento",
                    item: `${domain}/conocimiento/`,
                  },
                  {
                    "@type": "ListItem",
                    position: 3,
                    name: page.article.title,
                    item: url,
                  },
                ],
              }
            : {
                "@type": "BreadcrumbList",
                itemListElement: [
                  {
                    "@type": "ListItem",
                    position: 1,
                    name: "Inicio",
                    item: `${domain}/`,
                  },
                  {
                    "@type": "ListItem",
                    position: 2,
                    name: "Conocimiento",
                    item: url,
                  },
                ],
              };
          const schema = page.article
            ? {
                "@context": "https://schema.org",
                "@graph": [
                  {
                    "@type": "Article",
                    "@id": `${url}#article`,
                    headline: page.article.title,
                    description,
                    url,
                    inLanguage: "es-MX",
                    datePublished: "2026-10-04T12:00:00Z",
                    dateModified: "2026-10-04T12:00:00Z",
                    image: domain + content.seo.image,
                    author: {
                      "@type": "Person",
                      name: content.owner.name,
                      url: domain + "/#sobre-mi",
                    },
                    publisher: {
                      "@type": "Organization",
                      name: "CÍDIKS",
                      url: domain,
                      logo: {
                        "@type": "ImageObject",
                        url: domain + content.brand.symbol,
                      },
                    },
                    mainEntityOfPage: url,
                  },
                  breadcrumbs,
                ],
              }
            : {
                "@context": "https://schema.org",
                "@graph": [
                  {
                    "@type": "CollectionPage",
                    "@id": `${url}#collection`,
                    name: title,
                    description,
                    url,
                    inLanguage: "es-MX",
                  },
                  breadcrumbs,
                ],
              };
          this.emitFile({
            type: "asset",
            fileName: page.path.slice(1) + "index.html",
            source: `<!doctype html><html lang="es-MX"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#244C3B"><title>${escapeHtml(title)}</title><meta name="description" content="${escapeHtml(description)}"><meta name="robots" content="${ready ? "index, follow" : "noindex, nofollow"}"><link rel="canonical" href="${escapeHtml(url)}"><link rel="icon" type="image/png" href="/brand/aero/icon.png"><meta property="og:type" content="${page.article ? "article" : "website"}">${socialTags(title, description, url)}<meta property="og:locale" content="es_MX"><meta property="og:image" content="${escapeHtml(domain + content.seo.image)}"><meta name="twitter:card" content="summary_large_image">${cssFiles.map((css) => `<link rel="stylesheet" href="/${css.fileName}">`).join("")}<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, "\\u003c")}</script><script async src="https://www.googletagmanager.com/gtag/js?id=G-LEJB4DR0KC"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-LEJB4DR0KC');</script><script type="module" src="/${editorialScript.fileName}"></script></head><body class="knowledge-page">${renderToStaticMarkup(createElement(KnowledgePage, { article: page.article }))}</body></html>`,
          });
        }
        const advisorUrl = domain + content.advisor.path;
        const advisorSchema = {
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: content.advisor.name,
          description: content.advisor.description,
          url: advisorUrl,
          inLanguage: "es-MX",
        };
        this.emitFile({
          type: "asset",
          fileName: content.advisor.path.slice(1) + "index.html",
          source: `<!doctype html><html lang="es-MX"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#244C3B"><title>${escapeHtml(content.advisor.title)}</title><meta name="description" content="${escapeHtml(content.advisor.description)}"><meta name="robots" content="${ready ? "index, follow" : "noindex, nofollow"}"><link rel="canonical" href="${escapeHtml(advisorUrl)}"><link rel="icon" type="image/png" href="/brand/aero/icon.png"><meta property="og:type" content="website"><meta property="og:title" content="${escapeHtml(content.advisor.title)}"><meta property="og:description" content="${escapeHtml(content.advisor.description)}"><meta property="og:url" content="${escapeHtml(advisorUrl)}"><meta property="og:locale" content="es_MX"><meta property="og:image" content="${escapeHtml(domain + content.seo.image)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escapeHtml(content.advisor.title)}"><meta name="twitter:description" content="${escapeHtml(content.advisor.description)}"><meta name="twitter:image" content="${escapeHtml(domain + content.seo.image)}">${advisorCss.map((css) => `<link rel="stylesheet" href="/${css.fileName}">`).join("")}<script type="application/ld+json">${JSON.stringify(advisorSchema).replace(/</g, "\\u003c")}</script><script type="module" src="/${advisorScript.fileName}"></script></head><body class="knowledge-page advisor-page">${renderToStaticMarkup(createElement(AdvisorPage))}</body></html>`,
        });
        const communityIssues = [
          ...communityRouteIssues(),
          ...communityResourceIssues(),
        ];
        if (communityIssues.length)
          throw new Error(`Comunidad: ${communityIssues.join("; ")}`);
        const communityUrl = domain + COMMUNITY_PAGE.path;
        const communitySchema = {
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "CollectionPage",
              "@id": `${communityUrl}#collection`,
              name: COMMUNITY_PAGE.name,
              description: COMMUNITY_PAGE.description,
              url: communityUrl,
              inLanguage: "es-MX",
              mainEntity: {
                "@type": "ItemList",
                itemListElement: COMMUNITY_ROUTES.map((route, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  name: route.title,
                  url: `${communityUrl}#${route.id}`,
                })),
              },
            },
            {
              "@type": "BreadcrumbList",
              itemListElement: [
                { "@type": "ListItem", position: 1, name: "Inicio", item: `${domain}/` },
                { "@type": "ListItem", position: 2, name: COMMUNITY_PAGE.name, item: communityUrl },
              ],
            },
          ],
        };
        this.emitFile({
          type: "asset",
          fileName: COMMUNITY_PAGE.path.slice(1) + "index.html",
          source: `<!doctype html><html lang="es-MX"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#133B2D"><title>${escapeHtml(COMMUNITY_PAGE.title)}</title><meta name="description" content="${escapeHtml(COMMUNITY_PAGE.description)}"><meta name="robots" content="${ready ? "index, follow" : "noindex, nofollow"}"><link rel="canonical" href="${escapeHtml(communityUrl)}"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="icon" type="image/png" sizes="48x48" href="/brand/favicon/favicon-48.png"><link rel="icon" type="image/png" sizes="32x32" href="/brand/favicon/favicon-32.png"><link rel="apple-touch-icon" sizes="180x180" href="/brand/favicon/apple-touch-icon.png"><meta property="og:title" content="${escapeHtml(COMMUNITY_PAGE.title)}"><meta property="og:description" content="${escapeHtml(COMMUNITY_PAGE.description)}"><meta property="og:url" content="${escapeHtml(communityUrl)}"><meta property="og:type" content="website"><meta property="og:locale" content="es_MX"><meta property="og:image" content="${escapeHtml(domain + content.seo.image)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escapeHtml(COMMUNITY_PAGE.title)}"><meta name="twitter:description" content="${escapeHtml(COMMUNITY_PAGE.description)}"><meta name="twitter:image" content="${escapeHtml(domain + content.seo.image)}">${[...cssFiles, ...communityStyles].map((css) => `<link rel="stylesheet" href="/${css.fileName}">`).join("")}${[...communityModules].map((file) => `<link rel="modulepreload" href="/${file}">`).join("")}<script type="application/ld+json">${JSON.stringify(communitySchema).replace(/</g, "\\u003c")}</script></head><body class="knowledge-page community-page"><div id="comunidad-root">${renderToString(createElement(ComunidadPage))}</div><script type="module" async src="/${communityScript.fileName}"></script></body></html>`,
        });
        // Páginas sencillas sin JavaScript: aviso de privacidad y error 404 (ver ErrorDocument en .htaccess).
        const plainPage = (head: string, body: string) =>
          `<!doctype html><html lang="es-MX"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#244C3B"><link rel="icon" type="image/png" href="/brand/aero/icon.png">${head}${cssFiles.map((css) => `<link rel="stylesheet" href="/${css.fileName}">`).join("")}</head><body class="knowledge-page plain-page">${body}</body></html>`;
        const privacyUrl = domain + PRIVACY_PAGE.path;
        const privacyImage = domain ? escapeHtml(domain + content.seo.image) : "";
        this.emitFile({
          type: "asset",
          fileName: PRIVACY_PAGE.path.slice(1) + "index.html",
          source: plainPage(
            `<title>${escapeHtml(PRIVACY_PAGE.title)}</title><meta name="description" content="${escapeHtml(PRIVACY_PAGE.description)}"><meta name="robots" content="${ready ? "index, follow" : "noindex, nofollow"}"><link rel="canonical" href="${escapeHtml(privacyUrl)}"><meta property="og:type" content="website"><meta property="og:locale" content="es_MX">${socialTags(PRIVACY_PAGE.title, PRIVACY_PAGE.description, privacyUrl)}<meta name="twitter:card" content="summary_large_image">${privacyImage ? `<meta property="og:image" content="${privacyImage}"><meta name="twitter:image" content="${privacyImage}">` : ""}`,
            renderToStaticMarkup(createElement(PrivacyPage)),
          ),
        });
        this.emitFile({
          type: "asset",
          fileName: "404.html",
          source: plainPage(
            '<title>Página no encontrada | CÍDIKS</title><meta name="robots" content="noindex">',
            renderToStaticMarkup(createElement(NotFoundPage)),
          ),
        });
        this.emitFile({
          type: "asset",
          fileName: "origins/index.html",
          source: renderOriginsDocument({
            jsSrc: "../" + originsScript.fileName,
            cssHrefs: originsCss.map((c) => "../" + c.fileName),
          }),
        });
        this.emitFile({
          type: "asset",
          fileName: "robots.txt",
          source: `User-agent: *\n${ready ? "Allow: /" : "Disallow: /"}\n${ready && domain ? `Sitemap: ${domain}/sitemap.xml\n` : ""}`,
        });
        if (ready && domain)
          this.emitFile({
            type: "asset",
            fileName: "sitemap.xml",
            source: `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${["/", ...pages.map((page) => page.path), content.advisor.path, COMMUNITY_PAGE.path, "/origins/", PRIVACY_PAGE.path].map((path) => `<url><loc>${escapeHtml(domain + path)}</loc><lastmod>${path === content.advisor.path ? "2026-10-10" : path === COMMUNITY_PAGE.path ? COMMUNITY_PAGE.lastmod : path === "/origins/" ? "2026-12-31" : path === PRIVACY_PAGE.path ? PRIVACY_PAGE.updated : lastmod}</lastmod></url>`).join("")}</urlset>`,
          });
      },
    },
  ],
  experimental: {
    renderBuiltUrl(_filename, { hostId, hostType }) {
      if (
        (hostType === "js" || hostType === "css") &&
        (hostId.includes("origins") ||
          hostId.includes("aldea-scene") ||
          hostId.includes("temple45"))
      ) {
        return { relative: true };
      }
      return undefined;
    },
  },
  build: {
    sourcemap: false,
    rolldownOptions: {
      output: {
        manualChunks(moduleId) {
          if (
            /[\\/]node_modules[\\/](?:react|react-dom|scheduler)[\\/]/.test(
              moduleId,
            )
          ) {
            return "vendor-react";
          }
          if (/[\\/]node_modules[\\/]three[\\/]/.test(moduleId)) {
            return "origins-three";
          }
        },
      },
    },
  },
});
