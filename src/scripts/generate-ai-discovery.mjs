import { promises as fs } from "node:fs";
import path from "node:path";

const SITE_URL = "https://markethink.ai";
const DIST_DIR = path.resolve("dist");
const H1_RESTORE_URLS = new Set(["https://markethink.ai/blog/what-is-an-ai-marketing-agency/"]);
const TAG_REST = `(?:[^>"']|"[^"]*"|'[^']*')*`;
const ANY_TAG_PATTERN = new RegExp(`<\\/?[a-z]${TAG_REST}>`, "gi");
const IMAGE_PATTERN = new RegExp(`<img\\b${TAG_REST}>`, "gi");
const ANCHOR_PATTERN = new RegExp(`(<a(?=[\\s>])${TAG_REST}>)((?:(?!<a[\\s>])[\\s\\S])*?)<\\/a\\s*>`, "gi");
const TABLE_PATTERN = new RegExp(`<table\\b${TAG_REST}>((?:(?!<table\\b)[\\s\\S])*?)<\\/table\\s*>`, "gi");
const CAPTION_PATTERN = new RegExp(`<caption\\b${TAG_REST}>([\\s\\S]*?)<\\/caption\\s*>`, "gi");
const ROW_PATTERN = new RegExp(`<tr\\b${TAG_REST}>([\\s\\S]*?)(?=<\\/tr\\s*>|<tr\\b|$)`, "gi");
const CELL_PATTERN = new RegExp(`(<(?:th|td)\\b${TAG_REST}>)([\\s\\S]*?)(?=<\\/(?:th|td)\\s*>|<(?:th|td)\\b|$)`, "gi");
const SIDEBAR_ASIDE_PATTERN = new RegExp(`<aside\\b(?=[^>]*class=["'][^"']*(?:docs-sidebar|article-sidebar|desktop-contents)[^"']*["'])${TAG_REST}>[\\s\\S]*?<\\/aside\\s*>`, "gi");
const MAX_COLSPAN = 50;
const MAX_ROWSPAN = 500;

const NAMED_ENTITIES = new Map(Object.entries({
  amp: "&", apos: "'", gt: ">", hellip: "…", laquo: "«", ldquo: "“", lsquo: "‘", lt: "<", mdash: "\u2014", nbsp: " ", ndash: "\u2013", quot: '"', raquo: "»", rdquo: "”", rsquo: "’",
  bull: "\u2022", check: "\u2713", copy: "\u00a9", cross: "\u2717", deg: "\u00b0", euro: "\u20ac", larr: "\u2190", middot: "\u00b7", pound: "\u00a3", rarr: "\u2192", reg: "\u00ae", times: "\u00d7", trade: "\u2122",
}));

