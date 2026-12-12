import test from "node:test";
import assert from "node:assert/strict";
import { cpSync, existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";
import { checkBingProtection } from "../scripts/check-bing-protection.mjs";
import { indexedLibraryIds } from "../scripts/library-index-policy.mjs";

const ROOT = path.resolve(import.meta.dirname, "..");
const PUBLIC_DIR = process.env.PUBLIC_DIR || path.join(ROOT, "public-release");

test("manifest contains all 155 active protected URLs (154 Bing + 1 Google survivor) and 1 retired URL", () => {
  const manifest = JSON.parse(readFileSync(path.join(ROOT, "data/seo/bing-protected-urls.json"), "utf8"));
  assert.equal(manifest.protected_urls.length, 155);
  assert.equal(manifest.retired_urls.length, 1);
  assert.deepEqual(manifest.bing_library_protected_isos, ["BN", "CM", "EG", "SR", "TW"]);
  const paths = new Set(manifest.protected_urls.map((u) => u.path));
  assert.equal(paths.size, 155, "protected_urls must have no duplicate paths");
  assert.ok(paths.has("/zh/thailand/tdac/"));
  assert.ok(paths.has("/jamaica/c5/"));
  assert.ok(paths.has("/zh-hant/singapore/how-to-fill/"));
  for (const libUrl of [
    "/library/cm/",
    "/zh/library/bn/",
    "/library/sr/",
    "/zh/library/sr/",
    "/library/eg/",
    "/zh/library/tw/",
  ]) {
    assert.ok(paths.has(libUrl), `Bing-click library URL must be protected: ${libUrl}`);
  }
});

test("shared library-index-policy matches D1 rule: 23 verified non-overlap + 5 Bing protected = 28", () => {
  const library = JSON.parse(readFileSync(path.join(ROOT, "data/travel_library_public.json"), "utf8"));
  const manifest = JSON.parse(readFileSync(path.join(ROOT, "data/seo/bing-protected-urls.json"), "utf8"));
  const indexed = indexedLibraryIds(library, manifest);
  assert.equal(indexed.size, 28);
  for (const keep of ["FR", "DE", "CH", "BN", "CM", "EG", "SR", "TW"]) {
    assert.ok(indexed.has(keep), `expected ${keep} to be indexed`);
  }
  for (const drop of ["DZ", "JP", "KR", "SG", "TH", "NZ", "AF"]) {
    assert.ok(!indexed.has(drop), `expected ${drop} to be non-indexed`);
  }
});

test("public-release passes all Bing 155 protection and D1-D4 invariants", (t) => {
  if (!existsSync(path.join(PUBLIC_DIR, "index.html"))) {
    t.skip("public-release not built yet");
    return;
  }
  const { errors, summary } = checkBingProtection({ publicDir: PUBLIC_DIR, root: ROOT });
  assert.deepEqual(errors, []);
  assert.equal(summary.protectedChecked, 155);
  // Includes one visa photo and document checker per language.
  assert.deepEqual(summary.sitemapCounts, { en: 213, zh: 213, "zh-hant": 213, total: 639 });
  assert.deepEqual(summary.library, { indexed: 84, noindex: 663, zhHantNoindex: 221 });
  assert.equal(summary.nonProtectedEnFormsChecked, 40);
  assert.equal(summary.affiliateEnabled, false);
  assert.equal(summary.staticMode, true);
});

test("protection gate fails loudly if a protected URL becomes noindex or changes <title>", (t) => {
  if (!existsSync(path.join(PUBLIC_DIR, "index.html"))) {
    t.skip("public-release not built yet");
    return;
  }
  const tmp = mkdtempSync(path.join(tmpdir(), "ecg-bing-gate-"));
  try {
    cpSync(PUBLIC_DIR, tmp, { recursive: true });
    const target = path.join(tmp, "jamaica/c5/index.html");
    const original = readFileSync(target, "utf8");
    const mutated = original
      .replace(/<title>[^<]*<\/title>/i, "<title>Mutated Title</title>")
      .replace(/content="?index,follow[^"]*"?/i, 'content="noindex,follow"');
    writeFileSync(target, mutated);

    const { errors } = checkBingProtection({ publicDir: tmp, root: ROOT });
    assert.ok(errors.some((e) => e.includes("protected URL must NOT be noindex: /jamaica/c5/")));
    assert.ok(errors.some((e) => e.includes("protected URL <title> changed for /jamaica/c5/")));
  } finally {
    rmSync(tmp, { recursive: true, force: true });
  }
});
