// Small, defensive wrappers around browser storage so a blocked or full
// storage area never breaks the experience.

const PREFIX = "travel-guide:";

function getStore(kind) {
  try {
    return window[kind];
  } catch {
    return null;
  }
}

export function readStoredValue(key, fallback = null) {
  const store = getStore("localStorage");
  if (!store) return fallback;

  try {
    const raw = store.getItem(PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeStoredValue(key, value) {
  const store = getStore("localStorage");
  if (!store) return false;

  try {
    store.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function removeStoredValue(key) {
  const store = getStore("localStorage");
  if (!store) return;

  try {
    store.removeItem(PREFIX + key);
  } catch {
    // Ignore storage failures — they should not interrupt the UI.
  }
}

export function readSessionValue(key, fallback = null) {
  const store = getStore("sessionStorage");
  if (!store) return fallback;

  try {
    const raw = store.getItem(PREFIX + key);
    return raw === null ? fallback : JSON.parse(raw);
  } catch {
    return fallback;
  }
}

export function writeSessionValue(key, value) {
  const store = getStore("sessionStorage");
  if (!store) return false;

  try {
    store.setItem(PREFIX + key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}
