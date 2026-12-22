// Only for a single public resource whose result never depends on the caller.
// Join simultaneous requests and briefly cache failures to protect the upstream.
export function sharedLoad<T>(load: () => Promise<T>, lifetimeMs: number, retryMs: number) {
  let pending: Promise<T> | undefined;
  let expires = 0;
  return () => {
    if (!pending || Date.now() >= expires) {
      expires = Infinity;
      pending = Promise.resolve().then(load);
      pending.then(
        () => { expires = Date.now() + lifetimeMs; },
        () => { expires = Date.now() + retryMs; },
      );
    }
    return pending;
  };
}
