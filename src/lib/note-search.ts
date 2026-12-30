const normalize = (text: string) => text.normalize("NFKD")
  .replace(/\p{Mark}/gu, "")
  .replace(/[’‘]/g, "'")
  .toLowerCase();

/** Every word may match a different field, in any order. */
export function matchesNote(text: string, query: string): boolean {
  const searchable = normalize(text);
  return normalize(query).trim().split(/\s+/).every(word => searchable.includes(word));
}
