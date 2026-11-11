/**
 * Serializes JSON for an HTML script text node.
 *
 * JSON.stringify does not escape `<`, so attacker-controlled data containing a
 * closing script tag can otherwise escape an application/ld+json element.
 *
 * @param {unknown} value
 * @param {(this: unknown, key: string, value: unknown) => unknown} [replacer]
 * @returns {string}
 */
export function serializeJsonForHtml(value, replacer) {
  const serialized = JSON.stringify(value, replacer);

  if (serialized === undefined) return "null";

  return serialized
    .replace(/</g, "\\u003c")
    .replace(/\u2028/g, "\\u2028")
    .replace(/\u2029/g, "\\u2029");
}
