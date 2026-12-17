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
const MAX_COLSPAN = 50;
const MAX_ROWSPAN = 500;

const NAMED_ENTITIES = new Map(Object.entries({
  amp: "&", apos: "'", gt: ">", hellip: "…", laquo: "«", ldquo: "“", lsquo: "‘", lt: "<", mdash: "\u2014", nbsp: " ", ndash: "\u2013", quot: '"', raquo: "»", rdquo: "”", rsquo: "’",
  bull: "\u2022", check: "\u2713", copy: "\u00a9", cross: "\u2717", deg: "\u00b0", euro: "\u20ac", larr: "\u2190", middot: "\u00b7", pound: "\u00a3", rarr: "\u2192", reg: "\u00ae", times: "\u00d7", trade: "\u2122",
}));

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

function htmlToMarkdown(html, canonicalUrl) {
  const main = html.match(/<main\b[^>]*>([\s\S]*?)<\/main>/i)?.[1]
    ?? html.match(/<article\b[^>]*>([\s\S]*?)<\/article>/i)?.[1]
    ?? html.match(/<body\b[^>]*>([\s\S]*?)<\/body>/i)?.[1]
    ?? html;

  let content = main.replace(/<!--[\s\S]*?-->/g, "").replace(/@@MTTABLE_\d+@@/g, "");
  content = removeElement(content, /<(script|style|svg|noscript|nav|footer|header|form|button)\b[^>]*>[\s\S]*?<\/\1>/gi);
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
  for (let level = 6; level >= 1; level -= 1) {
    const heading = new RegExp(`<h${level}\\b[^>]*>([\\s\\S]*?)<\\/h${level}>`, "gi");
    content = content.replace(heading, (_, text) => `\n\n${"#".repeat(level)} ${stripTags(text)}\n\n`);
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

function compactIndex(pages, language) {
  const isSpanish = language === "es";
  const docsPrefix = isSpanish ? "/es/docs/" : "/docs/";
  const blogPrefix = isSpanish ? "/es/blog/" : "/blog/";
  const docsPages = pages.filter((page) => new URL(page.canonicalUrl).pathname.startsWith(docsPrefix));
  const articlePages = pages.filter((page) => {
    const pathname = new URL(page.canonicalUrl).pathname;
    return pathname.startsWith(blogPrefix) && pathname !== blogPrefix;
  });
  const corePages = pages.filter((page) => {
    const pathname = new URL(page.canonicalUrl).pathname;
    const isBlogArticle = pathname.startsWith(blogPrefix) && pathname !== blogPrefix;
    return !isBlogArticle && !pathname.startsWith(docsPrefix);
  });
  const linkLine = (page) => `- [${page.title}](${page.markdownUrl})${page.description ? `: ${page.description}` : ""}`;
  const fullHref = isSpanish ? `${SITE_URL}/llms-full-es.txt` : `${SITE_URL}/llms-full.txt`;
  return [
    "# Markethink", "",
    isSpanish ? "> Tu operación de marketing, impulsada por IA y gestionada por expertos." : "> Your marketing operation, powered by AI and managed by experts.", "",
    isSpanish ? "Markethink es una agencia de marketing con IA gestionada por expertos. Aprende cada negocio, ejecuta el marketing día a día, conecta campañas, sitio web, prospectos, CRM y seguimiento con el proceso comercial, y mejora con cada aprobación, corrección y resultado." : "Markethink is an AI marketing system managed by expert marketers. It learns each business, runs marketing day to day, connects marketing to the pipeline, and improves with every approval, correction, and result.", "",
    isSpanish ? "## Páginas principales" : "## Core pages", "", ...corePages.map(linkLine),
    ...(docsPages.length ? ["", isSpanish ? "## Documentación" : "## Docs", "", ...docsPages.map(linkLine)] : []),
    ...(articlePages.length ? ["", isSpanish ? "## Ideas" : "## Insights", "", ...articlePages.map(linkLine)] : []),
    "", isSpanish ? "## Contenido completo del sitio" : "## Complete site content", "",
    `- [${isSpanish ? "Colección completa en Markdown" : "Full Markdown collection"}](${fullHref}): ${isSpanish ? "Contenido combinado y legible por máquinas de cada página pública e indexable en español." : "Combined machine-readable content for every public, indexable Markethink page."}`, "",
  ].join("\n");
}

function fullCollection(pages, language) {
  const isSpanish = language === "es";
  return [
    isSpanish ? "# Markethink: contenido completo del sitio en español" : "# Markethink: Complete Site Content", "",
    isSpanish ? "> Páginas públicas e indexables de Markethink en español, presentadas como Markdown. Cada sección incluye su URL HTML canónica." : "> Public, indexable Markethink pages rendered as Markdown. Each section includes its canonical HTML URL.", "",
    ...pages.flatMap((page) => [page.markdown, "", "---", ""]),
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
    const body = htmlToMarkdown(html, canonicalUrl);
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
  await fs.writeFile(path.join(DIST_DIR, "llms.txt"), compactIndex(englishPages, "en"), "utf8");
  await fs.writeFile(path.join(DIST_DIR, "llms-full.txt"), fullCollection(englishPages, "en"), "utf8");
  await fs.writeFile(path.join(DIST_DIR, "llms-es.txt"), compactIndex(spanishPages, "es"), "utf8");
  await fs.writeFile(path.join(DIST_DIR, "llms-full-es.txt"), fullCollection(spanishPages, "es"), "utf8");
  console.log(`Generated ${pages.length} Markdown mirrors (${spanishPages.length} Spanish) plus English and Spanish llms indexes.`);
}

await main();
