import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import { getHealthValue, removeHealthValue, setHealthValue } from "@/src/lib/health-store";
import { emptyJournals, parseJournals, serializeJournals, type Journals } from "@/src/lib/journals";
import { clearWriteFailure, reportWriteFailure } from "@/src/lib/storage-status";

const STORAGE_KEY = "hawae-life-journals-v1";

type JournalsContextValue = {
  journals: Journals;
  ready: boolean;
  /** Read failed: nothing is written, to never overwrite the stored journals. */
  failed: boolean;
  update: (change: (current: Journals) => Journals) => void;
  resetJournals: () => Promise<void>;
};

const JournalsContext = createContext<JournalsContextValue | null>(null);

/** Pregnancy, postpartum and menopause journals: local, encrypted, never sent. */
export function JournalsProvider({ children }: { children: ReactNode }) {
  const [journals, setJournals] = useState<Journals>(emptyJournals);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [dirty, setDirty] = useState(false);

  useEffect(() => {
    let active = true;
    getHealthValue(STORAGE_KEY)
      .then((raw) => {
        if (!active) return;
        setJournals(raw ? parseJournals(raw) : emptyJournals());
        setReady(true);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, []);

  // Persist only after a successful read and a user change.
  useEffect(() => {
    if (!ready || !dirty) return;
    setHealthValue(STORAGE_KEY, serializeJournals(journals)).then(clearWriteFailure, reportWriteFailure);
  }, [journals, ready, dirty]);

  // The provider only re-renders when its own state changes, so a plain object is enough here.
  const update = (change: (value: Journals) => Journals) => {
    if (!ready) return;
    setJournals(change);
    setDirty(true);
  };
  const resetJournals = useCallback(async () => {
    await removeHealthValue(STORAGE_KEY);
    setJournals(emptyJournals());
    setDirty(false);
  }, []);
  const value = { journals, ready, failed, update, resetJournals };
  return <JournalsContext.Provider value={value}>{children}</JournalsContext.Provider>;
}

export function useJournals(): JournalsContextValue {
  const value = useContext(JournalsContext);
  if (!value) throw new Error("useJournals must be used inside JournalsProvider");
  return value;
}
