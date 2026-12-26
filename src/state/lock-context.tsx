import * as LocalAuthentication from "expo-local-authentication";
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AppState, Platform } from "react-native";
import {
  clearLockConfig,
  createLockConfig,
  loadLockConfig,
  saveLockConfig,
  shouldLockOnReturn,
  verifyPin,
  type LockConfig,
  type LockDelay,
} from "@/src/lib/app-lock";

type LockContextValue = {
  hydrated: boolean;
  config: LockConfig | null;
  locked: boolean;
  /** True while the app is in the app switcher: content is hidden behind a cover. */
  covered: boolean;
  biometricsAvailable: boolean;
  unlockWithPin: (pin: string) => Promise<boolean>;
  unlockWithBiometrics: (prompt: string) => Promise<boolean>;
  /** Removes the code after the account password was checked ("forgot code"). */
  forceUnlockAndDisable: () => Promise<void>;
  enable: (pin: string, options: { biometrics: boolean; lockAfterSeconds: LockDelay }) => Promise<void>;
  update: (patch: Partial<Pick<LockConfig, "biometrics" | "lockAfterSeconds">>) => Promise<void>;
  disable: () => Promise<void>;
  checkPin: (pin: string) => Promise<boolean>;
};

const LockContext = createContext<LockContextValue | null>(null);

export function LockProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<LockConfig | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [locked, setLocked] = useState(false);
  const [covered, setCovered] = useState(false);
  const [biometricsAvailable, setBiometricsAvailable] = useState(false);
  const backgroundAt = useRef<number | null>(null);
  const configRef = useRef<LockConfig | null>(null);

  useEffect(() => {
    let active = true;
    loadLockConfig()
      .then((value) => {
        if (!active) return;
        configRef.current = value;
        setConfig(value);
        // Locked from the start when a code is set.
        setLocked(Boolean(value));
        setHydrated(true);
      })
      .catch(() => active && setHydrated(true));
    if (Platform.OS !== "web")
      Promise.all([LocalAuthentication.hasHardwareAsync(), LocalAuthentication.isEnrolledAsync()])
        .then(([hardware, enrolled]) => active && setBiometricsAvailable(hardware && enrolled))
        .catch(() => undefined);
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      const current = configRef.current;
      if (!current) return;
      if (state === "active") {
        setCovered(false);
        if (shouldLockOnReturn(backgroundAt.current, Date.now(), current.lockAfterSeconds)) setLocked(true);
        backgroundAt.current = null;
      } else {
        // Hide the content in the app switcher, and remember when the app left.
        setCovered(true);
        if (backgroundAt.current === null) backgroundAt.current = Date.now();
      }
    });
    return () => subscription.remove();
  }, []);

  const store = useCallback(async (next: LockConfig | null) => {
    if (next) await saveLockConfig(next);
    else await clearLockConfig();
    configRef.current = next;
    setConfig(next);
  }, []);

  const checkPin = useCallback(async (pin: string) => {
    const current = configRef.current;
    return current ? verifyPin(current, pin) : false;
  }, []);

  const unlockWithPin = useCallback(
    async (pin: string) => {
      const ok = await checkPin(pin);
      if (ok) setLocked(false);
      return ok;
    },
    [checkPin],
  );

  const unlockWithBiometrics = useCallback(async (prompt: string) => {
    if (!configRef.current?.biometrics || Platform.OS === "web") return false;
    const result = await LocalAuthentication.authenticateAsync({ promptMessage: prompt, disableDeviceFallback: true });
    if (result.success) setLocked(false);
    return result.success;
  }, []);

  const value = useMemo<LockContextValue>(
    () => ({
      hydrated,
      config,
      locked,
      covered,
      biometricsAvailable,
      unlockWithPin,
      unlockWithBiometrics,
      forceUnlockAndDisable: async () => {
        await store(null);
        setLocked(false);
      },
      enable: async (pin, options) => store(await createLockConfig(pin, options)),
      update: async (patch) => {
        if (configRef.current) await store({ ...configRef.current, ...patch });
      },
      disable: async () => store(null),
      checkPin,
    }),
    [hydrated, config, locked, covered, biometricsAvailable, unlockWithPin, unlockWithBiometrics, store, checkPin],
  );

  return <LockContext.Provider value={value}>{children}</LockContext.Provider>;
}

export function useLock(): LockContextValue {
  const value = useContext(LockContext);
  if (!value) throw new Error("useLock must be used inside LockProvider");
  return value;
}
