#!/usr/bin/env node
import { existsSync, readFileSync, readdirSync } from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";
import TOML from "@iarna/toml";
import { D1_ID } from "./release-mode.mjs";

const ORIGIN = "https://entrycardguide.com";

function readSitemapLocs(publicDir, langDir) {
  const file = path.join(publicDir, langDir, "sitemap.xml");
  const xml = readFileSync(file, "utf8");
  return new Set(
    [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => new URL(m[1].trim()).pathname),
  );
}

function htmlPathFor(publicDir, urlPath) {
  if (urlPath === "/") return path.join(publicDir, "index.html");
  return path.join(publicDir, urlPath.replace(/^\/+/, ""), "index.html");
}

function sitemapLangFor(urlPath) {
  if (urlPath.startsWith("/zh-hant/")) return "zh-hant";
  if (urlPath.startsWith("/zh/")) return "zh";
  return "en";
}

function isStaticRelease(root) {
  const wranglerPath = path.join(root, "wrangler.toml");
  if (!existsSync(wranglerPath)) return true;
  const config = TOML.parse(readFileSync(wranglerPath, "utf8"));
  const db = config.d1_databases?.find((d) => d.binding === "DB");
  return !D1_ID.test(db?.database_id || "");
}

function isAffiliateEnabled(root) {
  const configPath = path.join(root, "config.toml");
  const config = TOML.parse(readFileSync(configPath, "utf8"));
  return config.params?.affiliate?.enabled !== false;
}

