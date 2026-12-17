// Start the local app separately. Run: node --test tests/public.smoke.mjs
import assert from "node:assert/strict";
import { randomInt, randomUUID } from "node:crypto";
import test from "node:test";
import { records } from "../lib/catalog/model.ts";
import { ru } from "../lib/catalog/ru.ts";
import { kz } from "../lib/catalog/kz.ts";
import { en } from "../lib/catalog/en.ts";

const port = process.env.SMOKE_PORT ?? "3000";
assert.ok(/^[1-9]\d{0,4}$/.test(port) && Number(port) <= 65535, "Invalid SMOKE_PORT");
const local = new URL(`http://127.0.0.1:${port}`).origin;
const site = "https://istep.kz";
const legacy = "/ai-vibe-coding-astana";
const catalog = { ru, kk: kz, en };
const slugs = Object.keys(records).filter(slug => records[slug].published);
const paths = ["/", legacy, ...slugs.map(slug => `/courses/${slug}`)];

// Public URLs are only expectations. Never follow links, redirects or form actions.
async function request(path, options) {
  assert.ok(path.startsWith("/"));
  return fetch(local + path, { ...options, redirect: "error", signal: AbortSignal.timeout(30_000) });
}

async function get(path, type) {
  const response = await request(path);
  assert.equal(response.status, 200, path);
  assert.match(response.headers.get("content-type") ?? "", type, path);
  return response.text();
}

function alternates(path) {
  const base = site + path;
  return { ru: base, kk: `${base}?lang=kk`, en: `${base}?lang=en`, "x-default": base };
}

