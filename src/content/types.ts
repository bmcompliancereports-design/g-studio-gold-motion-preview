export type ContentKind = 'article' | 'journal';

export interface ContentEntry {
  /** Slug — also used in the shareable link (?reading=<id>) */
  id: string;
  kind: ContentKind;
  title: string;
  /** One-sentence subhead under the title */
  deck?: string;
  /** ISO date (YYYY-MM-DD) — journal entries are always dated */
  date?: string;
  /** Paragraphs; plain text, one string per paragraph */
  body: string[];
  /** Optional photograph (imported asset URL) */
  photo?: string;
  photoAlt?: string;
  /** Small mono caption shown under the photo */
  photoCaption?: string;
}