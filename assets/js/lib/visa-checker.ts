import { byteLimits, inspectImageBytes, type PhotoPreset } from './photo-fit.ts';

function calendarDay(value: string) {
  if (!/^\d{4}-\d\d-\d\d$/.test(value)) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

export function compareEntry(field: 'name' | 'passport' | 'dob', first: string, second: string) {
  // Keep letter order, punctuation and lookalikes such as O and 0 distinct.
  const normalize = (s: string) => s.trim().replace(/\s+/g, ' ').toUpperCase();
  const a = normalize(first), b = normalize(second);
  if (!a && !b) return 'empty';
  if (!a || !b) return 'missing';
  if (field === 'dob' && (!calendarDay(a) || !calendarDay(b))) return 'invalid';
  return a === b ? 'match' : 'different';
}

export function checkTrip(start: string, end: string, arrival: string) {
  if (!start && !end && !arrival) return 'empty';
  if (!start || !end || !arrival) return 'missing';
  if (![start, end, arrival].every(calendarDay) || start > end) return 'invalid';
  return start <= arrival && arrival <= end ? 'inside' : 'outside';
}

// Basic file checks only. Never render the user's PDF or claim to validate pages.
export function usablePassportPdf(bytes: Uint8Array, name: string, preset: PhotoPreset) {
  const { min, max } = byteLimits(preset);
  if (!preset.formats?.includes('pdf') || bytes.length < min || bytes.length > max) return false;
  const info = inspectImageBytes(bytes, name);
  return info.format === 'pdf' && !info.extensionMismatch &&
    /%%EOF\s*$/.test(new TextDecoder().decode(bytes.subarray(-1024)));
}
