/** 签证照片与材料检查。只保留当前页面所用的原图和输出，所有下载都来自本机。 */
import {
  analyzePixels, checkExistingPhoto, checkOutput, cropRatio, densityFor, fitBytes, formatBytes,
  inspectImageBytes, jpegToPdf, outputFormat, planSize, setJpegDensity, stripJpegMetadata,
  type ExistingPhoto, type PhotoPreset,
} from './lib/photo-fit';
import { compareEntry, checkTrip, usablePassportPdf } from './lib/visa-checker';
import { framePortrait } from './lib/visa-frame';
import { suggestOutline } from './lib/visa-outline';
import { visaZip } from './lib/visa-zip';

type Spec = PhotoPreset & { faceMin?: number; faceMax?: number; printInW?: number };
type Country = { label: string; face: Spec; passport?: Spec; pdfRule?: string };
type Kind = 'face' | 'passport';
type Output = { name: string; bytes: Uint8Array };
type Rect = { x: number; y: number; w: number; h: number };

const get = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById('vc-' + id) as T;
const input = (id: string) => get<HTMLInputElement>(id);
const { t, presets }: { t: Record<string, string>; presets: Record<string, Country> } =
  JSON.parse(document.querySelector('[data-visa-config]')!.textContent!);
const countries = document.querySelectorAll<HTMLInputElement>('.vc-tabs input');
const pairs = document.querySelectorAll<HTMLFieldSetElement>('[data-pair]');
const source = get<HTMLCanvasElement>('original');
const preview = get<HTMLCanvasElement>('crop');
const bundle = get<HTMLButtonElement>('zip');
const crown = input('crown'), chin = input('chin'), center = input('center');
const confirmPDF = input('confirm');
const outputs: Partial<Record<Kind, Output>> = {};
let country = 'vietnam';
let image: ImageBitmap | undefined;
let original: ExistingPhoto | undefined;
let rotation = 0;
let photoRead = 0, passportRead = 0, cropVersion = 0;
let timer = 0;
let zipUrl = '';

function status(kind: Kind, text: string, error = false) {
  const line = get(kind + '-status');
  line.textContent = text;
  line.classList.toggle('text-scam', error);
}

function canBundle() {
  bundle.disabled = !outputs.face || (!!presets[country].passport && !(outputs.passport && confirmPDF.checked));
}

function setFile(kind: Kind, file?: Output, description = t.pending) {
  const link = get<HTMLAnchorElement>('save-' + kind);
  if (link.hasAttribute('href')) URL.revokeObjectURL(link.href);
  link.removeAttribute('href');
  link.hidden = !file;
  get('info-' + kind).textContent = description;
  if (file) {
    link.href = URL.createObjectURL(new Blob([file.bytes.slice()], { type: kind === 'face' ? 'image/jpeg' : 'application/pdf' }));
    link.download = file.name;
    outputs[kind] = file;
  } else {
    delete outputs[kind];
  }
  if (kind === 'passport') updateResetNote();
  canBundle();
}

function context(canvas: HTMLCanvasElement, w: number, h: number) {
  canvas.width = Math.max(1, Math.round(w));
  canvas.height = Math.max(1, Math.round(h));
  const ctx = canvas.getContext('2d', { colorSpace: 'srgb' });
  if (!ctx) throw new Error('canvas');
  ctx.fillStyle = '#fff';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.imageSmoothingQuality = 'high';
  return ctx;
}

function bounds(bitmap: ImageBitmap, turns = 0) {
  const { width, height } = bitmap;
  return { x: 0, y: 0, w: turns % 2 ? height : width, h: turns % 2 ? width : height };
}

function draw(canvas: HTMLCanvasElement, bitmap: ImageBitmap, turns: number, crop: Rect, w: number, h: number) {
  const ctx = context(canvas, w, h);
  const full = bounds(bitmap, turns);
  ctx.save();
  ctx.scale(canvas.width / crop.w, canvas.height / crop.h);
  ctx.translate(full.w / 2 - crop.x, full.h / 2 - crop.y);
  ctx.rotate(turns * Math.PI / 2);
  ctx.drawImage(bitmap, -bitmap.width / 2, -bitmap.height / 2);
  ctx.restore();
  return ctx;
}

