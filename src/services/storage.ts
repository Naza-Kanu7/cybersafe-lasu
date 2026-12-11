/** Small key/value surface used by the local services. */
export type KeyValueStorage = {
  getItem(key: string): string | null;
  setItem(key: string, value: string): void;
  removeItem(key: string): void;
};

/**
 * Browser storage when this code is running on the client.
 * Server rendering has no localStorage, so callers receive null and keep going.
 */
export function browserStorage(): KeyValueStorage | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    return window.localStorage;
  } catch {
    return null;
  }
}
