function slugify(value: string) {
  return value
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

/**
 * One slug per row, in row order. Names can repeat, so later rows with the same
 * name get a numbered slug ("sunflower-2"). Pass rows oldest first to keep
 * existing addresses unchanged when new rows are added.
 */
export function uniqueSlugs(rows: { id: string; name: string }[]) {
  const used = new Set<string>();

  return rows.map(({ id, name }) => {
    const base = slugify(name) || id;
    let slug = base;

    for (let suffix = 2; used.has(slug); suffix += 1) {
      slug = `${base}-${suffix}`;
    }

    used.add(slug);
    return slug;
  });
}
