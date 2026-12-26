import { requireOptionalNativeModule } from "expo";

/**
 * Test builds only (EXPO_PUBLIC_LAUNCH_REPORT=1, "preview" profile): notes on
 * the phone how far the launch went and the errors met. The separate
 * "Diagnostic Bloom" icon shows them, even when the app cannot start
 * (modules/launch-report). Nothing is sent.
 */
type LaunchReportModule = {
  mark: (step: string) => void;
  recordError: (text: string) => void;
};

const native =
  process.env.EXPO_PUBLIC_LAUNCH_REPORT === "1"
    ? requireOptionalNativeModule<LaunchReportModule>("LaunchReport")
    : null;

/** Never let the report itself break the app. */
function safely(action: () => void): void {
  try {
    action();
  } catch {
    // Ignored on purpose.
  }
}

/** Step names only, never what she typed. */
export function markLaunch(step: string): void {
  if (native) safely(() => native.mark(step));
}

type GlobalHandler = (error: unknown, isFatal?: boolean) => void;
type ErrorUtilsLike = { getGlobalHandler: () => GlobalHandler; setGlobalHandler: (handler: GlobalHandler) => void };

const errorUtils = (globalThis as { ErrorUtils?: ErrorUtilsLike }).ErrorUtils;
if (native && errorUtils) {
  const previous = errorUtils.getGlobalHandler();
  errorUtils.setGlobalHandler((error, isFatal) => {
    const text = error instanceof Error ? `${error.name}: ${error.message}\n${error.stack ?? ""}` : String(error);
    safely(() => native.recordError(`JavaScript${isFatal ? " (fatal)" : ""} ${text}`));
    previous(error, isFatal);
  });
}
markLaunch("JavaScript démarré");
