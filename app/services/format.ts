/** Same behaviour as the storefront helper: strip markup and quotes so text is safe in meta tags. */
export function sanitizeForMeta(value: string | null | undefined, maxLength?: number): string {
  if (value == null) return "";
  const clean = String(value)
    .replace(/<[^>]+>/g, " ")
    .replace(/["&<>]/g, " ")
    .replace(/[\u0000-\u001F]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  return maxLength != null && clean.length > maxLength ? clean.slice(0, maxLength) : clean;
}
