/**
 * Photo tools for photo requirements and official form guides ({{< photo-tool >}}).
 *
 * - ZERO network requests and no analytics. The photo is decoded with
 *   createImageBitmap, drawn on canvases and encoded with canvas.toBlob in
 *   this tab; the download is a blob: URL made here. Canvas previews also
 *   keep the page inside its img-src CSP.
 * - Presets come from data/photo_specs through the shortcode's JSON. Sizing,
 *   the file-size search, checks, JPEG density and the PDF wrapper live in
 *   ./lib/photo-fit.ts (tested in tests/photo-fit.test.mjs).
 * - It crops, resizes, turns by 90° and re-encodes. It never changes colour,
 *   background or the face: several governments refuse edited photos.
 */

import {
  analyzePixels,
  checkExistingPhoto,
  checkOutput,
  cropRatio,
  densityFor,
  fitBytes,
  formatBytes,
  inspectImageBytes,
  jpegToPdf,
  outputFormat,
  planPrintSheet,
  planSize,
  setJpegDensity,
  stripJpegMetadata,
  type Check,
  type ExistingPhoto,
  type ExistingPhotoCheck,
  type PhotoPreset,
} from './lib/photo-fit';

interface Preset extends PhotoPreset {
  id: string;
  kind: 'face' | 'passport';
  size: string;
  file: string;
  format: string;
  note: string;
  faceMin?: number;
  faceMax?: number;
  printInW?: number;
  printInH?: number;
}

type Mode = 'maker' | 'checker';

interface Payload {
  t: Record<string, string>;
  p: Preset[];
  mode: Mode;
  scoped: boolean;
}

const INK = '#1A1A1A';
const PAPER = '#FAFAF7';
const VERIFIED = '#0F7356';
const MARK = 'rgba(245, 230, 168, 0.55)';
const MAX_W = 420;
const MAX_H = 520;

function fill(template: string, value: string): string {
  return template.replace('%s', value);
}

function el<K extends keyof HTMLElementTagNameMap>(tag: K, text?: string, className?: string): HTMLElementTagNameMap[K] {
  const node = document.createElement(tag);
  if (text !== undefined) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function toBlob(canvas: HTMLCanvasElement, q: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('encode failed'))), 'image/jpeg', q);
  });
}

/** Map rotated-image coordinates onto the original bitmap. */
function applyRotation(ctx: CanvasRenderingContext2D, rot: number, bw: number, bh: number) {
  if (rot === 90) {
    ctx.translate(bh, 0);
    ctx.rotate(Math.PI / 2);
  } else if (rot === 180) {
    ctx.translate(bw, bh);
    ctx.rotate(Math.PI);
  } else if (rot === 270) {
    ctx.translate(0, bw);
    ctx.rotate(-Math.PI / 2);
  }
}

