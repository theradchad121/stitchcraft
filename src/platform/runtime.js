'use strict';

/**
 * The synchronous browser services used by the compatibility UI.
 * Providers are injected so domain/service tests need no browser profile.
 * Storage errors deliberately propagate to the existing recovery/rollback UI.
 * Resolve storage lazily: even reading window.localStorage can throw.
 */
function createStitchRuntime({
  storage = () => globalThis.localStorage,
  now = () => Date.now(),
  randomUUID = () => globalThis.crypto?.randomUUID?.(),
  random = () => Math.random()
} = {}) {
  return Object.freeze({
    storage: Object.freeze({
      getItem(key) {
        return storage().getItem(key);
      },
      setItem(key, value) {
        return storage().setItem(key, value);
      }
    }),
    clock: Object.freeze({
      now() {
        return now();
      },
      iso() {
        return new Date(now()).toISOString();
      }
    }),
    ids: Object.freeze({
      next() {
        return randomUUID() || now() + '-' + random().toString(36).slice(2);
      }
    })
  });
}

