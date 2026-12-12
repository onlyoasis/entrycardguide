import assert from 'node:assert/strict';
import test from 'node:test';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { compareEntry, checkTrip, usablePassportPdf } from '../assets/js/lib/visa-checker.ts';

test('identity comparisons never mark blank or malformed pairs as matches', () => {
  assert.equal(compareEntry('name', '', ' '), 'empty');
  assert.equal(compareEntry('name', 'Jo Lee', ''), 'missing');
  assert.equal(compareEntry('name', ' Jo  Lee ', 'JO LEE'), 'match');
  assert.equal(compareEntry('name', 'Le Ann', 'Ann Le'), 'different');
  assert.equal(compareEntry('name', 'AN-NA', 'ANNA'), 'different');
  assert.equal(compareEntry('passport', 'ex00129', 'EX00129'), 'match');
  assert.equal(compareEntry('passport', 'ex00129', 'EXOO129'), 'different');
  assert.equal(compareEntry('passport', 'EX 1', 'EX1'), 'different');
  assert.equal(compareEntry('dob', '2025-02-29', '2025-02-29'), 'invalid');
  assert.equal(compareEntry('dob', '2024-02-29', '2024-02-29'), 'match');
});

test('travel dates use calendar boundaries and catch reversed or missing ranges', () => {
  assert.equal(checkTrip('', '', ''), 'empty');
  assert.equal(checkTrip('2026-02-01', '', '2026-02-24'), 'missing');
  assert.equal(checkTrip('2026-02-01', '2026-02-28', '2026-02-28'), 'inside');
  assert.equal(checkTrip('2026-02-01', '2026-02-28', '2026-03-01'), 'outside');
  assert.equal(checkTrip('2026-02-01', '2026-01-20', '2026-01-22'), 'invalid');
  assert.equal(checkTrip('2026-02-01', '2026-02-30', '2026-02-25'), 'invalid');
});

test('PDF intake checks boundaries, suffix and header/trailer without opening the document', () => {
  const spec = { kbMin: 10, kbMax: 300, formats: ['pdf'] };
  const pdf = (n) => Buffer.from('%PDF-1.4\n'.padEnd(n - 6, ' ') + '%%EOF\n');
  assert.equal(usablePassportPdf(pdf(10240), 'id.pdf', spec), true);
  assert.equal(usablePassportPdf(pdf(300000), 'id.PDF', spec), true);
  assert.equal(usablePassportPdf(pdf(300001), 'id.pdf', spec), false);
  assert.equal(usablePassportPdf(pdf(10000), 'id.pdf', spec), false);
  assert.equal(usablePassportPdf(pdf(12000), 'id.jpg', spec), false);
  assert.equal(usablePassportPdf(pdf(12000).subarray(0, 11500), 'id.pdf', spec), false);
  assert.equal(usablePassportPdf(Buffer.alloc(13000), 'id.pdf', spec), false);
});

const dir = process.env.PUBLIC_DIR || 'public-release';
test('built checker is private, localized and wired to three photo presets plus India PDF', { skip: !existsSync(join(dir, 'index.html')) }, () => {
  for (const lang of ['', 'zh/', 'zh-hant/']) {
    const read = (route) => readFileSync(join(dir, lang, route, 'index.html'), 'utf8');
    const html = read('visa-photo-document-checker');
    assert.match(html, /\/js\/visa-checker\./);
    assert.doesNotMatch(html, /googletagmanager|\/js\/analytics\.|data-ga4-|<form\b|ZgotmplZ|%!/);
    const config = JSON.parse(html.match(/<script[^>]*data-visa-config[^>]*>([^<]+)<\/script>/)[1]);
    assert.deepEqual(Object.keys(config.presets).sort(), ['india', 'usa', 'vietnam']);
    assert.deepEqual(config.presets.india.passport.formats, ['pdf']);
    assert.equal(config.presets.usa.face.faceMin, 50);
    assert.equal(config.presets.vietnam.face.mmH, 60);
    assert.equal(config.presets.vietnam.passport, undefined);
    assert.ok(Object.values(config.t).every(v => typeof v === 'string' && v.trim()));
    for (const country of Object.keys(config.presets)) {
      assert.match(html, new RegExp('<label id=["\']?' + country + '["\']?>'));
      const entry = read(country+'/photo');
      assert.ok(entry.includes('/'+lang+'visa-photo-document-checker/#'+country));
      assert.match(entry, /data-photo-tool-data/);
      assert.doesNotMatch(entry, /\/js\/visa-checker\./);
    }
  }
});
