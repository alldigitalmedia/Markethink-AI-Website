import { insightPosts } from "../data/blogPosts";
import { allSpanishInsightPosts as spanishInsightPosts } from "../data/blogPostsEsAll";
import { getMarkdownBlogPosts } from "../data/blogMarkdown";

export const prerender = true;

const siteUrl = "https://markethink.ai";
const releaseDate = "2026-08-25";
const spanishCoreReleaseDate = "2026-09-15";
const spanishParityReleaseDate = "2026-12-15";
const sprintUpdateDate = "2026-12-16";

const retiredBlogSlugs = new Set([
  "consistent-marketing-beats-chasing-ai-tools",
  "brand-memory-feedback-approved-campaigns",
]);

type AlternateSet = {
  en: string;
  es: string;
};

type SitemapPage = {
  path: string;
  priority: string;
  changefreq: string;
  lastmod?: string;
  alternates?: AlternateSet;
};

const staticPages: SitemapPage[] = [
  {
    path: "/marketing-ideas/ai-seo-content-engine/",
    priority: "0.7",
    changefreq: "monthly",
    lastmod: sprintUpdateDate,
    alternates: { en: "/marketing-ideas/ai-seo-content-engine/", es: "/es/ideas-de-marketing/motor-de-contenido-seo-con-ia/" },
  },
  {
    path: "/es/ideas-de-marketing/motor-de-contenido-seo-con-ia/",
    priority: "0.7",
    changefreq: "monthly",
    lastmod: sprintUpdateDate,
    alternates: { en: "/marketing-ideas/ai-seo-content-engine/", es: "/es/ideas-de-marketing/motor-de-contenido-seo-con-ia/" },
  },
  {
    path: "/integrations/google-ads/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: "2026-12-22",
    alternates: { en: "/integrations/google-ads/", es: "/es/integraciones/google-ads/" },
  },
  {
    path: "/es/integraciones/google-ads/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: "2026-12-22",
    alternates: { en: "/integrations/google-ads/", es: "/es/integraciones/google-ads/" },
  },
  {
    path: "/pricing/",
    priority: "0.9",
    changefreq: "monthly",
    lastmod: "2026-12-31",
  },
  {
    path: "/compare/best-ai-marketing-agencies-for-small-businesses/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: "2026-12-31",
  },
  {
    path: "/compare/markethink-vs-webfx/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: "2026-12-31",
  },
  {
    path: "/compare/markethink-vs-marketengine/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: "2026-12-31",
  },
  {
    path: "/compare/alternatives-to-diy-ai-marketing-tools/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: "2026-12-31",
  },
  {
    path: "/compare/best-aeo-and-ai-seo-agencies/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: "2026-12-22",
    alternates: { en: "/compare/best-aeo-and-ai-seo-agencies/", es: "/es/comparar/mejores-agencias-aeo-y-seo-ia/" },
  },
  {
    path: "/es/comparar/mejores-agencias-aeo-y-seo-ia/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: "2026-12-22",
    alternates: { en: "/compare/best-aeo-and-ai-seo-agencies/", es: "/es/comparar/mejores-agencias-aeo-y-seo-ia/" },
  },
  {
    path: "/compare/fractional-marketing-team-vs-ai-marketing-agency/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: "2026-12-22",
    alternates: { en: "/compare/fractional-marketing-team-vs-ai-marketing-agency/", es: "/es/comparar/equipo-de-marketing-fraccional-vs-agencia-de-marketing-con-ia/" },
  },
  {
    path: "/es/comparar/equipo-de-marketing-fraccional-vs-agencia-de-marketing-con-ia/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: "2026-12-22",
    alternates: { en: "/compare/fractional-marketing-team-vs-ai-marketing-agency/", es: "/es/comparar/equipo-de-marketing-fraccional-vs-agencia-de-marketing-con-ia/" },
  },
  {
    path: "/compare/alternatives-to-a-marketing-agency/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: "2026-12-22",
    alternates: { en: "/compare/alternatives-to-a-marketing-agency/", es: "/es/comparar/alternativas-a-una-agencia-de-marketing/" },
  },
  {
    path: "/es/comparar/alternativas-a-una-agencia-de-marketing/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: "2026-12-22",
    alternates: { en: "/compare/alternatives-to-a-marketing-agency/", es: "/es/comparar/alternativas-a-una-agencia-de-marketing/" },
  },
  {
    path: "/compare/markethink-vs-freelancer/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: "2026-12-10",
    alternates: { en: "/compare/markethink-vs-freelancer/", es: "/es/comparar/markethink-vs-freelancer/" },
  },
  {
    path: "/es/comparar/markethink-vs-freelancer/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: spanishParityReleaseDate,
    alternates: { en: "/compare/markethink-vs-freelancer/", es: "/es/comparar/markethink-vs-freelancer/" },
  },
  {
    path: "/docs/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: sprintUpdateDate,
    alternates: { en: "/docs/", es: "/es/docs/" },
  },
  {
    path: "/es/docs/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: sprintUpdateDate,
    alternates: { en: "/docs/", es: "/es/docs/" },
  },
  {
    path: "/docs/review-cards-and-approvals/",
    priority: "0.7",
    changefreq: "monthly",
    lastmod: sprintUpdateDate,
    alternates: { en: "/docs/review-cards-and-approvals/", es: "/es/docs/tarjetas-de-revision-y-aprobaciones/" },
  },
  {
    path: "/es/docs/tarjetas-de-revision-y-aprobaciones/",
    priority: "0.7",
    changefreq: "monthly",
    lastmod: spanishParityReleaseDate,
    alternates: { en: "/docs/review-cards-and-approvals/", es: "/es/docs/tarjetas-de-revision-y-aprobaciones/" },
  },
  {
    path: "/docs/ownership-and-privacy/",
    priority: "0.7",
    changefreq: "monthly",
    lastmod: sprintUpdateDate,
    alternates: { en: "/docs/ownership-and-privacy/", es: "/es/docs/propiedad-y-privacidad/" },
  },
  {
    path: "/es/docs/propiedad-y-privacidad/",
    priority: "0.7",
    changefreq: "monthly",
    lastmod: spanishParityReleaseDate,
    alternates: { en: "/docs/ownership-and-privacy/", es: "/es/docs/propiedad-y-privacidad/" },
  },
  {
    path: "/",
    priority: "1.0",
    changefreq: "weekly",
    lastmod: "2026-12-22",
    alternates: { en: "/", es: "/es/" },
  },
  {
    path: "/es/",
    priority: "1.0",
    changefreq: "weekly",
    lastmod: "2026-12-22",
    alternates: { en: "/", es: "/es/" },
  },
  {
    path: "/blog/",
    priority: "0.8",
    changefreq: "weekly",
    lastmod: sprintUpdateDate,
    alternates: { en: "/blog/", es: "/es/blog/" },
  },
  {
    path: "/es/blog/",
    priority: "0.8",
    changefreq: "weekly",
    lastmod: sprintUpdateDate,
    alternates: { en: "/blog/", es: "/es/blog/" },
  },
  {
    path: "/authors/santiago-sosa/",
    priority: "0.7",
    changefreq: "monthly",
    lastmod: "2026-09-15",
    alternates: { en: "/authors/santiago-sosa/", es: "/es/autores/santiago-sosa/" },
  },
  {
    path: "/es/autores/santiago-sosa/",
    priority: "0.7",
    changefreq: "monthly",
    lastmod: "2026-09-15",
    alternates: { en: "/authors/santiago-sosa/", es: "/es/autores/santiago-sosa/" },
  },
  {
    path: "/features/",
    priority: "0.9",
    changefreq: "monthly",
    lastmod: sprintUpdateDate,
    alternates: { en: "/features/", es: "/es/funciones/" },
  },
  {
    path: "/es/funciones/",
    priority: "0.9",
    changefreq: "monthly",
    lastmod: sprintUpdateDate,
    alternates: { en: "/features/", es: "/es/funciones/" },
  },
  {
    path: "/shipped/",
    priority: "0.9",
    changefreq: "weekly",
    lastmod: releaseDate,
    alternates: { en: "/shipped/", es: "/es/trabajo-real/" },
  },
  {
    path: "/es/trabajo-real/",
    priority: "0.9",
    changefreq: "weekly",
    lastmod: spanishCoreReleaseDate,
    alternates: { en: "/shipped/", es: "/es/trabajo-real/" },
  },
  {
    path: "/who-we-help/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: sprintUpdateDate,
    alternates: { en: "/who-we-help/", es: "/es/para-quien-es/" },
  },
  {
    path: "/es/para-quien-es/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: sprintUpdateDate,
    alternates: { en: "/who-we-help/", es: "/es/para-quien-es/" },
  },
  {
    path: "/schedule-a-walkthrough/",
    priority: "0.9",
    changefreq: "monthly",
    lastmod: releaseDate,
    alternates: {
      en: "/schedule-a-walkthrough/",
      es: "/es/solicitar-demo/",
    },
  },
  {
    path: "/es/solicitar-demo/",
    priority: "0.9",
    changefreq: "monthly",
    lastmod: spanishCoreReleaseDate,
    alternates: {
      en: "/schedule-a-walkthrough/",
      es: "/es/solicitar-demo/",
    },
  },
  {
    path: "/ai-marketing-for-small-business/",
    priority: "0.9",
    changefreq: "monthly",
    lastmod: sprintUpdateDate,
    alternates: { en: "/ai-marketing-for-small-business/", es: "/es/marketing-con-ia-para-pequenas-empresas/" },
  },
  {
    path: "/es/marketing-con-ia-para-pequenas-empresas/",
    priority: "0.9",
    changefreq: "monthly",
    lastmod: sprintUpdateDate,
    alternates: { en: "/ai-marketing-for-small-business/", es: "/es/marketing-con-ia-para-pequenas-empresas/" },
  },
  {
    path: "/ai-marketing-statistics/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: "2026-12-14",
    alternates: { en: "/ai-marketing-statistics/", es: "/es/estadisticas-de-marketing-con-ia/" },
  },
  {
    path: "/es/estadisticas-de-marketing-con-ia/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: spanishParityReleaseDate,
    alternates: { en: "/ai-marketing-statistics/", es: "/es/estadisticas-de-marketing-con-ia/" },
  },
  {
    path: "/ai-search-optimization/",
    priority: "0.9",
    changefreq: "monthly",
    lastmod: "2026-12-22",
    alternates: { en: "/ai-search-optimization/", es: "/es/optimizacion-busqueda-con-ia/" },
  },
  {
    path: "/es/optimizacion-busqueda-con-ia/",
    priority: "0.9",
    changefreq: "monthly",
    lastmod: "2026-12-22",
    alternates: { en: "/ai-search-optimization/", es: "/es/optimizacion-busqueda-con-ia/" },
  },
  {
    path: "/seo-aio-strategy/",
    priority: "0.8",
    changefreq: "weekly",
    lastmod: "2026-12-22",
    alternates: { en: "/seo-aio-strategy/", es: "/es/estrategia-seo-y-busqueda-con-ia/" },
  },
  {
    path: "/es/estrategia-seo-y-busqueda-con-ia/",
    priority: "0.8",
    changefreq: "weekly",
    lastmod: "2026-12-22",
    alternates: { en: "/seo-aio-strategy/", es: "/es/estrategia-seo-y-busqueda-con-ia/" },
  },
  {
    path: "/marketing-ideas/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: "2026-11-12",
    alternates: { en: "/marketing-ideas/", es: "/es/ideas-de-marketing/" },
  },
  {
    path: "/es/ideas-de-marketing/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: spanishParityReleaseDate,
    alternates: { en: "/marketing-ideas/", es: "/es/ideas-de-marketing/" },
  },
  {
    path: "/ai-marketing-strategies/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: "2026-09-13",
    alternates: { en: "/ai-marketing-strategies/", es: "/es/estrategias-de-marketing-con-ia/" },
  },
  {
    path: "/es/estrategias-de-marketing-con-ia/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: spanishParityReleaseDate,
    alternates: { en: "/ai-marketing-strategies/", es: "/es/estrategias-de-marketing-con-ia/" },
  },
  {
    path: "/ai-marketing-strategies/seo-aio-playbook/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: sprintUpdateDate,
    alternates: { en: "/ai-marketing-strategies/seo-aio-playbook/", es: "/es/estrategias-de-marketing-con-ia/guia-seo-y-busqueda-con-ia/" },
  },
  {
    path: "/es/estrategias-de-marketing-con-ia/guia-seo-y-busqueda-con-ia/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: sprintUpdateDate,
    alternates: { en: "/ai-marketing-strategies/seo-aio-playbook/", es: "/es/estrategias-de-marketing-con-ia/guia-seo-y-busqueda-con-ia/" },
  },
  {
    path: "/ai-marketing-strategies/new-website-launch-checklist/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: "2026-09-13",
    alternates: { en: "/ai-marketing-strategies/new-website-launch-checklist/", es: "/es/estrategias-de-marketing-con-ia/lista-de-verificacion-para-lanzar-un-sitio-web/" },
  },
  {
    path: "/es/estrategias-de-marketing-con-ia/lista-de-verificacion-para-lanzar-un-sitio-web/",
    priority: "0.8",
    changefreq: "monthly",
    lastmod: spanishParityReleaseDate,
    alternates: { en: "/ai-marketing-strategies/new-website-launch-checklist/", es: "/es/estrategias-de-marketing-con-ia/lista-de-verificacion-para-lanzar-un-sitio-web/" },
  },
  {
    path: "/ai-marketing-for-law-firms/",
    priority: "0.9",
    changefreq: "monthly",
    lastmod: "2026-12-22",
    alternates: { en: "/ai-marketing-for-law-firms/", es: "/es/marketing-con-ia-para-bufetes/" },
  },
  {
    path: "/es/marketing-con-ia-para-bufetes/",
    priority: "0.9",
    changefreq: "monthly",
    lastmod: "2026-12-22",
    alternates: { en: "/ai-marketing-for-law-firms/", es: "/es/marketing-con-ia-para-bufetes/" },
  },
  {
    path: "/ai-marketing-for-interior-designers/",
    priority: "0.9",
    changefreq: "monthly",
    lastmod: "2026-12-22",
    alternates: { en: "/ai-marketing-for-interior-designers/", es: "/es/marketing-con-ia-para-disenadores-de-interiores/" },
  },
  {
    path: "/es/marketing-con-ia-para-disenadores-de-interiores/",
    priority: "0.9",
    changefreq: "monthly",
    lastmod: "2026-12-22",
    alternates: { en: "/ai-marketing-for-interior-designers/", es: "/es/marketing-con-ia-para-disenadores-de-interiores/" },
  },
  {
    path: "/privacy/",
    priority: "0.3",
    changefreq: "yearly",
    lastmod: "2026-09-15",
    alternates: { en: "/privacy/", es: "/es/privacidad/" },
  },
  {
    path: "/es/privacidad/",
    priority: "0.3",
    changefreq: "yearly",
    lastmod: "2026-09-15",
    alternates: { en: "/privacy/", es: "/es/privacidad/" },
  },
];

