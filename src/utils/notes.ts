export const NOTE_MAX_LENGTH = 2000

/**
 * Cleans a note before saving: trims the ends and normalises line endings.
 * Returns null when nothing is left (the note should then be deleted).
 * Notes are plain text only; they are always displayed as text, never as HTML.
 */
export function normalizeNote(raw: string): string | null {
  const text = raw.replace(/\r\n?/g, '\n').trim()
  if (text === '') return null
  return text.slice(0, NOTE_MAX_LENGTH)
}

/** A short single-line preview for lists. */
export function makeExcerpt(text: string, maxLength = 120): string {
  const flat = text.replace(/\s+/g, ' ').trim()
  return flat.length <= maxLength ? flat : `${flat.slice(0, maxLength - 1).trimEnd()}…`
}
