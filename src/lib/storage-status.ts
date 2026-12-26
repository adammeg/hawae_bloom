import { useSyncExternalStore } from "react";

/**
 * Tracks failed writes to local storage so the UI can tell the patient that
 * her last change may not have been saved, instead of failing silently.
 */
let writeFailed = false;
const listeners = new Set<() => void>();

function emit() {
  listeners.forEach((listener) => listener());
}

export function reportWriteFailure(error: unknown): void {
  if (__DEV__) console.warn("[storage] write failed", error);
  if (writeFailed) return;
  writeFailed = true;
  emit();
}

export function clearWriteFailure(): void {
  if (!writeFailed) return;
  writeFailed = false;
  emit();
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useStorageWriteFailure(): boolean {
  return useSyncExternalStore(
    subscribe,
    () => writeFailed,
    () => false,
  );
}
