export type BilingualRoutePair = {
  en: string;
  es: string;
};

export const staticBilingualRoutes: BilingualRoutePair[] = [
  { en: "/", es: "/es/" },
  { en: "/features/", es: "/es/funciones/" },
  { en: "/shipped/", es: "/es/trabajo-real/" },
  { en: "/who-we-help/", es: "/es/para-quien-es/" },
  { en: "/schedule-a-walkthrough/", es: "/es/solicitar-demo/" },
  { en: "/privacy/", es: "/es/privacidad/" },
  { en: "/authors/santiago-sosa/", es: "/es/autores/santiago-sosa/" },
  { en: "/blog/", es: "/es/blog/" },
  { en: "/docs/", es: "/es/docs/" },
  { en: "/docs/review-cards-and-approvals/", es: "/es/docs/tarjetas-de-revision-y-aprobaciones/" },
  { en: "/docs/ownership-and-privacy/", es: "/es/docs/propiedad-y-privacidad/" },
  { en: "/compare/alternatives-to-a-marketing-agency/", es: "/es/comparar/alternativas-a-una-agencia-de-marketing/" },
  { en: "/compare/markethink-vs-freelancer/", es: "/es/comparar/markethink-vs-freelancer/" },
  { en: "/compare/best-aeo-and-ai-seo-agencies/", es: "/es/comparar/mejores-agencias-aeo-y-seo-ia/" },
  { en: "/compare/fractional-marketing-team-vs-ai-marketing-agency/", es: "/es/comparar/equipo-de-marketing-fraccional-vs-agencia-de-marketing-con-ia/" },
  { en: "/integrations/google-ads/", es: "/es/integraciones/google-ads/" },
  { en: "/ai-search-optimization/", es: "/es/optimizacion-busqueda-con-ia/" },
  { en: "/ai-search-optimization/thanks/", es: "/es/optimizacion-busqueda-con-ia/gracias/" },
  { en: "/ai-marketing-for-small-business/", es: "/es/marketing-con-ia-para-pequenas-empresas/" },
  { en: "/ai-marketing-for-law-firms/", es: "/es/marketing-con-ia-para-bufetes/" },
  { en: "/ai-marketing-for-interior-designers/", es: "/es/marketing-con-ia-para-disenadores-de-interiores/" },
  { en: "/ai-marketing-statistics/", es: "/es/estadisticas-de-marketing-con-ia/" },
  { en: "/seo-aio-strategy/", es: "/es/estrategia-seo-y-busqueda-con-ia/" },
  { en: "/ai-marketing-strategies/", es: "/es/estrategias-de-marketing-con-ia/" },
  { en: "/ai-marketing-strategies/seo-aio-playbook/", es: "/es/estrategias-de-marketing-con-ia/guia-seo-y-busqueda-con-ia/" },
  { en: "/ai-marketing-strategies/new-website-launch-checklist/", es: "/es/estrategias-de-marketing-con-ia/lista-de-verificacion-para-lanzar-un-sitio-web/" },
  { en: "/marketing-ideas/", es: "/es/ideas-de-marketing/" },
  { en: "/marketing-ideas/ai-seo-content-engine/", es: "/es/ideas-de-marketing/motor-de-contenido-seo-con-ia/" },
];

export function normalizeRoutePath(pathname: string): string {
  if (!pathname || pathname === "/") return "/";
  const trimmed = pathname.replace(/^\/+|\/+$/g, "");
  return trimmed ? `/${trimmed}/` : "/";
}

export function findBilingualRoutePair(pathname: string): BilingualRoutePair | undefined {
  const normalized = normalizeRoutePath(pathname);
  return staticBilingualRoutes.find((pair) => pair.en === normalized || pair.es === normalized);
}

export function getStaticAlternatePath(pathname: string, lang: "en" | "es"): string {
  const pair = findBilingualRoutePair(pathname);
  if (pair) {
    return lang === "es" ? pair.en : pair.es;
  }
  const normalized = normalizeRoutePath(pathname);
  if (lang === "es") {
    if (normalized.startsWith("/es/blog/")) return "/blog/";
    return "/";
  }
  if (normalized.startsWith("/blog/")) return "/es/blog/";
  return "/es/";
}

export function getStaticAlternates(pathname: string, siteUrl = "https://markethink.ai") {
  const pair = findBilingualRoutePair(pathname);
  if (!pair) return [];
  const enHref = new URL(pair.en, siteUrl).toString();
  const esHref = new URL(pair.es, siteUrl).toString();
  return [
    { lang: "en", href: enHref },
    { lang: "es", href: esHref },
    { lang: "x-default", href: enHref },
  ];
}
