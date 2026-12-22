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

/** Everything but the account and the display preferences (see `use-wipe-device.ts`). */
export async function clearHealthStore(): Promise<void> {
  if (typeof window === "undefined") return;
  const health = ["hawae-patient-cycle-v1", "hawae-patient-data-v1", "hawae-life-journals-v1", "hawae-bloom-cache-v1"];
  await Promise.all(health.map(removeLocalValue));
}

export function __resetHealthStoreForTests(): void {}
