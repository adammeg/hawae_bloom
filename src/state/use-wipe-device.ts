import { useCallback } from "react";
import { clearLockConfig } from "@/src/lib/app-lock";
import { clearScheduledNotifications } from "@/src/lib/notifications";
import { useAuth } from "@/src/state/auth-context";
import { useCycle } from "@/src/state/cycle-context";
import { usePatientData } from "@/src/state/patient-data-context";

/**
 * Deletes the account and every piece of health data stored on this phone,
 * and cancels scheduled reminders (their text can contain health details).
 */
export function useWipeDevice(): () => Promise<void> {
  const { deleteAccount } = useAuth();
  const { reset } = useCycle();
  const { resetPatientData } = usePatientData();

  return useCallback(async () => {
    await clearScheduledNotifications().catch(() => undefined);
    await Promise.all([reset(), resetPatientData(), clearLockConfig().catch(() => undefined)]);
    await deleteAccount();
  }, [deleteAccount, reset, resetPatientData]);
}
