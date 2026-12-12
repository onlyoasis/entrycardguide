/**
 * Suggest editable markers on a small, opaque portrait preview. This only
 * measures the outline against a plain light background. It cannot identify
 * faces or decide whether a photo will be accepted.
 */
export function suggestOutline(rgba: Uint8ClampedArray, w: number, h: number) {
  if (!Number.isInteger(w) || !Number.isInteger(h) || w < 48 || h < 48 || rgba.length !== w * h * 4) return null;
  const light = (i: number) => (rgba[i] + 2 * rgba[i + 1] + rgba[i + 2]) / 4;

  // A clear strip above the head sets the local contrast threshold.
  const top = Math.ceil(h * 0.03);
  let low = 255, high = 0;
  for (let i = 0; i < top * w * 4; i += 4) {
    const v = light(i);
    low = Math.min(low, v);
    high = Math.max(high, v);
  }
  if (low < 205 || high - low > 30) return null;
  const threshold = (low + high) / 2 - 36;
  const run = Math.max(2, Math.round(w * 0.012));
  const rows: { x: number; width: number }[] = [];
  let start = 0;
  let peak = 0;
  let chin: { x: number; y: number } | null = null;

  for (let y = top; y < h; y++) {
    // Ignore isolated noise. Reject a second sizable foreground region.
    let left = w, right = -1, streak = 0;
    for (let x = 0; x < w; x++) {
      const i = 4 * (y * w + x);
      streak = light(i) < threshold ? streak + 1 : 0;
      if (streak < run) continue;
      if (right >= 0 && x - run - right > w * 0.06) return null;
      left = Math.min(left, x - run + 1);
      right = x;
    }
    // Keep looking for separated subjects below the proposed chin.
    if (chin) continue;
    const width = right - left + 1;
    if (!rows.length && width < w * 0.04) continue;
    if (width < run || left < run || right >= w - run) return null;
    const x = (left + right) / 2;
    if (!rows.length) start = y;
    if (Math.abs(x - w / 2) > w * 0.22 || (rows.length && Math.abs(x - rows[0].x) > w * 0.1)) return null;
    rows.push({ x, width });
    peak = Math.max(peak, width);

    // The head must broaden from a narrow crown, then taper to a stable
    // neck. Estimate the chin slightly below that transition. All cutoffs
    // are conservative preview heuristics, not document requirements.
    const span = Math.ceil(peak * 0.14);
    if (peak < w * 0.2 || rows.length < Math.max(h * 0.25, peak) + span) continue;
    if (width < peak * 0.3 || rows[0].width > peak * 0.45 || rows.length > peak * 2) return null;
    if (width > peak * 0.7 || rows.slice(-span).some(r => Math.abs(r.width - width) > peak * 0.05)) continue;
    chin = { x, y: y - Math.floor(span / 2) };
  }
  return chin ? { crown: { x: rows[0].x, y: start }, chin } : null;
}