// Next streams metadata, so inspect the entire response, excluding hydration scripts.
function decode(value) {
  const entities = { amp: "&", quot: '"', lt: "<", gt: ">", "#x27": "'", "#39": "'" };
  return value.replace(/&(amp|quot|lt|gt|#x27|#39);/g, (_, key) => entities[key]);
}

function text(value) {
  return decode(value.replace(/<[^>]*>/g, "")).replace(/\s+/g, " ").trim();
}

function attrs(tag) {
  return Object.fromEntries([...tag.matchAll(/\s([\w:-]+)="([^"]*)"/g)]
    .map(([, key, value]) => [key.toLowerCase(), decode(value)]));
}

function one(items, label) {
  assert.equal(items.length, 1, `Expected one ${label}, got ${items.length}`);
  return items[0];
}

function checkAlternates(links, path) {
  const variants = links.filter(link => link.rel === "alternate" && link.hreflang);
  assert.equal(variants.length, 4, `hreflang: ${path}`);
  const urls = variants.map(link => [link.hreflang, new URL(link.href).href]);
  assert.deepEqual(Object.fromEntries(urls), alternates(path));
}

test("robots.txt advertises the public sitemap", async () => {
  const robots = await get("/robots.txt", /^text\/plain/);
  assert.ok(robots.split(/\r?\n/).includes(`Sitemap: ${site}/sitemap.xml`));
  assert.match(robots, /User-Agent: GPTBot/);
  assert.match(robots, /User-Agent: ClaudeBot/);
  assert.doesNotMatch(robots, /^Disallow: \/$/m);
});

test("llms.txt describes iStep courses in three languages", async () => {
  const summary = await get("/llms.txt", /^text\/plain/);
  const full = await get("/llms-full.txt", /^text\/plain/);
  for (const body of [summary, full]) {
    assert.match(body, /iStep/);
    assert.match(body, /Астан/);
    assert.match(body, /вайб-кодинг/i);
    assert.match(body, /жасанды интеллект/i);
    assert.match(body, /https:\/\/istep\.kz\/\?lang=kk/);
    assert.match(body, /https:\/\/istep\.kz\/\?lang=en/);
    assert.match(body, /\/courses\/vibe-coding/);
  }
});

test("sitemap: home, legacy course and published programs in RU, KK and EN", async t => {
  const xml = await get("/sitemap.xml", /^(application|text)\/xml/);
  const entries = [...xml.matchAll(/<url>([\s\S]*?)<\/url>/g)].map(([, body]) => ({
    loc: decode(one([...body.matchAll(/<loc>([^<]+)<\/loc>/g)], "loc")[1].trim()),
    links: (body.match(/<xhtml:link\b[^>]*>/g) ?? []).map(attrs),
  }));
  const expected = paths.flatMap(path => Object.keys(catalog).map(lang => alternates(path)[lang]));
  assert.equal(slugs.length, Object.keys(records).filter(slug => records[slug].published).length);
  assert.ok(slugs.includes("hr-analytics"));
  assert.ok(slugs.includes("hr-strategy"));
  assert.ok(slugs.includes("hr-management"));
  assert.deepEqual(entries.map(entry => entry.loc).sort(), expected.sort());

  const titles = new Set();
  const descriptions = new Set();
  for (const { loc, links } of entries) {
    const { pathname, search, searchParams } = new URL(loc);
    const lang = searchParams.get("lang") ?? "ru";
    await t.test(pathname + search, async () => {
      checkAlternates(links, pathname);
      const raw = await get(pathname + search, /^text\/html/);
      const schemas = [];
      const html = raw.replace(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi, (_, tag, body) => {
        if (attrs(tag).type === "application/ld+json") schemas.push(JSON.parse(body));
        return "";
      }).replace(/<style\b[^>]*>[\s\S]*?<\/style>|<!--[\s\S]*?-->/gi, "");
      assert.equal(attrs(one(html.match(/<html\b[^>]*>/gi) ?? [], "html")).lang, lang);
      const { title, description } = checkMetadata(html, pathname, lang, loc);
      assert.ok(!titles.has(title), `Duplicate title: ${title}`);
      assert.ok(!descriptions.has(description), `Duplicate description: ${description}`);
      titles.add(title);
      descriptions.add(description);

      const main = one([...html.matchAll(/<main\b[^>]*>([\s\S]*?)<\/main>/gi)], "main")[1];
      const heading = text(one([...main.matchAll(/<h1\b[^>]*>([\s\S]*?)<\/h1>/gi)], "h1")[1]);
      assert.ok(heading);
      if (pathname === "/" && lang === "ru") assert.match(heading, /Курсы ИИ и вайб-кодинга/);
      if (pathname === "/" && lang === "kk") assert.match(heading, /вайб-кодинг/i);
      if (pathname === "/" && lang === "en") assert.match(heading, /vibe coding/i);
      if (pathname === "/") {
        const pageLinks = (html.match(/<a\b[^>]*>/g) ?? []).map(tag => attrs(tag).href);
        const solutionsHref = lang === "ru" ? "/#demos" : `/?lang=${lang}#demos`;
        assert.ok(pageLinks.includes(solutionsHref), solutionsHref);
      }
      const slug = pathname.startsWith("/courses/") ? pathname.slice("/courses/".length) : null;
      checkSections(main, pathname, lang, slug);
      checkSchemas(schemas, pathname, lang, loc, heading, slug);
    });
  }
});

function checkMetadata(html, path, lang, loc) {
  const links = (html.match(/<link\b[^>]*>/gi) ?? []).map(attrs);
  const canonical = one(links.filter(link => link.rel === "canonical"), "canonical");
  assert.equal(new URL(canonical.href).href, loc);
  checkAlternates(links, path);

  const tags = (html.match(/<meta\b[^>]*>/gi) ?? []).map(attrs);
  function meta(key) {
    const value = one(tags.filter(tag => (tag.name ?? tag.property) === key), key).content;
    assert.ok(value?.trim(), key);
    return value;
  }
  const title = text(one([...html.matchAll(/<title>([^<]*)<\/title>/gi)], "title")[1]);
  const description = meta("description");
  assert.match(title, /iStep/);
  assert.doesNotMatch(meta("robots"), /noindex|nofollow/i);
  assert.equal(meta("og:title"), title);
  assert.equal(new URL(meta("og:url")).href, loc);
  assert.equal(new URL(meta("og:image")).origin, site);
  meta("og:description");
  if (path !== legacy) {
    assert.equal(meta("og:locale"), { ru: "ru_KZ", kk: "kk_KZ", en: "en_US" }[lang]);
  }
  if (path === "/" && lang === "ru") {
    assert.equal(title, "iStep — Курсы ИИ, вайб-кодинг, ITIL и управление проектами в Астане");
    assert.equal(description, "Курсы ИИ и вайб-кодинга в Астане: корпоративное обучение ChatGPT, Cursor, ITIL и управлению проектами. Очно и онлайн по Казахстану и всему миру.");
  }
  return { title, description };
}

function checkSections(main, path, lang, slug) {
  const sections = [...main.matchAll(/<section\b([^>]*)>([\s\S]*?)<\/section>/gi)];
  assert.equal(sections.length, main.match(/<section\b/gi)?.length);
  for (const [, tag, body] of sections) {
    const content = body.replace(/<h[1-6]\b[^>]*>[\s\S]*?<\/h[1-6]>/gi, "");
    assert.match(text(content), /[\p{L}\d]/u, `Empty section: ${attrs(tag).id ?? tag}`);
  }
  const section = id => one(sections.filter(([, tag]) => attrs(tag).id === id), `#${id}`)[2];
  if (path === "/") {
    const grid = section("courses");
    assert.equal(grid.match(/<article\b/g)?.length, 6);
    assert.equal(grid.match(/<select\b/g)?.length, 3);
    assert.ok(text(grid).includes(catalog[lang].labels.showAll));
    if (lang === "kk") {
      assert.match(text(grid), /сағ/);
      assert.doesNotMatch(text(grid), /\d+\s+hours?\b/i);
    }
    const hrefs = (main.match(/<a\b[^>]*>/g) ?? []).map(tag => attrs(tag).href);
    for (const id of slugs.slice(0, 6)) {
      const href = lang === "ru" ? `/courses/${id}` : `/courses/${id}?lang=${lang}`;
      assert.ok(hrefs.includes(href), href);
    }
    assert.doesNotMatch(main, /(?:id="|href="\/?#)(?:cases|reviews|online-courses|video-courses)"/i);
    const demos = section("demos");
    const demoTitle = { ru: "Примеры ИИ решений", kk: "ЖИ шешімдерінің мысалдары", en: "Examples of AI solutions" }[lang];
    const accounting = { ru: "Бухгалтерия", kk: "Бухгалтерия", en: "Accounting" }[lang];
    assert.ok(text(demos).includes(demoTitle), demoTitle);
    assert.ok(text(demos).includes(accounting), accounting);
    assert.doesNotMatch(text(main), /Где можно применить ИИ|Where AI can be applied|ЖИ-ді қайда қолдануға болады/);
  }
  const form = section("contact");
  assert.match(form, /<form\b[^>]*action="\/api\/proposal"/);
  const programs = (form.match(/<input\b[^>]*>/g) ?? []).map(attrs)
    .filter(input => input.name === "programs" && input.type === "checkbox");
  assert.deepEqual(programs.map(input => input.value).sort(), [...slugs].sort());
  if (slug) assert.deepEqual(programs.filter(input => "checked" in input).map(input => input.value), [slug]);
}

function checkSchemas(schemas, path, lang, loc, heading, slug) {
  for (const schema of schemas) assert.equal(schema["@context"], "https://schema.org");
  const schema = type => one(schemas.filter(item => item["@type"] === type), type);
  const org = schema("Organization");
  assert.equal(org.name, "iStep");
  assert.equal(org["@id"], `${site}/#organization`);
  if (path === "/") {
    assert.equal(schema("WebSite").publisher["@id"], org["@id"]);
    assert.equal(schema("FAQPage").mainEntity.length, 13);
    assert.equal(schema("ItemList").numberOfItems, slugs.length);
    return;
  }
  const course = schema("Course");
  assert.equal(course.name, heading);
  assert.ok(course.description?.trim());
  assert.equal(course.provider["@id"], org["@id"]);
  assert.equal(course.hasCourseInstance["@type"], "CourseInstance");
  assert.equal(course.hasCourseInstance.courseWorkload, `PT${slug ? records[slug].hours : 6}H`);
  if (path === legacy) {
    assert.equal(new URL(course.offers.url).href, loc);
    return;
  }
  assert.equal(heading, catalog[lang].programs[slug].title);
  assert.equal(course.inLanguage, lang);
  assert.equal(course.url, loc);
  assert.ok(course.teaches.length > 0);
  const crumbs = schema("BreadcrumbList").itemListElement;
  assert.deepEqual(crumbs.map(item => item.position), [1, 2, 3]);
  assert.equal(crumbs.at(-1).name, heading);
  assert.equal(new URL(crumbs.at(-1).item).pathname, path);
}

// Synthetic draft only: the server validates it; delivery is a separate browser action.
const draft = {
  locale: "ru", service: "training", name: "Тест", company: "Smoke Test", city: "Астана",
  phone: `+1 202 555 01${String(randomInt(100)).padStart(2, "0")}`, email: "test@example.invalid",
  participants: "12", format: "online", aiLevel: "none", programs: slugs.slice(0, 2),
  package: "", comment: `Smoke ${randomUUID()}`, website: "", consent: true,
  policyVersion: "47cb9ad09649",
};

async function validate(overrides, expectedStatus) {
  const response = await request("/api/proposal", {
    method: "POST",
    headers: { Origin: local, "Content-Type": "application/json" },
    body: JSON.stringify({ ...draft, ...overrides }),
  });
  const result = await response.json();
  assert.equal(response.status, expectedStatus, JSON.stringify(result));
  return result;
}

test("proposal: validates multiple programs and rejects a repeated draft", async () => {
  const result = await validate({}, 200);
  assert.equal(result.status, "validated");
  assert.ok(Number.isFinite(Date.parse(result.validatedAt)));
  assert.deepEqual(await validate({}, 409), { error: "duplicate" });
});

for (const [field, value, code = field] of [
  ["name", " "], ["phone", "123"], ["email", "invalid"], ["participants", "0"],
  ["format", ""], ["aiLevel", ""], ["consent", false], ["policyVersion", "", "consent"],
  ["programs", [slugs[0], slugs[0]], "invalid"],
]) {
  test(`proposal: rejects invalid ${field}`, async () => {
    assert.deepEqual(await validate({ [field]: value }, 422), { error: code });
  });
}
