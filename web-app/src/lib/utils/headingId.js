// A saved heading reaches the app in different shapes depending on which
// WordPress field it came from:
//   - a plain id: 123 or "123"
//   - an ACF taxonomy term: { term_id: 123, name, slug, ... }
//   - the notifications endpoint: { id: 123, name, slug }
// Code that only looked for `term_id` silently dropped the third kind, so
// headings saved on the Independent page were gone when the page was reopened.

/** The heading's id as a string, or null when there isn't one. */
export function getHeadingId(cat) {
  const raw =
    cat !== null && typeof cat === "object"
      ? (cat.term_id ?? cat.id ?? cat.value ?? cat.ID)
      : cat;

  if (raw === undefined || raw === null || raw === "") return null;
  return String(raw);
}

/** The picker option (`{ value, label, ... }`) that matches a saved heading. */
export function findHeadingOption(options, cat) {
  const id = getHeadingId(cat);
  if (id === null) return undefined;
  return options.find((option) => String(option.value ?? option.id) === id);
}
