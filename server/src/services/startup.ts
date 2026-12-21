// A sleeping instance may start before the database is reachable. Share one
// load across requests and leave a short gap between failed attempts.
export function createReadinessCheck(load: () => Promise<boolean>) {
  let ready = false;
  let retryAt = 0;
  let pending: Promise<boolean> | undefined;

  return async () => {
    if (ready) return true;
    if (pending) return pending;
    if (Date.now() < retryAt) return false;
    pending = load().then(result => {
      ready = result;
      return ready;
    }).finally(() => {
      pending = undefined;
      if (!ready) retryAt = Date.now() + 3000;
    });
    return pending;
  };
}
