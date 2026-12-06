// Single source of truth for which /library/{iso}/ destinations stay indexable
// and in the three language sitemaps (mirrors content/library/_content.gotmpl):
//   1. review_status === "verified" AND no dedicated country guide (!existing_site_key)
//   2. OR destination ISO is in data/seo/bing-protected-urls.json bing_library_protected_isos
// Every destination must also have at least one published procedure.
export function indexedLibraryIds(library, manifest) {
  const protectedIsos = new Set(manifest.bing_library_protected_isos || []);
  const byId = new Map(library.records.map((r) => [r.jurisdiction_id, r]));
  const ids = new Set();
  for (const j of library.jurisdictions) {
    const rec = byId.get(j.id);
    if (!rec || !rec.procedures?.length) continue;
    if ((rec.review_status === "verified" && !j.existing_site_key) || protectedIsos.has(j.id)) {
      ids.add(j.id);
    }
  }
  return ids;
}
