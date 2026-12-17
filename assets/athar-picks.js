// Home picks share the public catalog and the dashboard's local draft.
// Only select from visible products. Never reorder the catalog itself.
export const limits = {
  homeGlideSpeed: [60, 160],
  homeGlideSpacing: [78, 116],
  homeGlideDepth: [50, 160]
};

export function edition(products, settings = {}) {
  const visible = new Map(products.filter(p => p.visible !== false).map(p => [String(p.id), p]));
  const saved = settings.homeFeaturedIds;
  const flagged = products.filter(p => p.homeFeatured === true || p.featured === true);
  const preferred = ['mirror-blue', 'star-flower', 'mirror-gold', 'round-rosette'];
  const explicit = Array.isArray(saved) && saved.length > 0;
  const priority = explicit ? saved : flagged.length ? flagged.map(p => p.id) : preferred;
  const order = [...new Set(priority.map(String))].filter(id => visible.has(id));
  const candidates = [...new Set([...order, ...visible.keys()])];
  const count = Number(settings.homeFeaturedCount);
  const desired = Number.isInteger(count) && count > 0 ? count : 4;
  const ids = (explicit || flagged.length ? order : candidates).slice(0, desired);
  const values = {};
  for (const [key, [min, max]] of Object.entries(limits)) {
    const n = Number(settings[key]);
    values[key] = Number.isFinite(n) ? Math.max(min, Math.min(max, n)) : 100;
  }
  return {
    items: ids.map(id => visible.get(id)), ids, candidates, visible, ...values,
    homeGlideAuto: settings.homeGlideAuto !== false
  };
}
