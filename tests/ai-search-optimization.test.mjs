import { readFileSync } from "node:fs";
import test from "node:test";
import assert from "node:assert/strict";

const path = "/ai-search-optimization/";
const read = (file) => readFileSync(new URL("../dist/" + file, import.meta.url), "utf8");

test("the service is reachable from the existing search journey", () => {
  for (const route of ["", "features/", "seo-aio-strategy/", "blog/how-to-show-up-in-ai-search/"]) {
    assert.ok(read(route + "index.html").includes('href="' + path + '"'), route || "home");
  }
  assert.ok(read("sitemap.xml").includes("https://markethink.ai" + path));
  assert.ok(read("ai-search-optimization.md").includes("AI Search Optimization"));
});

test("the landing page and confirmation share Markethink's primary navigation and footer", () => {
  const links = (html, name) => {
    const nav = html.match(new RegExp('<nav class="' + name + '"[^>]*>([\\s\\S]*?)</nav>'))?.[1];
    assert.ok(nav, name);
    return [...nav.matchAll(/href="([^"]+)"/g)].map(match => match[1]);
  };
  const home = read("index.html");
  for (const route of ["", "thanks/"]) {
    const html = read("ai-search-optimization/" + route + "index.html");
    for (const name of ["mt-desktop-nav", "mt-mobile-menu-nav", "site-footer-nav"]) {
      assert.deepEqual(links(html, name), links(home, name));
      assert.ok(links(html, name).includes(path));
    }
  }
  const landing = read("ai-search-optimization/index.html");
  assert.ok(landing.includes('rel="canonical" href="https://markethink.ai' + path + '"'));
  assert.match(landing, /class="mt-nav-cta" href="#audit"/);
});

test("a visitor can distinguish the sample from an audit request and reach confirmation", () => {
  const page = read("ai-search-optimization/index.html");
  assert.match(page, /Sample audit/i);
  assert.match(page, /fictional/i);
  assert.match(page, /"@type":"Service"/);
  assert.match(page, /href="#audit"/);
  const form = page.match(/<form\b[^>]*data-netlify="true"[^>]*>[\s\S]*?<\/form>/)?.[0];
  assert.ok(form);
  assert.match(form, /name="markethink-marketing-system-audit"/);
  assert.match(form, /name="source" value="ai-search-optimization"/);
  assert.match(form, /name="email"[^>]*required/);
  assert.match(form, /name="company_or_website"[^>]*required/);
  assert.match(form, /data-netlify-recaptcha="true"/);
  assert.match(form, /netlify-honeypot="bot-field"/);
  const action = form.match(/action="\/(.*?)"/)[1];
  assert.match(read(action + "index.html"), /audit request/i);
});

test("both website fields accept normal domains and reject blanks after compilation", () => {
  const page = read("ai-search-optimization/index.html");
  const patterns = [...page.matchAll(/<input [^>]*inputmode="url"[^>]*pattern="([^"]+)"/g)];
  assert.equal(patterns.length, 2);
  for (const [, pattern] of patterns) {
    const valid = new RegExp("^(?:" + pattern + ")$", "v");
    assert.ok(valid.test("example.com"));
    assert.ok(valid.test("https://www.example.com/service/"));
    assert.ok(!valid.test("   "));
  }
});

test("each sample compares published details and shows an edit to the business's own copy", () => {
  const page = read("ai-search-optimization/index.html");
  const samples = page.split("</section>")[0].split('<div class="scenario"').slice(1);
  assert.equal(samples.length, 4);
  for (const [index, report] of samples.entries()) {
    assert.match(report, /Replay sample audit/);
    assert.match(report, /Page reviewed/);
    const original = report.match(/<b>Original copy<\/b> ([^<]+)<\/p>/)?.[1];
    assert.ok(original);
    assert.match(report, /<b>Suggested edit<\/b> [^<]*<mark>[^<]+<\/mark>/);
    if (index === 0) assert.ok(read("index.html").includes(original));
    else assert.match(report, /Fictional comparison/);
  }
});