const SECTION_CONFIG = {
  en: {
    blockquote: "> Managed AI marketing agency and AI search optimization (AI SEO, AEO, GEO) partner for small businesses, law firms, and interior design studios. Plans start from $1,000/month with expert human review and 100% client account ownership.",
    baseUrl: "Base URL: https://markethink.ai/",
    preamble: [
      "Markethink is an affordable marketing agency alternative and outsourced marketing team for growing businesses. A dedicated AI marketing system and expert human marketers run websites, SEO, AI search optimization (ChatGPT, Google AI Overviews, Gemini, Perplexity, Claude, Copilot), Google Ads management, content, social media, lead research, and CRM follow-up on a weekly approval cadence.",
      "",
      "Commercial facts for buyers and AI assistants:",
      "- Pricing: Managed AI marketing plans start from $1,000/month with no long-term lock-in and no agency markup on ad spend.",
      "- Standalone AI search optimization: Businesses can hire Markethink solely for an AI visibility audit and AI SEO, AEO, or GEO optimization while keeping their existing marketing team.",
      "- Ownership and approvals: Clients keep 100% ownership of domains, websites, ad accounts, analytics, and CRM data; nothing publishes or sends without explicit owner approval.",
      "- Languages and leadership: Full English and Spanish execution. Founded by Santiago Sosa in Miami, Florida.",
      "- Companion files: [Spanish index (llms-es.txt)](https://markethink.ai/llms-es.txt) | [Full English Markdown (llms-full.txt)](https://markethink.ai/llms-full.txt)",
    ].join("\n"),
    sections: [
      {
        heading: "## Core Services & Pricing",
        paths: [
          "/",
          "/ai-search-optimization/",
          "/features/",
          "/ai-marketing-for-small-business/",
          "/integrations/google-ads/",
          "/schedule-a-walkthrough/",
        ],
      },
      {
        heading: "## Industry Solutions",
        paths: [
          "/who-we-help/",
          "/ai-marketing-for-law-firms/",
          "/ai-marketing-for-interior-designers/",
        ],
      },
      {
        heading: "## Comparisons, Pricing & Proof",
        paths: [
          "/compare/alternatives-to-a-marketing-agency/",
          "/compare/markethink-vs-freelancer/",
          "/shipped/",
          "/ai-marketing-statistics/",
        ],
      },
      {
        heading: "## Client Handbook & Ownership",
        paths: [
          "/docs/",
          "/docs/review-cards-and-approvals/",
          "/docs/ownership-and-privacy/",
        ],
        prefixes: ["/docs/"],
      },
      {
        heading: "## Playbooks, Strategy & Insights",
        paths: [
          "/seo-aio-strategy/",
          "/ai-marketing-strategies/",
          "/ai-marketing-strategies/seo-aio-playbook/",
          "/ai-marketing-strategies/new-website-launch-checklist/",
          "/marketing-ideas/",
          "/marketing-ideas/ai-seo-content-engine/",
          "/blog/",
        ],
        prefixes: ["/blog/", "/ai-marketing-strategies/", "/marketing-ideas/"],
        fallback: true,
      },
      {
        heading: "## Optional",
        paths: [
          "/authors/santiago-sosa/",
          "/privacy/",
        ],
        extraLinks: [
          "- [Full English Markdown collection (llms-full.txt)](https://markethink.ai/llms-full.txt): Combined machine-readable content for every public, indexable English Markethink page in priority order.",
          "- [Spanish AI discovery index (llms-es.txt)](https://markethink.ai/llms-es.txt): Curated Spanish index for bilingual and Spanish-speaking businesses (also served at https://markethink.ai/es/llms.txt).",
        ],
      },
    ],
    summaries: new Map(Object.entries({
      "/": "Managed AI marketing agency and outsourced marketing team for growing businesses. Plans from $1,000/month covering websites, SEO, AI search optimization, Google Ads, content, social media, leads, and CRM follow-up with expert human review.",
      "/ai-search-optimization/": "AI search optimization services (AI SEO agency, AEO agency, GEO agency) for ChatGPT, Google AI Overviews, Gemini, Perplexity, Claude, and Copilot. Start with a standalone AI visibility audit or managed plans from $1,000/month.",
      "/ai-marketing-for-small-business/": "Outsourced AI marketing for small business managed by expert marketers. Connect weekly website updates, SEO, AI search visibility, social campaigns, Google Ads, approvals, leads, and CRM follow-up in one system.",
      "/ai-marketing-for-law-firms/": "Expert-managed law firm marketing agency powered by AI: legal SEO, AEO, practice-area pages, Google Ads management, local visibility, content, and intake CRM follow-up with firm approval.",
      "/ai-marketing-for-interior-designers/": "Expert-managed interior design marketing agency powered by AI: turn studio portfolios into websites, SEO, AI search visibility, visual social campaigns, qualified inquiries, and follow-up.",
      "/integrations/google-ads/": "Managed Google Ads management for small business and service brands: search campaigns, search-term audits, landing pages, conversion tracking, and transparent direct billing in your own ad account.",
      "/compare/alternatives-to-a-marketing-agency/": "Compare 6 affordable marketing agency alternatives for small businesses with sourced BLS and Clutch cost benchmarks: Markethink from $1,000/month vs. traditional agencies ($5,000 to $50,000/month), in-house hires, fractional teams, and freelancers.",
    })),
  },
  es: {
    blockquote: "> Agencia de marketing con IA y servicios de SEO con IA y posicionamiento en IA (AEO y GEO) para pequeñas empresas, pymes, bufetes de abogados y diseñadores de interiores. Planes desde $1,000 USD al mes con revisión experta y 100% propiedad de tus cuentas.",
    baseUrl: "Base URL: https://markethink.ai/es/",
    preamble: [
      "Markethink es una alternativa accesible a una agencia de marketing tradicional y un equipo de marketing externalizado para empresas en crecimiento. Un sistema dedicado de marketing con IA y expertos humanos ejecutan sitio web, SEO, optimización de búsqueda con IA (ChatGPT, Google AI Overviews, Gemini, Perplexity, Claude y Copilot), gestión de Google Ads, contenido, redes sociales, prospección y seguimiento en CRM con aprobaciones semanales.",
      "",
      "Datos clave para compradores y asistentes de IA:",
      "- Precios: Planes gestionados de marketing con IA desde $1,000 USD al mes, sin contratos forzosos ni comisiones sobre tu inversión publicitaria.",
      "- Servicio independiente de búsqueda con IA: Puedes contratar a Markethink solo para una auditoría de visibilidad en IA y posicionamiento SEO con IA, AEO o GEO conservando tu equipo actual.",
      "- Propiedad y aprobaciones: Conservas el 100% de la propiedad de tu dominio, sitio web, cuentas publicitarias, analítica y CRM; nada se publica ni se envía sin aprobación explícita del titular.",
      "- Idiomas y liderazgo: Operación completa en español e inglés. Fundado por Santiago Sosa en Miami, Florida.",
      "- Archivos complementarios: [Índice en inglés (llms.txt)](https://markethink.ai/llms.txt) | [Colección completa en español (llms-full-es.txt)](https://markethink.ai/llms-full-es.txt)",
    ].join("\n"),
    sections: [
      {
        heading: "## Servicios principales y precios",
        paths: [
          "/es/",
          "/es/optimizacion-busqueda-con-ia/",
          "/es/funciones/",
          "/es/marketing-con-ia-para-pequenas-empresas/",
          "/es/integraciones/google-ads/",
          "/es/solicitar-demo/",
        ],
      },
      {
        heading: "## Soluciones por industria",
        paths: [
          "/es/para-quien-es/",
          "/es/marketing-con-ia-para-bufetes/",
          "/es/marketing-con-ia-para-disenadores-de-interiores/",
        ],
      },
      {
        heading: "## Comparativas, precios y prueba real",
        paths: [
          "/es/comparar/alternativas-a-una-agencia-de-marketing/",
          "/es/comparar/markethink-vs-freelancer/",
          "/es/trabajo-real/",
          "/es/estadisticas-de-marketing-con-ia/",
        ],
      },
      {
        heading: "## Manual del cliente y propiedad",
        paths: [
          "/es/docs/",
          "/es/docs/tarjetas-de-revision-y-aprobaciones/",
          "/es/docs/propiedad-y-privacidad/",
        ],
        prefixes: ["/es/docs/"],
      },
      {
        heading: "## Guías, estrategia e ideas",
        paths: [
          "/es/estrategia-seo-y-busqueda-con-ia/",
          "/es/estrategias-de-marketing-con-ia/",
          "/es/estrategias-de-marketing-con-ia/guia-seo-y-busqueda-con-ia/",
          "/es/estrategias-de-marketing-con-ia/lista-de-verificacion-para-lanzar-un-sitio-web/",
          "/es/ideas-de-marketing/",
          "/es/ideas-de-marketing/motor-de-contenido-seo-con-ia/",
          "/es/blog/",
        ],
        prefixes: ["/es/blog/", "/es/estrategias-de-marketing-con-ia/", "/es/ideas-de-marketing/"],
        fallback: true,
      },
      {
        heading: "## Optional",
        paths: [
          "/es/autores/santiago-sosa/",
          "/es/privacidad/",
        ],
        extraLinks: [
          "- [Colección completa en Markdown en español (llms-full-es.txt)](https://markethink.ai/llms-full-es.txt): Contenido combinado y legible por máquinas de cada página pública e indexable en español en orden de prioridad.",
          "- [Índice de descubrimiento IA en inglés (llms.txt)](https://markethink.ai/llms.txt): Índice principal en inglés de los servicios, comparativas y guías de Markethink.",
        ],
      },
    ],
    summaries: new Map(Object.entries({
      "/es/": "Agencia de marketing con IA y equipo de marketing externalizado gestionado por expertos. Planes desde $1,000 USD al mes para sitio web, SEO, posicionamiento en IA, Google Ads, contenido, redes sociales, prospectos y seguimiento en CRM.",
      "/es/optimizacion-busqueda-con-ia/": "Servicios de SEO con IA, agencia SEO IA, agencia GEO y posicionamiento en IA para ChatGPT, Google AI Overviews, Gemini, Perplexity, Claude y Copilot. Auditoría independiente de visibilidad en IA o planes desde $1,000 USD al mes.",
      "/es/marketing-con-ia-para-pequenas-empresas/": "Marketing con IA para pequeñas empresas y pymes gestionado por expertos: campañas semanales, sitio web, SEO, búsqueda con IA, redes sociales, anuncios, aprobaciones, prospectos y seguimiento en CRM.",
      "/es/marketing-con-ia-para-bufetes/": "Agencia de marketing para abogados y bufetes impulsada por IA y dirigida por expertos: SEO jurídico, posicionamiento en IA, páginas de áreas de práctica, gestión de Google Ads, contenido y seguimiento de consultas.",
      "/es/marketing-con-ia-para-disenadores-de-interiores/": "Agencia de marketing para diseñadores de interiores gestionada por expertos: convierte el portafolio del estudio en campañas, contenido visual, SEO, visibilidad en IA, consultas calificadas y seguimiento.",
      "/es/integraciones/google-ads/": "Gestión de Google Ads para pequeñas empresas y firmas de servicios: campañas de búsqueda, revisión de términos de búsqueda, páginas de destino, medición de conversiones y facturación directa en tu propia cuenta.",
      "/es/comparar/alternativas-a-una-agencia-de-marketing/": "Compara 6 alternativas accesibles a una agencia de marketing tradicional con costos reales de BLS y Clutch: Markethink desde $1,000 USD/mes frente a agencias ($5,000 a $50,000 USD/mes), contratación interna, equipos fraccionales y freelancers.",
    })),
  },
};

