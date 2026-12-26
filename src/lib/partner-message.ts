/** The message for a partner: only the parts she ticked, in the order shown. Nothing is sent by the app itself. */
export function partnerMessage<K extends string>(
  parts: readonly { id: K; text: string | null }[],
  selected: ReadonlySet<K>,
  signature: string,
): string | null {
  const lines = parts.flatMap((part) => (selected.has(part.id) && part.text ? [part.text] : []));
  return lines.length ? [...lines, signature].join("\n\n") : null;
}