// Encode the original pixels, never the small preview with guide lines.
async function prepare(bitmap: ImageBitmap, turns: number, crop: Rect, spec: Spec, current: () => boolean) {
  const format = outputFormat(spec);
  const canvas = document.createElement('canvas');
  canvas.width = 0;
  const encode = async (w: number, h: number, q: number) => {
    if (!current()) throw new Error('cancelled');
    if (canvas.width !== w || canvas.height !== h) {
      draw(canvas, bitmap, turns, crop, w, h);
    }
    const blob = await new Promise<Blob>((resolve, reject) =>
      canvas.toBlob(b => b ? resolve(b) : reject(new Error('jpeg')), 'image/jpeg', q));
    const clean = stripJpegMetadata(new Uint8Array(await blob.arrayBuffer()));
    const jpg = setJpegDensity(clean, densityFor(w, spec.printInW ? spec.printInW * 25.4 : spec.mmW));
    const bytes = format === 'pdf' ? jpegToPdf(jpg, w, h) : jpg;
    return { bytes, size: bytes.length };
  };
  try {
    const result = await fitBytes(encode, spec, planSize(spec, crop.w, crop.h));
    const { w, h } = result.size;
    if (!result.ok) return { error: result.reason === 'too_small' ? t.err_small : t.err_big };
    const checks = checkOutput(spec, { w, h, format, bytes: result.out.size });
    if (!checks.every(check => check.ok)) return { error: t.err_encode };
    return { bytes: result.out.bytes, w, h };
  } finally {
    canvas.width = canvas.height = 0;
  }
}

async function openImage(file: File) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  if (bitmap.width * bitmap.height > 40_000_000) {
    bitmap.close();
    throw new RangeError();
  }
  return bitmap;
}

function clearFace() {
  photoRead++;
  cropVersion++;
  window.clearTimeout(timer);
  image?.close();
  image = original = undefined;
  rotation = 0;
  input('face').value = '';
  source.width = preview.width = 0;
  get('pick').hidden = false;
  get('editor').hidden = get('actions').hidden = true;
  get('notes').replaceChildren();
  status('face', '');
  setFile('face');
}

function guideLines(full: Rect, crop: Rect | null) {
  const k = Math.min(1, 700 / Math.max(full.w, full.h));
  const ctx = draw(source, image!, rotation, full, full.w * k, full.h * k);
  ctx.scale(source.width / full.w, source.height / full.h);
  ctx.lineWidth = 3 / k;
  if (crop) {
    ctx.strokeStyle = '#0F7356';
    ctx.strokeRect(crop.x, crop.y, crop.w, crop.h);
  }
  ctx.beginPath();
  for (const line of [crown, chin]) {
    const y = line.valueAsNumber * full.h / 1000;
    ctx.moveTo(0, y);
    ctx.lineTo(full.w, y);
  }
  const x = center.valueAsNumber * full.w / 1000;
  ctx.moveTo(x, 0);
  ctx.lineTo(x, full.h);
  ctx.strokeStyle = '#1A1A1A';
  ctx.stroke();
  ctx.setLineDash([7 / k, 5 / k]);
  ctx.strokeStyle = '#F5E6A8';
  ctx.stroke();
}