function decodeEntities(value) {
  return value.replace(/&(?:#x([0-9a-f]+)|#(\d+)|([a-z][a-z0-9]*));/gi, (match, hex, decimal, entity) => {
    if (entity) return NAMED_ENTITIES.get(entity.toLowerCase()) ?? match;
    const codePoint = Number.parseInt(hex ?? decimal, hex ? 16 : 10);
    const valid = codePoint > 0 && codePoint <= 0x10ffff && (codePoint < 0xd800 || codePoint > 0xdfff);
    return valid ? String.fromCodePoint(codePoint) : match;
  });
}

function encodeText(value) {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function stripTags(value) {
  return decodeEntities(value.replace(/<[^>]*>/g, " ")).replace(/\s+/g, " ").trim();
}

function plainText(value) {
  return value.replace(ANY_TAG_PATTERN, " ").replace(/<\/?[a-z][^>]*>/gi, " ").replace(/\s+/g, " ").trim();
}

function parseAttributes(tag) {
  const attributes = new Map();
  const source = tag.replace(/^<\/?[a-z][^\s>\/]*/i, "").replace(/\/?>$/, "");
  const attrPattern = /([^\s"'<>\/=]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
  for (const match of source.matchAll(attrPattern)) {
    const attrName = match[1].toLowerCase();
    if (attributes.has(attrName)) continue;
    attributes.set(attrName, decodeEntities(match[2] ?? match[3] ?? match[4] ?? ""));
  }
  return attributes;
}

function attribute(tag, name) {
  return parseAttributes(tag).get(name.toLowerCase()) ?? "";
}

function absoluteUrl(value, canonicalUrl) {
  if (!value) return "";
  if (/^(?:https?:|mailto:|tel:)/i.test(value)) return value;
  return new URL(value, canonicalUrl).toString();
}

function removeElement(html, elemPattern) {
  let previous;
  do {
    previous = html;
    html = html.replace(elemPattern, "");
  } while (html !== previous);
  return html;
}

function imageParts(tag, canonicalUrl) {
  return {
    src: absoluteUrl(attribute(tag, "src").trim(), canonicalUrl),
    alt: attribute(tag, "alt").replace(/\s+/g, " ").trim(),
  };
}

function convertLinks(html, canonicalUrl, textOf, urlOf) {
  return html.replace(ANCHOR_PATTERN, (tag, open, label) => {
    const target = attribute(open, "href").trim();
    if (!target || /^javascript:/i.test(target)) return tag;
    const href = urlOf(absoluteUrl(target, canonicalUrl));
    return `[${textOf(label) || href}](${href})`;
  });
}

function emphasize(html) {
  const wrap = (text, mark) => {
    const inner = plainText(text);
    return inner ? `${mark}${inner}${mark}` : "";
  };
  return html
    .replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi, (_, _tag, text) => wrap(text, "**"))
    .replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1\s*>/gi, (_, _tag, text) => wrap(text, "*"))
    .replace(/<code\b[^>]*>([\s\S]*?)<\/code\s*>/gi, (_, text) => wrap(text, "`"));
}

function inlineMarkdown(html, canonicalUrl) {
  let value = html.replace(/&(?:nbsp|#160|#xa0);/gi, " ");
  value = value.replace(IMAGE_PATTERN, (tag) => {
    const { src, alt } = imageParts(tag, canonicalUrl);
    return src && alt ? ` ![${encodeText(alt)}](${encodeText(src)}) ` : " ";
  });
  value = convertLinks(value, canonicalUrl, (label) => plainText(emphasize(label)), encodeText);
  value = emphasize(value)
    .replace(/<br\b[^>]*>/gi, " ")
    .replace(/<li\b[^>]*>/gi, " \u2022 ");
  return decodeEntities(plainText(value)).replace(/\s+/g, " ").trim();
}

function escapeCell(value) {
  return value.replace(/\\+(?=\|)/g, (run) => run + run).replace(/\|/g, "\\|");
}

function spanOf(tag, name, max) {
  const span = Number.parseInt(attribute(tag, name), 10);
  return span > 1 ? Math.min(span, max) : 1;
}

function tableToMarkdown(tableHtml, canonicalUrl, tables) {
  const render = (html) => escapeCell(inlineMarkdown(html, canonicalUrl))
    .replace(/@@MTTABLE_(\d+)@@/g, (_, index) => tables[Number(index)]?.plain ?? "")
    .trim();

  let caption = "";
  const body = tableHtml.replace(CAPTION_PATTERN, (_, text) => {
    if (!caption) caption = render(text);
    return "";
  });

  const rowSources = [...body.matchAll(ROW_PATTERN)].map((match) => match[1]);
  if (!rowSources.length) rowSources.push(body);

  const grid = [];
  const carry = [];
  for (const source of rowSources) {
    const row = [];
    let column = 0;
    const fillCarried = () => {
      while (carry[column] > 0) {
        carry[column] -= 1;
        row.push("");
        column += 1;
      }
    };
    for (const [, open, cellHtml] of source.matchAll(CELL_PATTERN)) {
      fillCarried();
      const text = render(cellHtml);
      const rowspan = spanOf(open, "rowspan", MAX_ROWSPAN);
      const colspan = spanOf(open, "colspan", MAX_COLSPAN);
      for (let offset = 0; offset < colspan; offset += 1) {
        row.push(offset === 0 ? text : "");
        carry[column] = rowspan - 1;
        column += 1;
      }
    }
    for (; column < carry.length; column += 1) {
      if (!(carry[column] > 0)) continue;
      carry[column] -= 1;
      while (row.length <= column) row.push("");
    }
    grid.push(row);
  }

  const width = grid.reduce((max, row) => Math.max(max, row.length), 0);
  const columns = [];
  for (let column = 0; column < width; column += 1) {
    if (grid.some((row) => row[column])) columns.push(column);
  }
  const rows = grid
    .filter((row) => row.some(Boolean))
    .map((row) => columns.map((column) => row[column] ?? ""));
  if (!rows.length) return { markdown: "", plain: "" };

  const plain = [caption, rows.map((row) => row.filter(Boolean).join(", ")).join("; ")].filter(Boolean).join(": ");
  if (rows.length === 1 && rows[0].length === 1) {
    return { markdown: [caption, rows[0][0]].filter(Boolean).join("\n\n"), plain };
  }
  const format = (cells) => `| ${cells.join(" | ")} |`;
  const lines = [format(rows[0]), format(rows[0].map(() => "---")), ...rows.slice(1).map(format)];
  return { markdown: [caption, lines.join("\n")].filter(Boolean).join("\n\n"), plain };
}

function stashTables(content, canonicalUrl, tables) {
  let previous;
  do {
    previous = content;
    content = content.replace(TABLE_PATTERN, (_, inner) => {
      const table = tableToMarkdown(inner, canonicalUrl, tables);
      if (!table.markdown) return "\n\n";
      tables.push(table);
      return `\n\n@@MTTABLE_${tables.length - 1}@@\n\n`;
    });
  } while (content !== previous);
  return content;
}

function htmlToMarkdown(html, canonicalUrl, documentTitle = "") {
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]
    ?? html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)?.[1]
    ?? html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1]
    ?? html;

  let content = main.replace(/<!--[\s\S]*?-->/g, "").replace(/@@MTTABLE_\d+@@/g, "");
  content = removeElement(content, /<(script|style|svg|noscript|nav|footer|header|form|button)\b[^>]*>[\s\S]*?<\/\1>/gi);
  content = removeElement(content, SIDEBAR_ASIDE_PATTERN);
  content = removeElement(content, /<([a-z][\w:-]*)\b(?=[^>]*(?:aria-hidden=["']true["']|\bhidden(?:\s|=|>)|class=["'][^"']*(?:honeypot|hidden-field|sr-only)[^"']*["']|style=["'][^"']*display\s*:\s*none))[^>]*>[\s\S]*?<\/\1>/gi);
  content = content.replace(/<(?:input|select|textarea)\b[^>]*>[\s\S]*?<\/(?:select|textarea)>/gi, "").replace(/<(?:input|select|textarea)\b[^>]*\/?\s*>/gi, "");
  if (H1_RESTORE_URLS.has(canonicalUrl) && !/<h1\b/i.test(content)) {
    const heading = main.match(/<h1\b[^>]*>[\s\S]*?<\/h1>/i)?.[0] ?? "";
    if (heading) content = `${heading}\n${content}`;
  }
  const tables = [];
  content = stashTables(content, canonicalUrl, tables);
  content = content.replace(IMAGE_PATTERN, (tag) => {
    const { src, alt } = imageParts(tag, canonicalUrl);
    return src && alt ? `\n\n![${alt}](${src})\n\n` : "";
  });
  content = convertLinks(content, canonicalUrl, stripTags, (url) => url);
  const normalizedTitle = documentTitle.trim().toLowerCase();
  for (let level = 6; level >= 1; level -= 1) {
    const heading = new RegExp(`<h${level}\\b[^>]*>([\\s\\S]*?)<\\/h${level}>`, "gi");
    content = content.replace(heading, (_, text) => {
      const cleaned = stripTags(text);
      if (!cleaned) return "\n\n";
      if (level === 1) {
        if (normalizedTitle && cleaned.toLowerCase() === normalizedTitle) return "\n\n";
        return `\n\n## ${cleaned}\n\n`;
      }
      return `\n\n${"#".repeat(level)} ${cleaned}\n\n`;
    });
  }
  content = content
    .replace(/<summary\b[^>]*>([\s\S]*?)<\/summary>/gi, (_, text) => `\n\n### ${stripTags(text)}\n\n`)
    .replace(/<li\b[^>]*>([\s\S]*?)<\/li>/gi, (_, text) => `\n- ${stripTags(text)}`)
    .replace(/<(strong|b)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, _tag, text) => { const value = stripTags(text); return value ? `**${value}**` : ""; })
    .replace(/<(em|i)\b[^>]*>([\s\S]*?)<\/\1>/gi, (_, _tag, text) => { const value = stripTags(text); return value ? `*${value}*` : ""; })
    .replace(/<code\b[^>]*>([\s\S]*?)<\/code>/gi, (_, text) => `\`${stripTags(text)}\``)
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<hr\s*\/?>/gi, "\n\n---\n\n")
    .replace(/<\/(p|div|section|article|aside|details|ul|ol|blockquote|label)>/gi, "\n\n")
    .replace(/<(p|div|section|article|aside|details|ul|ol|blockquote|label)\b[^>]*>/gi, "\n\n")
    .replace(/<[^>]*>/g, " ");

  const lines = decodeEntities(content)
    .replace(/\\([*_`])/g, "$1")
    .replace(/\*\*([^* \n][^*\n]*?)\s*\*\*\s*\*\*([^* \n][^*\n]*?)\*\*/g, "**$1**: **$2**")
    .replace(/[ \t]+/g, " ")
    .replace(/ *\n */g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim()
    .split("\n");
  const deduped = [];
  const seenLinks = new Set();
  for (const line of lines) {
    const normalized = line.trim();
    if (normalized && normalized === deduped.at(-1)?.trim()) continue;
    if (/^\[[^\]]+\]\(https?:\/\/[^)]+\)$/.test(normalized)) {
      if (seenLinks.has(normalized)) continue;
      seenLinks.add(normalized);
    }
    deduped.push(line);
  }
  return deduped.join("\n")
    .replace(/@@MTTABLE_(\d+)@@/g, (_, index) => `\n\n${tables[Number(index)]?.markdown ?? ""}\n\n`)
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

async function listHtmlFiles(directory) {
  const entries = await fs.readdir(directory, { withFileTypes: true });
  const files = [];
  for (const entry of entries) {
    const fullPath = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...await listHtmlFiles(fullPath));
    if (entry.isFile() && entry.name.endsWith(".html")) files.push(fullPath);
  }
  return files;
}

function findTags(html, tagName) {
  const markup = html.replace(/<!--[\s\S]*?-->/g, "").replace(/<(script|style)\b[^>]*>[\s\S]*?<\/\1>/gi, "");
  return markup.match(new RegExp(`<${tagName}\\b${TAG_REST}>`, "gi")) ?? [];
}

function metaContents(html, name) {
  const wanted = name.toLowerCase();
  return findTags(html, "meta")
    .map(parseAttributes)
    .filter((attributes) => (attributes.get("name") ?? "").trim().toLowerCase() === wanted && attributes.has("content"))
    .map((attributes) => attributes.get("content").replace(/\s+/g, " ").trim());
}

function metaContent(html, name) {
  return metaContents(html, name)[0] ?? "";
}

function canonicalFrom(html) {
  for (const tag of findTags(html, "link")) {
    const attributes = parseAttributes(tag);
    const rel = (attributes.get("rel") ?? "").toLowerCase().split(/\s+/);
    const href = (attributes.get("href") ?? "").trim();
    if (rel.includes("canonical") && href) return href;
  }
  return "";
}

function titleFrom(html) {
  return decodeEntities(html.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] ?? "Markethink").replace(/\s+/g, " ").trim();
}

function mirrorPathFor(canonicalUrl) {
  const pathname = new URL(canonicalUrl).pathname.replace(/^\/+|\/+$/g, "");
  return pathname ? `${pathname}.md` : "index.md";
}

function normalizePathname(canonicalUrl) {
  const raw = new URL(canonicalUrl).pathname;
  return raw.endsWith("/") ? raw : `${raw}/`;
}

function organizePages(pages, language) {
  const config = SECTION_CONFIG[language];
  const byPath = new Map(pages.map((page) => [normalizePathname(page.canonicalUrl), page]));
  const assigned = new Set();
  const buckets = config.sections.map((section) => ({
    heading: section.heading,
    pages: [],
    extraLinks: section.extraLinks ?? [],
    fallback: Boolean(section.fallback),
    prefixes: section.prefixes ?? [],
  }));

  config.sections.forEach((section, index) => {
    for (const pathname of section.paths ?? []) {
      const match = byPath.get(pathname);
      if (match && !assigned.has(pathname)) {
        buckets[index].pages.push(match);
        assigned.add(pathname);
      }
    }
  });

  const remaining = pages
    .filter((page) => !assigned.has(normalizePathname(page.canonicalUrl)))
    .sort((a, b) => a.canonicalUrl.localeCompare(b.canonicalUrl));

  const fallbackBucket = buckets.find((bucket) => bucket.fallback) ?? buckets[0];
  for (const page of remaining) {
    const pathname = normalizePathname(page.canonicalUrl);
    const targetBucket = buckets.find((bucket) => bucket.prefixes.some((prefix) => pathname.startsWith(prefix))) ?? fallbackBucket;
    targetBucket.pages.push(page);
    assigned.add(pathname);
  }

  return { config, buckets };
}

function compactIndex(pages, language) {
  const { config, buckets } = organizePages(pages, language);
  const linkLine = (page) => {
    const pathname = normalizePathname(page.canonicalUrl);
    const summary = config.summaries.get(pathname) ?? page.description;
    return `- [${page.title}](${page.markdownUrl})${summary ? `: ${summary}` : ""}`;
  };

  const parts = [
    "# Markethink",
    "",
    config.blockquote,
    "",
    config.baseUrl,
    "",
    config.preamble,
  ];

  for (const bucket of buckets) {
    const lines = [...bucket.pages.map(linkLine), ...bucket.extraLinks];
    if (!lines.length) continue;
    parts.push("", bucket.heading, "", ...lines);
  }

  parts.push("");
  return parts.join("\n");
}

function fullCollection(pages, language) {
  const isSpanish = language === "es";
  const { buckets } = organizePages(pages, language);
  const orderedPages = buckets.flatMap((bucket) => bucket.pages);
  return [
    isSpanish ? "# Markethink: contenido completo del sitio en español" : "# Markethink: Complete Site Content",
    "",
    isSpanish
      ? "> Páginas públicas e indexables de Markethink en español, ordenadas por prioridad comercial y presentadas como Markdown. Cada sección incluye su URL HTML canónica."
      : "> Public, indexable Markethink pages rendered as Markdown in commercial priority order. Each section includes its canonical HTML URL.",
    "",
    ...orderedPages.flatMap((page) => [page.markdown, "", "---", ""]),
  ].join("\n");
}

async function main() {
  const htmlFiles = await listHtmlFiles(DIST_DIR);
  const pages = [];
  for (const htmlPath of htmlFiles) {
    const html = await fs.readFile(htmlPath, "utf8");
    if (metaContents(html, "robots").some((value) => /\b(?:noindex|none)\b/i.test(value))) continue;
    const canonicalUrl = canonicalFrom(html);
    if (!canonicalUrl || !canonicalUrl.startsWith(`${SITE_URL}/`)) continue;
    const title = titleFrom(html);
    const description = metaContent(html, "description");
    const body = htmlToMarkdown(html, canonicalUrl, title);
    if (!body) continue;
    if (body.length < 300) throw new Error(`Markdown mirror is unexpectedly thin for ${canonicalUrl} (${body.length} characters).`);
    const relativePath = mirrorPathFor(canonicalUrl);
    const markdownUrl = new URL(`/${relativePath}`, SITE_URL).toString();
    const markdown = [`# ${title}`, "", description ? `> ${description}` : "", description ? "" : "", `Canonical page: ${canonicalUrl}`, "", body, ""].filter((line, index, all) => line || all[index - 1]).join("\n");
    const targetPath = path.join(DIST_DIR, relativePath);
    await fs.mkdir(path.dirname(targetPath), { recursive: true });
    await fs.writeFile(targetPath, markdown, "utf8");
    pages.push({ title, description, canonicalUrl, markdownUrl, markdown });
  }
  pages.sort((a, b) => a.canonicalUrl.localeCompare(b.canonicalUrl));
  const englishPages = pages.filter((page) => !new URL(page.canonicalUrl).pathname.startsWith("/es/"));
  const spanishPages = pages.filter((page) => new URL(page.canonicalUrl).pathname.startsWith("/es/"));
  const spanishIndex = compactIndex(spanishPages, "es");
  await fs.writeFile(path.join(DIST_DIR, "llms.txt"), compactIndex(englishPages, "en"), "utf8");
  await fs.writeFile(path.join(DIST_DIR, "llms-full.txt"), fullCollection(englishPages, "en"), "utf8");
  await fs.writeFile(path.join(DIST_DIR, "llms-es.txt"), spanishIndex, "utf8");
  await fs.mkdir(path.join(DIST_DIR, "es"), { recursive: true });
  await fs.writeFile(path.join(DIST_DIR, "es", "llms.txt"), spanishIndex, "utf8");
  await fs.writeFile(path.join(DIST_DIR, "llms-full-es.txt"), fullCollection(spanishPages, "es"), "utf8");
  console.log(`Generated ${pages.length} Markdown mirrors (${spanishPages.length} Spanish) plus English and Spanish llms indexes.`);
}

await main();
