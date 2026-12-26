import { useCallback, useEffect, useRef, useState } from "react";
import { AppState } from "react-native";
import { getHealthValue, setHealthValue } from "@/src/lib/health-store";
import { wearableSource } from "@/src/lib/wearable-source";
import { NO_CHOICE, parseWearableChoice, type WearableChoice, type WearableSamples } from "@/src/lib/wearables";

const STORAGE_KEY = "hawae-wearable-v1";

type Status = "loading" | "off" | "install" | "unsupported" | "on";

/**
 * Connection to Apple Health or Health Connect. Measurements stay in memory
 * while the screen is open: only the choice itself is saved, encrypted.
 */
export function useWearable() {
  const [choice, setChoice] = useState<WearableChoice>(NO_CHOICE);
  const [status, setStatus] = useState<Status>("loading");
  const [samples, setSamples] = useState<WearableSamples | null>(null);
  const [problem, setProblem] = useState<"refused" | "failed" | null>(null);
  const [busy, setBusy] = useState(false);
  const alive = useRef(true);

  const save = useCallback(async (next: WearableChoice) => {
    await setHealthValue(STORAGE_KEY, JSON.stringify(next));
    if (alive.current) setChoice(next);
  }, []);

  const read = useCallback(async () => {
    try {
      const result = await wearableSource.read(new Date());
      if (!alive.current) return;
      setSamples(result);
      setProblem(null);
    } catch {
      if (alive.current) setProblem("failed");
    }
  }, []);

  const load = useCallback(async () => {
    try {
      const stored = parseWearableChoice(await getHealthValue(STORAGE_KEY));
      const available = await wearableSource.availability();
      if (!alive.current) return;
      setChoice(stored);
      if (available !== "ready") return setStatus(available);
      setStatus(stored.connected ? "on" : "off");
      if (stored.connected) await read();
    } catch {
      if (!alive.current) return;
      setStatus("off");
      setProblem("failed");
    }
  }, [read]);

  useEffect(() => {
    alive.current = true;
    void Promise.resolve().then(load);
    // Back from the system settings or from Google Play: access may have changed.
    let left = false;
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "background") left = true;
      else if (state === "active" && left) {
        left = false;
        void load();
      }
    });
    return () => {
      alive.current = false;
      subscription.remove();
    };
  }, [load]);

  async function connect() {
    if (busy) return;
    setBusy(true);
    setProblem(null);
    try {
      if (await wearableSource.connect()) {
        await save({ ...choice, connected: true });
        await read();
        if (alive.current) setStatus("on");
      } else if (alive.current) setProblem("refused");
    } catch {
      if (alive.current) setProblem("failed");
    } finally {
      if (alive.current) setBusy(false);
    }
  }

  async function disconnect() {
    // Bloom stops reading even if the system could not take the access back.
    await save({ ...choice, connected: false });
    await wearableSource.disconnect().catch(() => undefined);
    if (!alive.current) return;
    setSamples(null);
    setProblem(null);
    setStatus("off");
  }

  const ignorePeriod = (day: string) =>
    save({ ...choice, ignoredPeriods: [day, ...choice.ignoredPeriods].slice(0, 24) });

  return {
    source: wearableSource,
    choice,
    status,
    samples,
    problem,
    busy,
    connect,
    disconnect,
    ignorePeriod,
    retry: load,
  };
}
