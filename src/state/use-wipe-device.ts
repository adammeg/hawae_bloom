import { useCallback } from "react";
import { clearLockConfig } from "@/src/lib/app-lock";
import { clearCachedFiles } from "@/src/lib/cached-files";
import { clearHealthStore } from "@/src/lib/health-store";
import { clearScheduledNotifications } from "@/src/lib/notifications";
import { useAuth } from "@/src/state/auth-context";
import { useBloom } from "@/src/state/bloom-context";
import { useCycle } from "@/src/state/cycle-context";
import { useJournals } from "@/src/state/journals-context";
import { usePatientData } from "@/src/state/patient-data-context";

/**
 * Deletes every piece of health data stored on this phone (the account stays):
 * the encrypted store as a whole, the copies of documents, the scheduled
 * reminders (their text can contain health details) and what is in memory.
 */
export function useWipeHealthData(): () => Promise<void> {
  const { reset } = useCycle();
  const { resetPatientData } = usePatientData();
  const { resetJournals } = useJournals();
  return useCallback(async () => {
    await clearScheduledNotifications().catch(() => undefined);
    await clearHealthStore();
    await Promise.all([reset(), resetPatientData(), resetJournals()]);
    await clearCachedFiles().catch(() => undefined);
  }, [reset, resetPatientData, resetJournals]);
}

/**
 * Deletes the account of this phone and all its data, and closes the session of
 * the online garden: the next person to use the phone must find nothing.
 */
export function useWipeDevice(): () => Promise<void> {
  const { deleteAccount } = useAuth();
  const { signOut: closeGarden } = useBloom();
  const wipeHealthData = useWipeHealthData();

  return useCallback(async () => {
    await wipeHealthData();
    await closeGarden();
    await clearLockConfig().catch(() => undefined);
    await deleteAccount();
  }, [closeGarden, deleteAccount, wipeHealthData]);
}
