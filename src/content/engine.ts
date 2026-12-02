import { ARTICLES, JOURNAL } from './entries';
import { ContentEntry } from './types';

export const ALL_ENTRIES: ContentEntry[] = [...ARTICLES, ...JOURNAL];

export function findEntry(id: string): ContentEntry | undefined {
  return ALL_ENTRIES.find((e) => e.id === id);
}

const MONTHS = ['JAN', 'FEB', 'MAR', 'APR', 'MAY', 'JUN', 'JUL', 'AUG', 'SEP', 'OCT', 'NOV', 'DEC'] as const;

/** "2026-12-02" -> "DEC 02 · 2026" */
export function formatDate(iso?: string): string {
  if (!iso) return '';
  const [y, m, d] = iso.split('-').map(Number);
  if (!y || !m || !d) return iso;
  return `${MONTHS[m - 1]} ${String(d).padStart(2, '0')} · ${y}`;
}

/** ~220 wpm editorial reading speed */
export function readingTime(body: string[]): string {
  const words = body.join(' ').split(/\s+/).filter(Boolean).length;
  const mins = Math.max(1, Math.round(words / 220));
  return `${mins} MIN`;
}

/** Mono meta line for the reading header: ARTICLE · 3 MIN READ / JOURNAL · DEC 02 · 2026 */
export function entryMetaLabel(entry: ContentEntry): string {
  if (entry.kind === 'journal') {
    const d = formatDate(entry.date);
    return d ? `JOURNAL · ${d}` : 'JOURNAL';
  }
  return `ARTICLE · ${readingTime(entry.body)} READ`;
}

/* -------------------------------------------------------------------------- */
/* Auto art direction — the styling engine                                     */
/* -------------------------------------------------------------------------- */

export const TEMPLATES = ['plate', 'split', 'fullbleed', 'column', 'bands'] as const;
export type TemplateId = (typeof TEMPLATES)[number];

function hashId(id: string): number {
  // FNV-1a — deterministic per slug, so a link always opens the same layout
  let h = 2166136261;
  for (let i = 0; i < id.length; i++) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

/**
 * Every entry receives a layout template deterministically from its slug.
 * Consecutive entries are never handed the same template, so the reading
 * stream always feels art-directed rather than templated — upload photos and
 * text, the site does the styling.
 */
export function pickTemplate(
  entry: ContentEntry,
  pool: ContentEntry[] = ALL_ENTRIES
): TemplateId {
  const idx = pool.findIndex((e) => e.id === entry.id);
  let t = hashId(entry.id) % TEMPLATES.length;
  const prev = idx > 0 ? pool[idx - 1] : undefined;
  if (prev && hashId(prev.id) % TEMPLATES.length === t) {
    t = (t + 1) % TEMPLATES.length;
  }
  return TEMPLATES[t];
}

/** Sequential plate number within the entry's own kind (ARTICLE 002, JOURNAL 001). */
export function entryNumber(entry: ContentEntry): string {
  const siblings = entry.kind === 'article' ? ARTICLES : JOURNAL;
  const i = siblings.findIndex((e) => e.id === entry.id);
  return String(Math.max(0, i) + 1).padStart(3, '0');
}