function updateCrop() {
  if (!image || !original) return;
  const version = ++cropVersion;
  const current = () => version === cropVersion;
  const bitmap = image, turns = rotation;
  const full = bounds(image, turns);
  const spec = presets[country].face;
  const point = (line: HTMLInputElement) => ({ x: center.valueAsNumber * full.w / 1000, y: line.valueAsNumber * full.h / 1000 });
  const crop = framePortrait(full, point(crown), point(chin), {
    ratio: cropRatio(spec)!, min: spec.faceMin, max: spec.faceMax,
  });
  window.clearTimeout(timer);
  setFile('face', undefined, t.incomplete);
  guideLines(full, crop);
  get('height').textContent = '';
  if (!crop || crop.w < 1 || crop.h < 1) {
    preview.width = 0;
    status('face', t.bad_frame, true);
    return;
  }
  draw(preview, bitmap, turns, crop, 420, 420 * crop.h / crop.w);
  get('height').textContent = t.ratio.replace('%s', crop.headPercent.toFixed(1)) + ' · ' + t.estimate;
  if (crop.meetsRange === false || point(crown).y <= crop.y || point(chin).y >= crop.y + crop.h) {
    status('face', crop.meetsRange === false ? t.over : t.headroom, true);
    return;
  }
  status('face', t.working);
  setFile('face', undefined, t.working);
  timer = window.setTimeout(async () => {
    try {
      const result = await prepare(bitmap, turns, crop, spec, current);
      if (!current()) return;
      if (!result.bytes) {
        setFile('face', undefined, t.incomplete);
        status('face', result.error!, true);
        return;
      }
      const { bytes, w, h } = result;
      setFile('face', { name: country + '-portrait.jpg', bytes }, w + ' × ' + h + ' px · ' + formatBytes(bytes.length));
      status('face', w > crop.w * 1.01 ? t.upscaled : '');
    } catch {
      if (current()) {
        setFile('face', undefined, t.incomplete);
        status('face', t.err_encode, true);
      }
    }
  }, 140);
}

function showInputChecks() {
  if (!original) return;
  const checks = checkExistingPhoto(presets[country].face, original);
  const { w, h, bytes, inspection } = original;
  const values: Record<string, string> = {
    format: inspection.format.toUpperCase(), pixels: w + ' × ' + h + ' px',
    bytes: formatBytes(bytes), ratio: Number((w! / h!).toFixed(3)) + ':1',
  };
  const notes = [[values.format, values.pixels, values.bytes].join(' · '),
    checks.some(c => c.status === 'fail') ? t.original_fix : t.original_ok];
  for (const check of checks) {
    if (check.status === 'fail') {
      const label = check.key === 'extension' ? t.check_extension
        : t['check_' + check.key].replace('%s', values[check.key]);
      notes.push('✗ ' + label);
    }
    if (check.status !== 'warn') continue;
    notes.push(check.key === 'metadata' ? t.meta : t['check_' + check.key + '_warn']);
  }
  get('notes').replaceChildren(...notes.map(text => {
    const li = document.createElement('li');
    li.textContent = text;
    return li;
  }));
}

function estimate() {
  if (!image || !original) return;
  const full = bounds(image, rotation);
  const sample = document.createElement('canvas');
  const k = Math.min(1, 384 / Math.max(full.w, full.h));
  const ctx = draw(sample, image, rotation, full, full.w * k, full.h * k);
  const { width, height } = sample;
  const { data } = ctx.getImageData(0, 0, width, height);
  original.visual = analyzePixels(data, width, height);
  const marks = suggestOutline(data, width, height);
  crown.valueAsNumber = marks ? 1000 * marks.crown.y / height : 150;
  chin.valueAsNumber = marks ? 1000 * marks.chin.y / height : 750;
  center.valueAsNumber = marks ? 500 * (marks.crown.x + marks.chin.x) / width : 500;
  get('alignment').textContent = marks ? t.auto : t.manual;
  showInputChecks();
  updateCrop();
}