const articlePages: SitemapPage[] = insightPosts
  .filter((post) => !retiredBlogSlugs.has(post.slug))
  .map((post) => {
    const spanishPost = spanishInsightPosts.find((item) => item.sourceSlug === post.slug);
    return {
      path: `/blog/${post.slug}/`,
      priority: "0.7",
      changefreq: "monthly",
      lastmod: post.updatedDate,
      ...(spanishPost ? { alternates: { en: `/blog/${post.slug}/`, es: `/es/blog/${spanishPost.slug}/` } } : {}),
    };
  });

const spanishArticlePages: SitemapPage[] = spanishInsightPosts.map((post) => ({
  path: `/es/blog/${post.slug}/`,
  priority: "0.7",
  changefreq: "monthly",
  lastmod: post.updatedDate,
  alternates: { en: `/blog/${post.sourceSlug}/`, es: `/es/blog/${post.slug}/` },
}));

const escapeXml = (value: string) =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&apos;");

const absolute = (path: string) => new URL(path, siteUrl).toString();

const markdownArticlePages = async (): Promise<SitemapPage[]> =>
  (await getMarkdownBlogPosts()).map((post) => {
    const spanishPost = spanishInsightPosts.find((item) => item.sourceSlug === post.slug);
    return {
      path: `/blog/${post.slug}/`,
      priority: "0.7",
      changefreq: "monthly",
      lastmod: post.updatedDate,
      ...(spanishPost ? { alternates: { en: `/blog/${post.slug}/`, es: `/es/blog/${spanishPost.slug}/` } } : {}),
    };
  });

export async function GET() {
  const urls = [...staticPages, ...articlePages, ...(await markdownArticlePages()), ...spanishArticlePages]
    .map((page) => {
      const lastmod = page.lastmod
        ? `\n    <lastmod>${escapeXml(page.lastmod)}</lastmod>`
        : "";
      const alternates = page.alternates
        ? `\n    <xhtml:link rel="alternate" hreflang="en" href="${escapeXml(absolute(page.alternates.en))}" />\n    <xhtml:link rel="alternate" hreflang="es" href="${escapeXml(absolute(page.alternates.es))}" />\n    <xhtml:link rel="alternate" hreflang="x-default" href="${escapeXml(absolute(page.alternates.en))}" />`
        : "";

      return `
  <url>
    <loc>${escapeXml(absolute(page.path))}</loc>${lastmod}${alternates}
    <changefreq>${page.changefreq}</changefreq>
    <priority>${page.priority}</priority>
  </url>`;
    })
    .join("");

  return new Response(`<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${urls}
</urlset>`, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
    },
  });
}
