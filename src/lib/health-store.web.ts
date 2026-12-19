import { getLocalValue, removeLocalValue, setLocalValue } from "@/src/lib/local-storage";

/**
 * Web variant of the health store (Metro picks this file for the web build).
 * The web build is only a preview: data stays in localStorage, NOT encrypted.
 * It must never be offered to patients for real health data.
 */
export class HealthStoreUnavailableError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "HealthStoreUnavailableError";
  }
}

export const getHealthValue = (key: string): Promise<string | null> => getLocalValue(key);
export const setHealthValue = (key: string, value: string): Promise<void> => setLocalValue(key, value);
export const removeHealthValue = (key: string): Promise<void> => removeLocalValue(key);

export function __resetHealthStoreForTests(): void {}