async function loadFace(file: File) {
  clearFace();
  get('message').textContent = '';
  if (file.size > 20_000_000) return status('face', t.too_large, true);
  const id = photoRead;
  status('face', t.working);
  try {
    const inspection = inspectImageBytes(new Uint8Array(await file.arrayBuffer()), file.name);
    if (id !== photoRead) return;
    if (inspection.format === 'unknown' || inspection.format === 'pdf') throw new Error('image');
    const bitmap = await openImage(file);
    if (id !== photoRead) return bitmap.close();
    image = bitmap;
    original = { inspection, bytes: file.size, w: bitmap.width, h: bitmap.height };
    get('pick').hidden = true;
    get('actions').hidden = get('editor').hidden = false;
    estimate();
  } catch (e) {
    if (id !== photoRead) return;
    clearFace();
    status('face', e instanceof RangeError ? t.too_large : t.err_read, true);
  }
}

function clearPassport() {
  passportRead++;
  input('passport').value = '';
  confirmPDF.checked = false;
  get('confirm-wrap').hidden = get('remove-pdf').hidden = true;
  setFile('passport');
  status('passport', '');
}

async function loadPassport(file: File) {
  const spec = presets[country].passport;
  if (!spec) return;
  clearPassport();
  get('message').textContent = '';
  const id = passportRead;
  const current = () => id === passportRead;
  if (file.size > 20_000_000) return status('passport', t.too_large, true);
  status('passport', t.working);
  let bitmap: ImageBitmap | undefined;
  try {
    let bytes: Uint8Array = new Uint8Array(await file.arrayBuffer());
    if (!current()) return;
    const info = inspectImageBytes(bytes, file.name);
    if (info.format === 'pdf') {
      if (!usablePassportPdf(bytes, file.name, spec)) return status('passport', t.pdf_error, true);
      status('passport', t.pdf_original);
    } else {
      if (info.format === 'unknown') throw new Error('image');
      bitmap = await openImage(file);
      if (!current()) return;
      const result = await prepare(bitmap, 0, bounds(bitmap), spec, current);
      if (!current()) return;
      if (!result.bytes) return status('passport', result.error!, true);
      bytes = result.bytes;
      status('passport', t.pdf_image);
    }
    setFile('passport', { name: country + '-passport.pdf', bytes }, formatBytes(bytes.length));
    get('confirm-wrap').hidden = get('remove-pdf').hidden = false;
  } catch (e) {
    if (current()) status('passport', e instanceof RangeError ? t.too_large : t.err_read, true);
  } finally {
    bitmap?.close();
  }
}

function clearDetails() {
  for (const pair of pairs) {
    for (const field of pair.querySelectorAll('input')) field.value = '';
    pair.querySelector('output')!.value = '';
  }
}

function selectCountry(key: string) {
  if (!Array.from(countries).some(radio => radio.value === key)) return;
  country = key;
  clearPassport();
  clearDetails();
  get('message').textContent = '';
  for (const radio of countries) radio.checked = radio.value === country;
  for (const rule of document.querySelectorAll<HTMLElement>('[data-country-rule]')) {
    rule.hidden = rule.dataset.countryRule !== country;
  }
  const spec = presets[country];
  get('passport-panel').hidden = get('file-passport').hidden = !spec.passport;
  get('pdf-rule').textContent = spec.pdfRule ?? '';
  updateResetNote();
  showInputChecks();
  updateCrop();
}

