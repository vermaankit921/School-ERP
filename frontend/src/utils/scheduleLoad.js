// Skip requests when React immediately cleans up a mount or a filter changes.
export function scheduleLoad(...loaders) {
  let cancelled = false;
  queueMicrotask(() => {
    if (!cancelled) loaders.forEach(load => load());
  });
  return () => { cancelled = true; };
}