export function checkBingProtection({
  publicDir = process.env.PUBLIC_DIR || "public-release",
  root = process.cwd(),
} = {}) {
  const errors = [];
  const manifestPath = path.join(root, "data/seo/bing-protected-urls.json");
  const manifest = JSON.parse(readFileSync(manifestPath, "utf8"));
  const library = JSON.parse(readFileSync(path.join(root, "data/travel_library_public.json"), "utf8"));
  const titlesToml = TOML.parse(readFileSync(path.join(root, "data/seo/titles.toml"), "utf8"));

  const sitemaps = {
    en: readSitemapLocs(publicDir, "en"),
    zh: readSitemapLocs(publicDir, "zh"),
    "zh-hant": readSitemapLocs(publicDir, "zh-hant"),
  };

  // 1. Hard gate: every active Bing-protected (+ Google survivor) URL must exist,
  //    stay indexable (no noindex), remain in its sitemap, and keep its exact baseline <title>.
  const protectedPathSet = new Set();
  for (const entry of manifest.protected_urls) {
    protectedPathSet.add(entry.path);
    const file = htmlPathFor(publicDir, entry.path);
    if (!existsSync(file)) {
      errors.push(`protected URL missing built HTML: ${entry.path}`);
      continue;
    }
    const html = readFileSync(file, "utf8");
    if (/name=["']?robots["']?[^>]*content=["']?noindex/i.test(html)) {
      errors.push(`protected URL must NOT be noindex: ${entry.path}`);
    }
    const langDir = sitemapLangFor(entry.path);
    if (!sitemaps[langDir].has(entry.path)) {
      errors.push(`protected URL missing from ${langDir}/sitemap.xml: ${entry.path}`);
    }
    const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
    const gotTitle = titleMatch ? titleMatch[1] : "";
    if (gotTitle !== entry.title) {
      errors.push(
        `protected URL <title> changed for ${entry.path}:\n  expected: ${entry.title}\n  got:      ${gotTitle}`,
      );
    }
  }

  // 2. D1 & D4: /library/ indexing and sitemap boundaries.
  const protectedIsos = new Set(manifest.bing_library_protected_isos);
  const byId = new Map(library.records.map((r) => [r.jurisdiction_id, r]));
  let libIndexed = 0;
  let libNoindex = 0;
  let libZhHantNoindex = 0;

  for (const [langDir, prefix] of [
    ["en", ""],
    ["zh", "/zh"],
    ["zh-hant", "/zh-hant"],
  ]) {
    for (const j of library.jurisdictions) {
      const rec = byId.get(j.id);
      const urlPath = `${prefix}/library/${j.id.toLowerCase()}/`;
      const file = htmlPathFor(publicDir, urlPath);
      if (!existsSync(file)) {
        errors.push(`library HTML missing (must stay HTTP 200): ${urlPath}`);
        continue;
      }
      const html = readFileSync(file, "utf8");
      const hasNoindex = /<meta\s+name=["']?robots["']?\s+content=["']?noindex,follow["']?/i.test(html);
      const inSitemap = sitemaps[langDir].has(urlPath);
      const shouldIndex =
        rec.procedures.length > 0 &&
        ((rec.review_status === "verified" && !j.existing_site_key) || protectedIsos.has(j.id));

      if (shouldIndex) {
        libIndexed++;
        if (hasNoindex) errors.push(`library URL should be indexed (not noindex): ${urlPath}`);
        if (!inSitemap) errors.push(`library URL should be in ${langDir}/sitemap.xml: ${urlPath}`);
      } else {
        libNoindex++;
        if (langDir === "zh-hant") libZhHantNoindex++;
        if (!hasNoindex) errors.push(`library URL should carry noindex,follow: ${urlPath}`);
        if (inSitemap) errors.push(`noindex library URL must NOT be in ${langDir}/sitemap.xml: ${urlPath}`);
      }
    }
  }

  // 3. Static-mode /mcp/ 503 dead-link prevention + robots.txt verification.
  const staticMode = isStaticRelease(root);
  if (staticMode) {
    for (const mcpPath of ["/mcp/", "/zh/mcp/", "/zh-hant/mcp/"]) {
      const file = htmlPathFor(publicDir, mcpPath);
      if (!existsSync(file)) {
        errors.push(`missing MCP page: ${mcpPath}`);
        continue;
      }
      const html = readFileSync(file, "utf8");
      if (/href=["']?[^"'\s>]*\/api\/mcp\/account/i.test(html)) {
        errors.push(`static build must not emit /api/mcp/account hyperlink in ${mcpPath}`);
      }
    }
  }

  if (existsSync(path.join(root, "static/robots.txt"))) {
    errors.push("orphan static/robots.txt must be deleted (layouts/robots.txt is canonical)");
  }
  const robotsTxt = readFileSync(path.join(publicDir, "robots.txt"), "utf8");
  if (!robotsTxt.includes("Disallow: /api/")) {
    errors.push("built robots.txt is missing Disallow: /api/");
  }

  // 4. D2: non-protected English country-form titles must not self-claim "Official Website/Site".
  const contentDirs = readdirSync(path.join(root, "content"), { withFileTypes: true })
    .filter((d) => d.isDirectory() && d.name !== "library")
    .map((d) => d.name);
  const nonProtectedEnForms = [];
  for (const dir of contentDirs) {
    for (const f of readdirSync(path.join(root, "content", dir))) {
      if (!f.endsWith(".md") || f.endsWith(".zh.md") || f.endsWith(".zh-hant.md")) continue;
      if (f === "_index.md" || f === "how-to-fill.md" || f === "landing.md") continue;
      const slug = f.replace(/\.md$/, "");
      const urlPath = `/${dir}/${slug}/`;
      if (protectedPathSet.has(urlPath)) continue;
      nonProtectedEnForms.push(urlPath);
      const html = readFileSync(htmlPathFor(publicDir, urlPath), "utf8");
      const title = (html.match(/<title>([^<]*)<\/title>/i) || [])[1] || "";
      if (/official\s+(website|site)/i.test(title)) {
        errors.push(`non-protected EN form page still claims Official Website/Site in <title>: ${urlPath} -> ${title}`);
      }
    }
  }

  // 5. D3: when affiliate cards are paused in config.toml, zero affiliate slots and zero empty wrappers.
  const affiliateEnabled = isAffiliateEnabled(root);
  if (!affiliateEnabled) {
    const walkHtml = (dir, out = []) => {
      for (const e of readdirSync(dir, { withFileTypes: true })) {
        const p = path.join(dir, e.name);
        if (e.isDirectory()) walkHtml(p, out);
        else if (e.isFile() && e.name.endsWith(".html")) out.push(p);
      }
      return out;
    };
    for (const file of walkHtml(publicDir)) {
      const html = readFileSync(file, "utf8");
      if (/data-affiliate-slot=|data-affiliate-inline/.test(html)) {
        errors.push(`affiliate card rendered while params.affiliate.enabled=false: ${path.relative(publicDir, file)}`);
      }
      if (/<div\s+class=(?:"lg:hidden"|'lg:hidden'|lg:hidden)>\s*<\/div>/.test(html)) {
        errors.push(`empty lg:hidden affiliate wrapper rendered: ${path.relative(publicDir, file)}`);
      }
    }
    for (const aboutPath of ["/about/", "/zh/about/", "/zh-hant/about/"]) {
      const html = readFileSync(htmlPathFor(publicDir, aboutPath), "utf8");
      if (!/Klook/i.test(html) || !/SafetyWing/i.test(html)) {
        errors.push(`affiliate disclosure missing on ${aboutPath}`);
      }
    }
  }

  // 6. D4: all 54 core country zh-hant pages remain indexed and in zh-hant/sitemap.xml.
  for (const dir of contentDirs) {
    const hubPath = `/zh-hant/${dir}/`;
    if (!sitemaps["zh-hant"].has(hubPath)) {
      errors.push(`core zh-hant country hub missing from sitemap: ${hubPath}`);
    }
  }

  const totalSitemapUrls = sitemaps.en.size + sitemaps.zh.size + sitemaps["zh-hant"].size;
  return {
    errors,
    summary: {
      protectedChecked: manifest.protected_urls.length,
      retiredRecorded: manifest.retired_urls.length,
      sitemapCounts: {
        en: sitemaps.en.size,
        zh: sitemaps.zh.size,
        "zh-hant": sitemaps["zh-hant"].size,
        total: totalSitemapUrls,
      },
      library: {
        indexed: libIndexed,
        noindex: libNoindex,
        zhHantNoindex: libZhHantNoindex,
      },
      nonProtectedEnFormsChecked: nonProtectedEnForms.length,
      affiliateEnabled,
      staticMode,
    },
  };
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  const publicDir = process.env.PUBLIC_DIR || process.argv[2] || "public-release";
  const { errors, summary } = checkBingProtection({ publicDir });
  if (errors.length) {
    console.error(`Bing protection & D1-D4 gate failed (${errors.length}):\n${errors.slice(0, 40).join("\n")}`);
    process.exit(1);
  }
  console.log(
    `Bing protection & D1-D4 gate passed: ${summary.protectedChecked} protected URLs verified (200/index/sitemap/exact title), ` +
      `sitemaps=${summary.sitemapCounts.en}/${summary.sitemapCounts.zh}/${summary.sitemapCounts["zh-hant"]} (total ${summary.sitemapCounts.total}), ` +
      `library indexed=${summary.library.indexed} noindex=${summary.library.noindex} (zh-hant noindex=${summary.library.zhHantNoindex}), ` +
      `D2 non-protected EN forms=${summary.nonProtectedEnFormsChecked}, affiliateEnabled=${summary.affiliateEnabled}, staticMode=${summary.staticMode}`,
  );
}