function wire(root: HTMLElement) {
  const section = root.closest<HTMLElement>('.photo-tool');
  const data = section?.querySelector<HTMLScriptElement>('script[data-photo-tool-data]');
  const select = root.querySelector<HTMLSelectElement>('[data-photo-preset]');
  const specBox = root.querySelector<HTMLElement>('[data-photo-spec]');
  const fileInput = root.querySelector<HTMLInputElement>('[data-photo-file]');
  const stage = root.querySelector<HTMLElement>('[data-photo-stage]');
  const canvas = root.querySelector<HTMLCanvasElement>('[data-photo-canvas]');
  const zoomInput = root.querySelector<HTMLInputElement>('[data-photo-zoom]');
  const rotateBtn = root.querySelector<HTMLButtonElement>('[data-photo-rotate]');
  const makeBtn = root.querySelector<HTMLButtonElement>('[data-photo-make]');
  const result = root.querySelector<HTMLElement>('[data-photo-result]');
  const preview = root.querySelector<HTMLCanvasElement>('[data-photo-preview]');
  const checksList = root.querySelector<HTMLElement>('[data-photo-checks]');
  const resultNote = root.querySelector<HTMLElement>('[data-photo-note]');
  const download = root.querySelector<HTMLAnchorElement>('[data-photo-download]');
  const status = root.querySelector<HTMLElement>('[data-photo-status]');
  const diagnosis = root.querySelector<HTMLElement>('[data-photo-diagnosis]');
  const originalChecks = root.querySelector<HTMLElement>('[data-photo-original-checks]');
  const fixBtn = root.querySelector<HTMLButtonElement>('[data-photo-fix]');
  const pdfNotice = root.querySelector<HTMLElement>('[data-photo-check-pdf]');
  const pdfInput = root.querySelector<HTMLElement>('[data-photo-pdf-input]');
  const printBtn = root.querySelector<HTMLButtonElement>('[data-photo-print]');
  const printNote = root.querySelector<HTMLElement>('[data-photo-print-note]');
  const modeButtons = root.querySelectorAll<HTMLButtonElement>('[data-photo-mode]');
  const presetButtons = root.querySelectorAll<HTMLButtonElement>('[data-photo-preset-choice]');
  if (!section || !data?.textContent || !specBox || !fileInput || !stage || !canvas || !zoomInput || !rotateBtn || !makeBtn || !result || !preview || !checksList || !resultNote || !download || !status ||
      !diagnosis || !originalChecks || !fixBtn || !pdfNotice || !pdfInput || !printBtn || !printNote) return;

  let payload: Payload;
  try {
    payload = JSON.parse(data.textContent) as Payload;
  } catch (e) {
    console.warn('photo-tool: data JSON parse failed', e);
    return;
  }
  const t = payload.t;
  const presets = new Map(payload.p.map((p) => [p.id, p]));
  const makeLabel = makeBtn.textContent ?? '';
  const numbers = new Intl.NumberFormat(document.documentElement.lang);

  let preset: Preset | null = null;
  let bitmap: ImageBitmap | null = null;
  let original: ExistingPhoto | null = null;
  let mode = payload.mode;
  let fileVersion = 0;
  let cropVersion = 0;
  let drag: { x: number; y: number } | null = null;
  let rot = 0;
  let zoom = 1;
  let cx = 0;
  let cy = 0;
  let cssW = 0;
  let cssH = 0;
  let downloadUrl = '';

  const setStatus = (text: string) => {
    status.textContent = text;
  };

  const rotated = () => {
    if (!bitmap) return { w: 0, h: 0 };
    return rot % 180 === 0 ? { w: bitmap.width, h: bitmap.height } : { w: bitmap.height, h: bitmap.width };
  };

  const scale = () => {
    const r = rotated();
    return Math.max(cssW / r.w, cssH / r.h) * zoom;
  };

  /** The crop frame in rotated-image pixels. */
  const frame = () => {
    const s = scale();
    return { fw: cssW / s, fh: cssH / s };
  };

  const clampCenter = () => {
    const r = rotated();
    const { fw, fh } = frame();
    cx = Math.min(Math.max(cx, fw / 2), r.w - fw / 2);
    cy = Math.min(Math.max(cy, fh / 2), r.h - fh / 2);
  };

  const layout = () => {
    if (!bitmap) return;
    const r = rotated();
    const aspect = (preset && cropRatio(preset)) ?? r.w / r.h;
    const room = Math.min(MAX_W, stage.clientWidth || MAX_W);
    cssW = room;
    cssH = room / aspect;
    if (cssH > MAX_H) {
      cssH = MAX_H;
      cssW = MAX_H * aspect;
    }
    const dpr = window.devicePixelRatio || 1;
    canvas.width = Math.round(cssW * dpr);
    canvas.height = Math.round(cssH * dpr);
    canvas.style.width = `${cssW}px`;
    canvas.style.height = `${cssH}px`;
  };

  const drawGuides = (ctx: CanvasRenderingContext2D) => {
    if (!preset || preset.kind !== 'face') return;
    ctx.save();
    ctx.strokeStyle = VERIFIED;
    ctx.lineWidth = 1;
    ctx.setLineDash([4, 4]);
    ctx.beginPath();
    ctx.moveTo(cssW / 2, 0);
    ctx.lineTo(cssW / 2, cssH);
    ctx.stroke();
    if (preset.faceMin && preset.faceMax) {
      const top = ((1 - preset.faceMax / 100) / 2) * cssH;
      const chinA = top + (preset.faceMin / 100) * cssH;
      const chinB = top + (preset.faceMax / 100) * cssH;
      ctx.fillStyle = MARK;
      ctx.fillRect(0, chinA, cssW, chinB - chinA);
      ctx.beginPath();
      ctx.moveTo(0, top);
      ctx.lineTo(cssW, top);
      ctx.moveTo(0, chinA);
      ctx.lineTo(cssW, chinA);
      ctx.moveTo(0, chinB);
      ctx.lineTo(cssW, chinB);
      ctx.stroke();
      ctx.setLineDash([]);
      ctx.font = '11px "Geist Mono", ui-monospace, monospace';
      const label = (text: string, y: number) => {
        const w = ctx.measureText(text).width + 8;
        ctx.fillStyle = PAPER;
        ctx.fillRect(4, y - 14, w, 14);
        ctx.fillStyle = INK;
        ctx.fillText(text, 8, y - 3);
      };
      const eyes = top + (chinA + chinB - 2 * top) * 0.20;
      ctx.save();
      ctx.globalAlpha = 0.65;
      ctx.setLineDash([6, 3]);
      ctx.beginPath();
      ctx.moveTo(0, eyes);
      ctx.lineTo(cssW, eyes);
      ctx.stroke();
      label(t.guide_eyes, eyes);
      ctx.restore();
      label(t.guide_top, top);
      label(t.guide_chin, chinB);
    }
    ctx.restore();
  };

  const draw = () => {
    if (!bitmap) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const dpr = window.devicePixelRatio || 1;
    const s = scale();
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = PAPER;
    ctx.fillRect(0, 0, cssW, cssH);
    ctx.save();
    ctx.imageSmoothingQuality = 'high';
    ctx.translate(cssW / 2, cssH / 2);
    ctx.scale(s, s);
    ctx.translate(-cx, -cy);
    applyRotation(ctx, rot, bitmap.width, bitmap.height);
    ctx.drawImage(bitmap, 0, 0);
    ctx.restore();
    drawGuides(ctx);
  };

  const resetView = () => {
    if (!bitmap) return;
    zoom = 1;
    zoomInput.value = '1';
    layout();
    const r = rotated();
    cx = r.w / 2;
    cy = r.h / 2;
    clampCenter();
    draw();
  };

  const clearResult = () => {
    cropVersion++;
    result.hidden = true;
    printBtn.onclick = null;
    if (downloadUrl) URL.revokeObjectURL(downloadUrl);
    downloadUrl = '';
    download.href = '#photo-tool';
  };

  const showSpec = () => {
    specBox.replaceChildren();
    if (!preset) {
      specBox.hidden = true;
      return;
    }
    const facts = el('dl', undefined, 'photo-facts');
    for (const [label, value] of [
      [t.size, preset.size],
      [t.file, preset.file],
      [t.format, preset.format],
    ]) {
      const row = el('div');
      row.append(el('dt', label), el('dd', value));
      facts.append(row);
    }
    specBox.append(facts);
    if (preset.note) specBox.append(el('p', preset.note, 'm-0 mt-2'));
    const extra: string[] = [];
    if (preset.outW && preset.outH) extra.push(fill(t.output, `${preset.outW} × ${preset.outH} px`));
    if (!preset.kbMin && !preset.kbMax) extra.push(t.no_limit);
    if (extra.length) specBox.append(el('p', extra.join(' '), 'text-xs text-muted m-0 mt-2'));
    specBox.hidden = false;
  };

  const showDiagnosis = () => {
    diagnosis.hidden = mode !== 'checker' || !preset || !original;
    if (diagnosis.hidden || !preset || !original) return;
    const { inspection, w, h, bytes } = original;
    const format = inspection.format === 'unknown' ? t.check_unknown : inspection.format === 'jpg' ? 'JPEG' : inspection.format.toUpperCase();
    const tags = [
      inspection.exif && 'EXIF', inspection.xmp && 'XMP', inspection.icc && 'ICC',
      inspection.suspicious && t.check_script,
    ].filter(Boolean).join(', ');
    const exactBytes = fill(t.exact_bytes, numbers.format(bytes));
    const size = bytes < 1000 ? exactBytes : `${formatBytes(bytes)} (${exactBytes})`;
    const labels: Record<ExistingPhotoCheck['key'], string> = {
      format: fill(t.check_format, format),
      extension: t.check_extension,
      pixels: fill(t.check_pixels, `${w} × ${h} px`),
      ratio: fill(t.check_ratio, `${Number(((w ?? 0) / (h ?? 1)).toFixed(3))}:1`),
      bytes: fill(t.check_bytes, size),
      sharpness: original.visual?.blurry ? t.check_sharpness_warn : t.check_sharpness_ok,
      background: original.visual?.bgOk ? t.check_background_ok : t.check_background_warn,
      metadata: tags ? fill(t.check_metadata_warn, tags) : t.check_metadata_ok,
    };
    originalChecks.replaceChildren(...checkExistingPhoto(preset, original).map(({ key, status }) => {
      const icon = status === 'ok' ? '✓' : status === 'warn' ? '⚠' : '✗';
      const li = el('li', undefined, status === 'ok' ? 'text-verified' : status === 'fail' ? 'text-scam' : undefined);
      const mark = el('span', `${icon} `, 'font-mono');
      mark.setAttribute('aria-hidden', 'true');
      li.append(mark, document.createTextNode(status === 'fail' && key !== 'extension' ? `${labels[key]} · ${t.fail}` : labels[key]));
      return li;
    }));
    pdfNotice.hidden = inspection.format !== 'pdf';
    fixBtn.hidden = !bitmap;
  };

  const syncMode = () => {
    const checker = mode === 'checker';
    for (const button of modeButtons) button.setAttribute('aria-pressed', String(button.dataset.photoMode === mode));
    const acceptsPDF = checker && preset?.formats?.includes('pdf');
    pdfInput.hidden = !acceptsPDF;
    fileInput.accept = 'image/jpeg,image/png,image/webp,image/heic,image/heif' + (acceptsPDF ? ',application/pdf,.pdf' : '');
    stage.hidden = checker || !bitmap || !preset;
    if (!stage.hidden) {
      layout();
      clampCenter();
      draw();
    }
    showDiagnosis();
  };

  const switchMode = (next: Mode) => {
    if (mode === next) return;
    mode = next;
    clearResult();
    const isPDF = original?.inspection.format === 'pdf';
    setStatus(isPDF && mode === 'maker' ? t.err_pdf_input : !bitmap && original && !isPDF ? t.err_read : '');
    syncMode();
  };

  const clearOriginal = () => {
    fileVersion++;
    original = null;
    bitmap?.close();
    bitmap = null;
    rot = 0;
    zoom = 1;
    zoomInput.value = '1';
    drag = null;
  };

  const choose = (id: string) => {
    const next = presets.get(id) ?? null;
    if (payload.scoped && preset !== next) {
      clearOriginal();
      fileInput.value = '';
    }
    preset = next;
    if (select) select.value = preset?.id ?? '';
    for (const button of presetButtons) button.setAttribute('aria-pressed', String(button.dataset.photoPresetChoice === preset?.id));
    fileInput.disabled = !preset;
    showSpec();
    clearResult();
    setStatus('');
    syncMode();
    if (bitmap) resetView();
  };

  select?.addEventListener('change', () => choose(select.value));
  for (const button of presetButtons) {
    button.addEventListener('click', () => choose(button.dataset.photoPresetChoice ?? ''));
  }
  for (const button of modeButtons) {
    button.addEventListener('click', () => switchMode(button.dataset.photoMode === 'checker' ? 'checker' : 'maker'));
  }
  fixBtn.addEventListener('click', () => {
    switchMode('maker');
    canvas.focus();
  });

  fileInput.addEventListener('change', async () => {
    const file = fileInput.files?.[0];
    if (!file) return;
    clearOriginal();
    const version = fileVersion;
    clearResult();
    syncMode();
    setStatus(t.working);
    try {
      const inspection = inspectImageBytes(new Uint8Array(await file.arrayBuffer()), file.name);
      if (version !== fileVersion) return;
      original = { inspection, bytes: file.size };
      // A PDF is inspected as a file only. Other formats, including SVG, never
      // reach the decoder unless they match a supported raster signature.
      if (inspection.format === 'pdf') {
        setStatus(mode === 'checker' ? '' : t.err_pdf_input);
        showDiagnosis();
        return;
      }
      if (inspection.format === 'unknown') throw new Error('unsupported format');

      const next = await createImageBitmap(file, { imageOrientation: 'from-image' });
      if (version !== fileVersion) {
        next.close();
        return;
      }
      bitmap = next;
      original.w = bitmap.width;
      original.h = bitmap.height;
      const sample = document.createElement('canvas');
      const factor = Math.min(1, 384 / Math.max(bitmap.width, bitmap.height));
      sample.width = Math.max(1, Math.round(bitmap.width * factor));
      sample.height = Math.max(1, Math.round(bitmap.height * factor));
      const ctx = sample.getContext('2d', { colorSpace: 'srgb' });
      if (ctx) {
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, sample.width, sample.height);
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(bitmap, 0, 0, sample.width, sample.height);
        const { data } = ctx.getImageData(0, 0, sample.width, sample.height);
        original.visual = analyzePixels(data, sample.width, sample.height);
      }
      resetView();
      setStatus('');
    } catch {
      if (version !== fileVersion) return;
      setStatus(t.err_read);
    }
    syncMode();
  });

  zoomInput.addEventListener('input', () => {
    clearResult();
    zoom = Number(zoomInput.value) || 1;
    clampCenter();
    draw();
  });

  rotateBtn.addEventListener('click', () => {
    rot = (rot + 90) % 360;
    clearResult();
    resetView();
  });

  // Drag to move the photo inside the frame.
  canvas.addEventListener('pointerdown', (event) => {
    if (!bitmap) return;
    drag = { x: event.clientX, y: event.clientY };
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (!drag) return;
    clearResult();
    const s = scale();
    cx -= (event.clientX - drag.x) / s;
    cy -= (event.clientY - drag.y) / s;
    drag = { x: event.clientX, y: event.clientY };
    clampCenter();
    draw();
  });
  const endDrag = () => {
    drag = null;
  };
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  canvas.addEventListener('keydown', (event) => {
    if (!bitmap) return;
    const step = 10 / scale();
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [step, 0],
      ArrowRight: [-step, 0],
      ArrowUp: [0, step],
      ArrowDown: [0, -step],
    };
    if (moves[event.key]) {
      cx += moves[event.key][0];
      cy += moves[event.key][1];
    } else if (event.key === '+' || event.key === '=') {
      zoom = Math.min(4, zoom + 0.1);
    } else if (event.key === '-' || event.key === '_') {
      zoom = Math.max(1, zoom - 0.1);
    } else return;
    event.preventDefault();
    clearResult();
    zoomInput.value = String(zoom);
    clampCenter();
    draw();
  });

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => {
      if (!bitmap || stage.hidden) return;
      layout();
      clampCenter();
      draw();
    }, 150);
  });

  /** Draw the current crop at w × h on a fresh white canvas. */
  const render = (w: number, h: number): HTMLCanvasElement => {
    const out = document.createElement('canvas');
    out.width = w;
    out.height = h;
    const ctx = out.getContext('2d', { colorSpace: 'srgb' });
    if (!ctx || !bitmap) return out;
    const { fw, fh } = frame();
    ctx.fillStyle = '#FFFFFF';
    ctx.fillRect(0, 0, w, h);
    ctx.imageSmoothingQuality = 'high';
    ctx.translate(w / 2, h / 2);
    ctx.scale(w / fw, h / fh);
    ctx.translate(-cx, -cy);
    applyRotation(ctx, rot, bitmap.width, bitmap.height);
    ctx.drawImage(bitmap, 0, 0);
    return out;
  };

  const checkLine = (text: string, checks: Pick<Check, 'ok'>[]) => {
    const li = el('li');
    if (checks.length) {
      const ok = checks.every((c) => c.ok);
      li.className = ok ? 'text-verified' : 'text-scam';
      li.append(el('span', ok ? '✓ ' : '✗ ', 'font-mono'));
      li.setAttribute('aria-label', `${text}: ${ok ? t.pass : t.fail}`);
    } else {
      li.append(el('span', '· ', 'font-mono text-muted'));
    }
    li.append(document.createTextNode(text));
    return li;
  };

  const setupPrint = (p: Preset, finished: HTMLCanvasElement) => {
    const sheet = p.kind === 'face' && p.mmW && p.mmH
      ? planPrintSheet(p.printInW ? p.printInW * 25.4 : p.mmW, p.printInH ? p.printInH * 25.4 : p.mmH)
      : null;
    printBtn.hidden = !sheet;
    printNote.hidden = !sheet;
    if (!sheet) return;
    printBtn.onclick = async () => {
      const version = cropVersion;
      printBtn.disabled = true;
      setStatus('');
      try {
        const paper = document.createElement('canvas');
        paper.width = sheet.w;
        paper.height = sheet.h;
        const ctx = paper.getContext('2d', { colorSpace: 'srgb' });
        if (!ctx) throw new Error('canvas unavailable');
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, sheet.w, sheet.h);
        ctx.imageSmoothingQuality = 'high';
        for (let row = 0; row < sheet.rows; row++) {
          for (let col = 0; col < sheet.cols; col++) {
            ctx.drawImage(finished, sheet.x + col * sheet.photoW, sheet.y + row * sheet.photoH, sheet.photoW, sheet.photoH);
          }
        }
        ctx.strokeStyle = INK;
        ctx.beginPath();
        for (const line of sheet.lines) {
          ctx.moveTo(Math.min(line.x1, sheet.w - 1) + 0.5, Math.min(line.y1, sheet.h - 1) + 0.5);
          ctx.lineTo(Math.min(line.x2, sheet.w - 1) + 0.5, Math.min(line.y2, sheet.h - 1) + 0.5);
        }
        ctx.stroke();
        const jpeg = new Uint8Array(await (await toBlob(paper, 0.95)).arrayBuffer());
        if (version !== cropVersion) return;
        const dense = setJpegDensity(stripJpegMetadata(jpeg), sheet.dpi);
        const url = URL.createObjectURL(new Blob([dense], { type: 'image/jpeg' }));
        const link = el('a');
        link.href = url;
        link.download = `${p.id}-4x6-300dpi.jpg`;
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 30_000);
      } catch {
        if (version === cropVersion) setStatus(t.err_encode);
      } finally {
        printBtn.disabled = false;
      }
    };
  };

  makeBtn.addEventListener('click', async () => {
    if (!bitmap || !preset) return;
    const p = preset;
    clearResult();
    const version = cropVersion;
    makeBtn.disabled = true;
    makeBtn.textContent = t.working;
    setStatus('');
    try {
      const format = outputFormat(p);
      const { fw, fh } = frame();
      const start = planSize(p, fw, fh);
      // Keep only the latest size's canvas: large outputs are tens of MB each.
      const held = { key: '', canvas: null as HTMLCanvasElement | null };
      const canvasAt = (w: number, h: number): HTMLCanvasElement => {
        const key = `${w}x${h}`;
        if (held.key !== key || !held.canvas) {
          held.key = key;
          held.canvas = render(w, h);
        }
        return held.canvas;
      };
      const encode = async (w: number, h: number, q: number): Promise<Blob> => {
        if (version !== cropVersion) throw new Error('crop changed');
        const jpeg = new Uint8Array(await (await toBlob(canvasAt(w, h), q)).arrayBuffer());
        const mmW = p.printInW ? p.printInW * 25.4 : p.mmW;
        const dense = setJpegDensity(stripJpegMetadata(jpeg), densityFor(w, mmW));
        return format === 'pdf'
          ? new Blob([jpegToPdf(dense, w, h)], { type: 'application/pdf' })
          : new Blob([dense], { type: 'image/jpeg' });
      };
      const fit = await fitBytes(encode, p, start);
      const outputInspection = format === 'jpg'
        ? inspectImageBytes(new Uint8Array(await fit.out.arrayBuffer()))
        : null;
      if (version !== cropVersion) return;
      const { w, h } = fit.size;

      // Preview: the finished pixels, scaled to fit the column.
      const finished = canvasAt(w, h);
      const pw = Math.min(240, w);
      preview.width = pw;
      preview.height = Math.round((pw * h) / w);
      const pctx = preview.getContext('2d');
      pctx?.drawImage(finished, 0, 0, preview.width, preview.height);

      const checks = checkOutput(p, { w, h, bytes: fit.out.size, format });
      const pick = (...keys: Check['key'][]) => checks.filter((c) => keys.includes(c.key));
      checksList.replaceChildren(
        checkLine(fill(t.check_pixels, `${w} × ${h} px`), pick('pixels', 'ratio')),
        checkLine(fill(t.check_bytes, formatBytes(fit.out.size)), pick('bytes')),
        checkLine(fill(t.check_format, format.toUpperCase()), pick('format')),
      );

      if (outputInspection) {
        const clean = outputInspection.format === 'jpg' && !outputInspection.exif && !outputInspection.xmp && !outputInspection.suspicious;
        checksList.append(checkLine(clean ? t.check_clean_jpeg : t.check_output_metadata, [{ ok: clean }]));
      }
      setupPrint(p, finished);

      const notes: string[] = [];
      if (format === 'pdf') notes.push(t.pdf_note);
      if (w > fw * 1.01) notes.push(t.upscaled);
      resultNote.textContent = notes.join(' ');
      resultNote.hidden = notes.length === 0;

      if (downloadUrl) URL.revokeObjectURL(downloadUrl);
      downloadUrl = URL.createObjectURL(fit.out);
      const name = `${p.id}-${w}x${h}.${format}`;
      download.href = downloadUrl;
      download.download = name;
      download.textContent = fill(t.download, name);
      result.hidden = false;
      if (!fit.ok) setStatus(fit.reason === 'too_small' ? t.err_small : t.err_big);
    } catch (e) {
      if (version === cropVersion) {
        console.warn('photo-tool: encode failed', e);
        setStatus(t.err_encode);
      }
    } finally {
      makeBtn.disabled = false;
      makeBtn.textContent = makeLabel;
    }
  });

  // Table buttons and #photo-{id} links pick a preset.
  document.querySelectorAll<HTMLButtonElement>('[data-photo-use]').forEach((button) => {
    if (!presets.has(button.dataset.photoUse ?? '')) return;
    button.hidden = false;
    button.addEventListener('click', () => {
      choose(button.dataset.photoUse ?? '');
      section.scrollIntoView({ behavior: 'smooth', block: 'start' });
      select?.focus({ preventScroll: true });
    });
  });
  const fromHash = window.location.hash.replace(/^#photo-/, '');
  root.hidden = false;
  choose(presets.has(fromHash) ? fromHash : payload.scoped ? payload.p[0]?.id ?? '' : '');
}

function init() {
  document.querySelectorAll<HTMLElement>('[data-photo-tool]').forEach(wire);
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
