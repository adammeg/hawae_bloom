import { Stack, usePathname } from "expo-router";
import { useCallback, useEffect, useState } from "react";
import { MascotIntro } from "@/components/mascot";
import { StatusBar } from "expo-status-bar";
import { Appearance, I18nManager } from "react-native";
import { SafeAreaProvider } from "react-native-safe-area-context";
import "react-native-reanimated";
import { StorageGate } from "@/components/storage-gate";
import { LANGUAGE } from "@/src/i18n/core";
import { introShownToday, markIntroShown } from "@/src/lib/intro";
import { markLaunch } from "@/src/lib/launch-report";
import { AuthProvider, useAuth } from "@/src/state/auth-context";
import { LockProvider } from "@/src/state/lock-context";
import { LockGate } from "@/components/lock-screen";
import { BloomProvider } from "@/src/state/bloom-context";
import { JournalsProvider } from "@/src/state/journals-context";
import { CycleProvider, useCycle } from "@/src/state/cycle-context";
import { PatientDataProvider, usePatientData } from "@/src/state/patient-data-context";
import { PreferencesProvider, usePreferences } from "@/src/state/preferences-context";
import { colors } from "@/src/theme/colors";

export { ErrorBoundary } from "expo-router";

markLaunch(`code chargé, langue ${LANGUAGE}, écran inversé ${I18nManager.isRTL}, thème ${Appearance.getColorScheme()}`);

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <PreferencesProvider>
        <RootProviders />
      </PreferencesProvider>
    </SafeAreaProvider>
  );
}

/** Records how far the launch went (test builds only). */
function LaunchTrace({ introDone }: { introDone: boolean }) {
  const pathname = usePathname();
  const auth = useAuth().hydrated;
  const cycle = useCycle().hydrated;
  const patient = usePatientData().hydrated;
  useEffect(() => markLaunch(`écran ${pathname}`), [pathname]);
  useEffect(() => {
    markLaunch(`compte lu : ${auth}, cycle lu : ${cycle}, dossier lu : ${patient}`);
  }, [auth, cycle, patient]);
  useEffect(() => {
    if (introDone) markLaunch("animation d'ouverture terminée");
  }, [introDone]);
  useEffect(() => {
    const timer = setTimeout(() => markLaunch("toujours ouverte après 10 secondes"), 10_000);
    return () => clearTimeout(timer);
  }, []);
  return null;
}

function RootProviders() {
  const { resolvedTheme } = usePreferences();
  // Short logo and mascot intro at the first launch of the day (skipped with a tap).
  const [introDone, setIntroDone] = useState(() => introShownToday());
  const endIntro = useCallback(() => {
    markIntroShown();
    setIntroDone(true);
  }, []);
  return (
    <>
      <AuthProvider>
        <LockProvider>
          <CycleProvider>
            <PatientDataProvider>
              <StatusBar style={resolvedTheme === "dark" ? "light" : "dark"} />
              <StorageGate>
                <BloomProvider>
                  <JournalsProvider>
                    <Stack
                      screenOptions={{
                        headerShown: false,
                        contentStyle: { backgroundColor: resolvedTheme === "dark" ? "#102526" : colors.cream },
                      }}
                    />
                  </JournalsProvider>
                </BloomProvider>
              </StorageGate>
              <LockGate />
              <LaunchTrace introDone={introDone} />
            </PatientDataProvider>
          </CycleProvider>
        </LockProvider>
      </AuthProvider>
      {introDone ? null : <MascotIntro onDone={endIntro} />}
    </>
  );
}
