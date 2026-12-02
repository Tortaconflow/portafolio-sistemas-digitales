import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { fileURLToPath } from "node:url";
import { KnowledgePage, StaticHome } from "./src/KnowledgePage.tsx";
import { EDUCATION_ARTICLES } from "./src/education.ts";
import { content, isWebUrl, releaseIssues } from "./src/content.ts";
import { AdvisorPage } from "./src/advisor/AdvisorPage.tsx";
import { ComunidadPage } from "./src/ComunidadPage.tsx";
import { CatalogPage, MissionPage, RoutePage } from "./src/ComunidadPaginas.tsx";
import {
  CATALOG_PATH,
  COMMUNITY_MISSIONS,
  communityMissionIssues,
  missionNumber,
  missionPath,
  routePath,
} from "./src/comunidad-misiones.ts";
import { LabIndexPage, LabMissionPage } from "./src/laboratorio/LabMission.tsx";
import { LAB_INDEX_PATH, labMissionIssues, labPath } from "./src/laboratorio/bloques.ts";
import { LAB_MISSIONS } from "./src/laboratorio/mision-likes.ts";
import { verifiedResources } from "./src/comunidad-recursos.ts";
import {
  COMMUNITY_PAGE,
  COMMUNITY_ROUTES,
  communityRouteIssues,
} from "./src/comunidad.ts";
import { communityResourceIssues } from "./src/comunidad-recursos.ts";
const escapeHtml = (s: string) =>
  s.replace(
    /[&<>"']/g,
    (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[
        c
      ]!,
  );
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
        // comunidad.css y la mejora progresiva (misiones, avance local, guardados, sin conexión).
        this.emitFile({
          type: "chunk",
          id: fileURLToPath(new URL("./src/comunidad-entry.ts", import.meta.url)),
          name: "comunidad",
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
          .replace("<!-- SEO_CONTENT -->", tags)
          .replace(
            '<div id="root"></div>',
            `<div id="root">${renderToStaticMarkup(createElement(StaticHome))}</div>`,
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
        // Cada guía invita a practicar en su misión. Mientras dura el experimento A/B, enlaza a la
        // versión pública (A); la versión del laboratorio (B) no se enlaza desde el sitio.
        const practiceFor = (slug?: string) => {
          const mission = COMMUNITY_MISSIONS.find((m) => m.guideSlug === slug);
          if (!mission) return undefined;
          return {
            missionHref: missionPath(mission),
            missionLabel: `misión ${missionNumber(mission)}, «${mission.title}»`,
            minutes: mission.minutes,
          };
        };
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
            source: `<!doctype html><html lang="es-MX"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#244C3B"><title>${escapeHtml(title)}</title><meta name="description" content="${escapeHtml(description)}"><meta name="robots" content="${ready ? "index, follow" : "noindex, nofollow"}"><link rel="canonical" href="${escapeHtml(url)}"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="icon" type="image/png" sizes="48x48" href="/brand/favicon/favicon-48.png"><link rel="icon" type="image/png" sizes="32x32" href="/brand/favicon/favicon-32.png"><link rel="apple-touch-icon" sizes="180x180" href="/brand/favicon/apple-touch-icon.png"><meta property="og:title" content="${escapeHtml(title)}"><meta property="og:description" content="${escapeHtml(description)}"><meta property="og:url" content="${escapeHtml(url)}"><meta property="og:type" content="${page.article ? "article" : "website"}"><meta property="og:locale" content="es_MX"><meta property="og:image" content="${escapeHtml(domain + content.seo.image)}"><meta name="twitter:card" content="summary_large_image">${cssFiles.map((css) => `<link rel="stylesheet" href="/${css.fileName}">`).join("")}<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, "\\u003c")}</script><script async src="https://www.googletagmanager.com/gtag/js?id=G-LEJB4DR0KC"></script><script>window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-LEJB4DR0KC');</script><script type="module" src="/${editorialScript.fileName}"></script></head><body class="knowledge-page">${renderToStaticMarkup(createElement(KnowledgePage, { article: page.article, practice: practiceFor(page.article?.slug) }))}</body></html>`,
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
          source: `<!doctype html><html lang="es-MX"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#244C3B"><title>${escapeHtml(content.advisor.title)}</title><meta name="description" content="${escapeHtml(content.advisor.description)}"><meta name="robots" content="${ready ? "index, follow" : "noindex, nofollow"}"><link rel="canonical" href="${escapeHtml(advisorUrl)}"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="icon" type="image/png" sizes="32x32" href="/brand/favicon/favicon-32.png"><link rel="apple-touch-icon" sizes="180x180" href="/brand/favicon/apple-touch-icon.png"><meta property="og:title" content="${escapeHtml(content.advisor.title)}"><meta property="og:description" content="${escapeHtml(content.advisor.description)}"><meta property="og:url" content="${escapeHtml(advisorUrl)}"><meta property="og:type" content="website"><meta property="og:locale" content="es_MX"><meta property="og:image" content="${escapeHtml(domain + content.seo.image)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escapeHtml(content.advisor.title)}"><meta name="twitter:description" content="${escapeHtml(content.advisor.description)}"><meta name="twitter:image" content="${escapeHtml(domain + content.seo.image)}">${advisorCss.map((css) => `<link rel="stylesheet" href="/${css.fileName}">`).join("")}<script type="application/ld+json">${JSON.stringify(advisorSchema).replace(/</g, "\\u003c")}</script><script type="module" src="/${advisorScript.fileName}"></script></head><body class="knowledge-page advisor-page">${renderToStaticMarkup(createElement(AdvisorPage))}</body></html>`,
        });
        const communityIssues = [
          ...communityRouteIssues(),
          ...communityResourceIssues(),
          ...communityMissionIssues(),
          ...LAB_MISSIONS.flatMap((mission) =>
            labMissionIssues(mission, {
              missions: COMMUNITY_MISSIONS.map((m) => m.id),
              guides: EDUCATION_ARTICLES.map((a) => a.slug),
              courses: verifiedResources().map((r) => r.id),
            }),
          ),
        ];
        if (communityIssues.length)
          throw new Error(`Comunidad: ${communityIssues.join("; ")}`);
        const communityUrl = domain + COMMUNITY_PAGE.path;
        const communityCrumb = { "@type": "ListItem", position: 2, name: COMMUNITY_PAGE.name, item: communityUrl };
        const homeCrumb = { "@type": "ListItem", position: 1, name: "Inicio", item: `${domain}/` };
        const communityPages: {
          path: string;
          title: string;
          description: string;
          node: ReturnType<typeof createElement>;
          schema: Record<string, unknown>;
          /** Versión B del laboratorio: no se indexa ni entra al sitemap mientras dura el experimento. */
          experimental?: boolean;
        }[] = [
          {
            path: COMMUNITY_PAGE.path,
            title: COMMUNITY_PAGE.title,
            description: COMMUNITY_PAGE.description,
            node: createElement(ComunidadPage),
            schema: {
              "@type": "CollectionPage",
              "@id": `${communityUrl}#collection`,
              name: COMMUNITY_PAGE.name,
              description: COMMUNITY_PAGE.description,
              url: communityUrl,
              inLanguage: "es-MX",
              isAccessibleForFree: true,
              mainEntity: {
                "@type": "ItemList",
                itemListElement: COMMUNITY_ROUTES.map((route, index) => ({
                  "@type": "ListItem",
                  position: index + 1,
                  name: route.title,
                  url: domain + routePath(route.id),
                })),
              },
            },
          },
          ...COMMUNITY_ROUTES.map((route) => ({
            path: routePath(route.id),
            title: `${route.intent}: ruta gratuita | CÍDIKS Comunidad`,
            description: route.benefit,
            node: createElement(RoutePage, { route }),
            schema: {
              "@type": "Course",
              name: route.title,
              description: route.benefit,
              url: domain + routePath(route.id),
              inLanguage: "es-MX",
              isAccessibleForFree: true,
              educationalLevel: "Inicial",
              provider: { "@type": "Organization", name: "CÍDIKS", url: domain },
            },
          })),
          ...COMMUNITY_MISSIONS.map((mission) => ({
            path: missionPath(mission),
            title: `Misión ${missionNumber(mission)}: ${mission.title} | CÍDIKS Comunidad`,
            description: `${mission.hook} Una misión de ${mission.minutes} minutos, gratuita y sin registro.`,
            node: createElement(MissionPage, { mission }),
            schema: {
              "@type": "LearningResource",
              name: mission.title,
              description: mission.hook,
              url: domain + missionPath(mission),
              inLanguage: "es-MX",
              isAccessibleForFree: true,
              learningResourceType: "Interactive exercise",
              timeRequired: `PT${mission.minutes}M`,
              teaches: mission.skill,
            },
          })),
          {
            path: CATALOG_PATH,
            title: "Cursos gratuitos para emprendedores | CÍDIKS Comunidad",
            description:
              "Cursos gratuitos en español de instituciones reconocidas, con sus condiciones de gratuidad y de certificado explicadas con claridad.",
            node: createElement(CatalogPage),
            schema: {
              "@type": "CollectionPage",
              name: "Cursos gratuitos para emprendedores",
              url: domain + CATALOG_PATH,
              inLanguage: "es-MX",
            },
          },
          {
            path: LAB_INDEX_PATH,
            title: "Laboratorio de aprendizaje (experimental) | CÍDIKS Comunidad",
            description: "Versión experimental de las misiones de CÍDIKS Aprende, en prueba con personas reales.",
            node: createElement(LabIndexPage, { missions: LAB_MISSIONS }),
            schema: { "@type": "WebPage", name: "Laboratorio de aprendizaje", url: domain + LAB_INDEX_PATH, inLanguage: "es-MX" },
            experimental: true,
          },
          ...LAB_MISSIONS.map((mission) => ({
            path: labPath(mission),
            title: `${mission.title} · Laboratorio | CÍDIKS Comunidad`,
            description: "Misión experimental: escena, decisión con consecuencias, recorrido de compra, comparación y reto práctico.",
            node: createElement(LabMissionPage, { mission }),
            schema: {
              "@type": "LearningResource",
              name: mission.title,
              url: domain + labPath(mission),
              inLanguage: "es-MX",
              isAccessibleForFree: true,
              learningResourceType: "Interactive simulation",
              timeRequired: `PT${mission.minutes}M`,
            },
            experimental: true,
          })),
        ];
        for (const page of communityPages) {
          const url = domain + page.path;
          const crumbs =
            page.path === COMMUNITY_PAGE.path
              ? [homeCrumb, communityCrumb]
              : [homeCrumb, communityCrumb, { "@type": "ListItem", position: 3, name: page.title.split(" | ")[0], item: url }];
          const schema = {
            "@context": "https://schema.org",
            "@graph": [page.schema, { "@type": "BreadcrumbList", itemListElement: crumbs }],
          };
          this.emitFile({
            type: "asset",
            fileName: page.path.slice(1) + "index.html",
            source: `<!doctype html><html lang="es-MX"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#244C3B"><title>${escapeHtml(page.title)}</title><meta name="description" content="${escapeHtml(page.description)}"><meta name="robots" content="${ready && !page.experimental ? "index, follow" : "noindex, nofollow"}"><link rel="canonical" href="${escapeHtml(url)}"><link rel="icon" type="image/svg+xml" href="/favicon.svg"><link rel="icon" type="image/png" sizes="48x48" href="/brand/favicon/favicon-48.png"><link rel="icon" type="image/png" sizes="32x32" href="/brand/favicon/favicon-32.png"><link rel="apple-touch-icon" sizes="180x180" href="/brand/favicon/apple-touch-icon.png"><meta property="og:title" content="${escapeHtml(page.title)}"><meta property="og:description" content="${escapeHtml(page.description)}"><meta property="og:url" content="${escapeHtml(url)}"><meta property="og:type" content="website"><meta property="og:locale" content="es_MX"><meta property="og:image" content="${escapeHtml(domain + content.seo.image)}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="${escapeHtml(page.title)}"><meta name="twitter:description" content="${escapeHtml(page.description)}"><meta name="twitter:image" content="${escapeHtml(domain + content.seo.image)}">${[...cssFiles, ...communityStyles].map((css) => `<link rel="stylesheet" href="/${css.fileName}">`).join("")}<script type="application/ld+json">${JSON.stringify(schema).replace(/</g, "\\u003c")}</script><script type="module" src="/${communityScript.fileName}"></script></head><body class="knowledge-page community-page">${renderToStaticMarkup(page.node)}</body></html>`,
          });
        }
        this.emitFile({
          type: "asset",
          fileName: "robots.txt",
          source: `User-agent: *\n${ready ? "Allow: /" : "Disallow: /"}\n${ready && domain ? `Sitemap: ${domain}/sitemap.xml\n` : ""}`,
        });
        if (ready && domain)
          this.emitFile({
            type: "asset",
            fileName: "sitemap.xml",
            source: `<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${["/", ...pages.map((page) => page.path), content.advisor.path, ...communityPages.filter((page) => !page.experimental).map((page) => page.path)].map((path) => `<url><loc>${escapeHtml(domain + path)}</loc><lastmod>${path === content.advisor.path ? "2026-10-10" : path.startsWith(COMMUNITY_PAGE.path) ? COMMUNITY_PAGE.lastmod : lastmod}</lastmod></url>`).join("")}</urlset>`,
          });
      },
    },
  ],
  build: { sourcemap: false },
});
