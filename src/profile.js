export function mergeProfileOverlay(base, overlay) {
  return deepMerge(base, overlay);
}

function deepMerge(base, overlay) {
  if (Array.isArray(overlay)) return overlay.slice();
  if (!isPlainObject(overlay)) return overlay ?? base;

  const merged = { ...(isPlainObject(base) ? base : {}) };
  for (const [key, value] of Object.entries(overlay)) {
    assertSafeKey(key);
    merged[key] = isPlainObject(value)
      ? deepMerge(merged[key], value)
      : Array.isArray(value)
        ? value.slice()
        : value;
  }
  return merged;
}

function assertSafeKey(key) {
  if (key === '__proto__' || key === 'constructor' || key === 'prototype') {
    throw new Error(`Unsafe profile key: ${key}`);
  }
}

function isPlainObject(value) {
  return Boolean(value) && typeof value === 'object' && !Array.isArray(value);
}