for (const radio of countries) radio.onchange = () => selectCountry(radio.value);
for (const line of [center, crown, chin]) {
  line.oninput = () => {
    get('alignment').textContent = t.adjusted;
    updateCrop();
  };
}
source.onclick = event => {
  const box = source.getBoundingClientRect();
  const y = 1000 * (event.clientY - box.top) / box.height;
  const closest = Math.abs(y - crown.valueAsNumber) < Math.abs(y - chin.valueAsNumber) ? crown : chin;
  closest.valueAsNumber = y;
  center.valueAsNumber = 1000 * (event.clientX - box.left) / box.width;
  get('alignment').textContent = t.adjusted;
  updateCrop();
};
get('rotate').onclick = () => {
  rotation = (rotation + 1) % 4;
  estimate();
};
for (const id of ['choose', 'replace']) get(id).onclick = () => input('face').click();
input('face').onchange = () => {
  const file = input('face').files?.[0];
  if (file) void loadFace(file);
};
get('remove').onclick = () => { clearFace(); get('choose').focus(); };
const drop = get('drop');
drop.ondragover = event => { event.preventDefault(); drop.classList.add('is-over'); };
drop.ondragleave = () => drop.classList.remove('is-over');
drop.ondrop = event => {
  event.preventDefault();
  drop.classList.remove('is-over');
  const file = event.dataTransfer?.files[0];
  if (file) void loadFace(file);
};
get('pick-passport').onclick = () => input('passport').click();
get('remove-pdf').onclick = () => { clearPassport(); get('pick-passport').focus(); };
input('passport').onchange = () => {
  const file = input('passport').files?.[0];
  if (file) void loadPassport(file);
};
confirmPDF.onchange = canBundle;
for (const pair of pairs) {
  pair.oninput = () => {
    get('message').textContent = '';
    const inputs = Array.from(pair.querySelectorAll('input'));
    const [a, b, c] = inputs.map(field => field.value);
    const field = pair.dataset.pair;
    const state = inputs.some(item => item.validity.badInput) ? 'invalid'
      : field === 'trip' ? checkTrip(a, b, c)
      : compareEntry(field === 'name' ? 'name' : field === 'dob' ? 'dob' : 'passport', a, b);
    const out = pair.querySelector('output')!;
    out.value = state === 'empty' ? '' : t[state];
    out.className = ['match', 'inside'].includes(state) ? 'text-verified' : state === 'missing' ? 'text-muted' : 'text-scam';
  };
}
const compare = get<HTMLDetailsElement>('compare');
get('jump').onclick = () => {
  compare.open = true;
  compare.querySelector('summary')!.focus({ preventScroll: true });
  compare.scrollIntoView({ block: 'start' });
};
compare.ontoggle = updateResetNote;
function updateResetNote() {
  get('reset-note').hidden = !(compare.open || outputs.passport ||
    Array.from(compare.querySelectorAll('input')).some(field => field.value));
}

bundle.onclick = () => {
  if (bundle.disabled || !outputs.face) return;
  const files = [outputs.face];
  if (outputs.passport && confirmPDF.checked) files.push(outputs.passport);
  const rules = document.querySelector<HTMLElement>('[data-country-rule]:not([hidden])')!;
  const checklist = [
    presets[country].label, ...files.map(file => file.name + ' · ' + formatBytes(file.bytes.length)),
    '', t.before, ...Array.from(rules.querySelectorAll('dd,p'), item => item.textContent),
    presets[country].pdfRule, outputs.passport ? get('passport-status').textContent : '', t.review,
    rules.querySelector('a')!.href,
  ].filter(Boolean).join('\r\n');
  files.push({ name: 'checklist.txt', bytes: new TextEncoder().encode(checklist) });
  const link = document.createElement('a');
  link.download = country + '-visa-files.zip';
  if (zipUrl) URL.revokeObjectURL(zipUrl);
  zipUrl = URL.createObjectURL(new Blob([visaZip(files).slice()], { type: 'application/zip' }));
  link.href = zipUrl;
  link.click();
  window.setTimeout(() => {
    URL.revokeObjectURL(link.href);
    if (zipUrl === link.href) zipUrl = '';
  }, 30000);
};

function clearAll() {
  if (zipUrl) URL.revokeObjectURL(zipUrl);
  zipUrl = '';
  clearFace();
  clearPassport();
  clearDetails();
  compare.open = false;
  get('message').textContent = t.cleared;
}
get('clear').onclick = clearAll;
window.addEventListener('pagehide', clearAll);
clearFace();
const initial = location.hash.slice(1);
selectCountry(Array.from(countries).some(r => r.value === initial) ? initial : country);
window.addEventListener('hashchange', () => {
  const key = location.hash.slice(1);
  if (key !== country) selectCountry(key);
});
get('workspace').hidden = get('tools').hidden = false;
