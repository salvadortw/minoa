export function normalizeTagName(value: string): string {
  return value
    .trim()
    .toLocaleLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

export function hasSameTagName(a: string, b: string): boolean {
  return normalizeTagName(a) === normalizeTagName(b);
}
