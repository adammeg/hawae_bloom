import { Stack } from "expo-router";
import { useCallback, useState } from "react";
import { MascotIntro } from "@/components/mascot";
import { StatusBar } from "expo-status-bar";
import { SafeAreaProvider } from "react-native-safe-area-context";
import "react-native-reanimated";
import { StorageGate } from "@/components/storage-gate";
import { AuthProvider } from "@/src/state/auth-context";
import { LockProvider } from "@/src/state/lock-context";
import { LockGate } from "@/components/lock-screen";
import { BloomProvider } from "@/src/state/bloom-context";
import { JournalsProvider } from "@/src/state/journals-context";
import { CycleProvider } from "@/src/state/cycle-context";
import { PatientDataProvider } from "@/src/state/patient-data-context";
import { PreferencesProvider, usePreferences } from "@/src/state/preferences-context";
import { colors } from "@/src/theme/colors";

export { ErrorBoundary } from "expo-router";

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <PreferencesProvider>
        <RootProviders />
      </PreferencesProvider>
    </SafeAreaProvider>
  );
}

function RootProviders() {
  const { resolvedTheme } = usePreferences();
  // Short logo and mascot intro at each launch (skipped with a tap).
  const [introDone, setIntroDone] = useState(false);
  const endIntro = useCallback(() => setIntroDone(true), []);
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
            </PatientDataProvider>
          </CycleProvider>
        </LockProvider>
      </AuthProvider>
      {introDone ? null : <MascotIntro onDone={endIntro} />}
    </>
  );
}
