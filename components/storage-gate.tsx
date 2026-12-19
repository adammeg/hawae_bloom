import { Ionicons } from "@expo/vector-icons";
import type { ReactNode } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useStorageWriteFailure } from "@/src/lib/storage-status";
import { useCycle } from "@/src/state/cycle-context";
import { usePatientData } from "@/src/state/patient-data-context";
import { colors } from "@/src/theme/colors";

/**
 * Blocks the app when health data could not be read (instead of silently
 * starting from empty defaults and overwriting it), and warns the patient
 * when a change could not be saved.
 */
export function StorageGate({ children }: { children: ReactNode }) {
  const cycle = useCycle();
  const patient = usePatientData();
  const writeFailed = useStorageWriteFailure();

  if (cycle.loadFailed || patient.loadFailed) {
    const retry = () => {
      if (cycle.loadFailed) cycle.retryLoad();
      if (patient.loadFailed) patient.retryLoad();
    };
    return (
      <SafeAreaView style={styles.errorPage}>
        <View style={styles.errorIcon}>
          <Ionicons name="lock-closed-outline" size={30} color={colors.teal} />
        </View>
        <Text style={styles.errorTitle}>Vos données n’ont pas pu être lues</Text>
        <Text style={styles.errorText}>
          Elles n’ont pas été modifiées. Déverrouillez votre téléphone si nécessaire, puis réessayez. Si le problème
          persiste, redémarrez l’application.
        </Text>
        {__DEV__ ? (
          <Text style={styles.devHint}>
            Développement : les données de santé sont stockées dans une base SQLite chiffrée (SQLCipher), indisponible
            dans Expo Go. Utilisez un build de développement (npm run android / npm run ios ou EAS). Détail dans la
            console.
          </Text>
        ) : null}
        <Pressable accessibilityRole="button" onPress={retry} style={styles.retry}>
          <Ionicons name="refresh" size={18} color={colors.paper} />
          <Text style={styles.retryText}>Réessayer</Text>
        </Pressable>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.flex}>
      {children}
      {writeFailed ? (
        <SafeAreaView pointerEvents="none" edges={["top"]} style={styles.bannerWrap}>
          <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.banner}>
            <Ionicons name="warning-outline" size={18} color={colors.paper} />
            <Text style={styles.bannerText}>
              Votre dernière modification n’a pas pu être enregistrée sur ce téléphone.
            </Text>
          </View>
        </SafeAreaView>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  flex: { flex: 1 },
  errorPage: { flex: 1, padding: 28, alignItems: "center", justifyContent: "center", backgroundColor: colors.cream },
  errorIcon: {
    width: 68,
    height: 68,
    borderRadius: 24,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.tealSoft,
  },
  errorTitle: { marginTop: 18, textAlign: "center", color: colors.ink, fontSize: 21, fontWeight: "900" },
  errorText: { marginTop: 10, textAlign: "center", color: colors.inkSoft, fontSize: 14, lineHeight: 21 },
  devHint: {
    marginTop: 14,
    padding: 12,
    borderRadius: 12,
    backgroundColor: "#FFF6DE",
    color: "#5C3B00",
    fontSize: 12,
    lineHeight: 17,
  },
  retry: {
    marginTop: 22,
    minHeight: 48,
    paddingHorizontal: 22,
    borderRadius: 15,
    backgroundColor: colors.teal,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  retryText: { color: colors.paper, fontSize: 15, fontWeight: "900" },
  bannerWrap: { position: "absolute", top: 0, left: 0, right: 0 },
  banner: {
    margin: 12,
    padding: 12,
    borderRadius: 14,
    backgroundColor: "#9E2F48",
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  bannerText: { flex: 1, color: "#FFFFFF", fontSize: 13, lineHeight: 18, fontWeight: "800" },
});
