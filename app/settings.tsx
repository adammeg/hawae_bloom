import { Ionicons } from "@expo/vector-icons";
import { Redirect, router } from "expo-router";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card, DecorativeBackdrop, Eyebrow, LoadingView, Page } from "@/components/ui";
import { useAuth } from "@/src/state/auth-context";
import { EMERGENCY_COUNTRIES, EMERGENCY_NUMBERS } from "@/src/data/emergency-numbers";
import { exportFollowUpPdf } from "@/src/lib/pdf-export";
import { useCycle } from "@/src/state/cycle-context";
import { usePatientData } from "@/src/state/patient-data-context";
import { useNotifications } from "@/src/state/use-notifications";
import { usePreferences, type ThemeMode } from "@/src/state/preferences-context";
import { colors } from "@/src/theme/colors";

const THEMES: { value: ThemeMode; label: string; icon: "sunny-outline" | "moon-outline" | "phone-portrait-outline" }[] =
  [
    { value: "light", label: "Clair", icon: "sunny-outline" },
    { value: "dark", label: "Sombre", icon: "moon-outline" },
    { value: "system", label: "Système", icon: "phone-portrait-outline" },
  ];

export default function SettingsScreen() {
  const auth = useAuth();
  const preferences = usePreferences();
  const { settings } = useCycle();
  const { data } = usePatientData();
  const notifications = useNotifications();
  if (!auth.hydrated) return <LoadingView />;
  if (!auth.user) return <Redirect href="/auth" />;
  async function changeTheme(theme: ThemeMode) {
    const result = await preferences.setTheme(theme);
    if (result === "next-launch")
      Alert.alert("Thème enregistré", "Il sera appliqué au prochain démarrage de l’application.");
  }
  async function toggleNotifications(enabled: boolean) {
    if (!enabled) return notifications.disable();
    const granted = await notifications.enable();
    if (!granted)
      Alert.alert(
        "Notifications non autorisées",
        Platform.OS === "web"
          ? "Les notifications natives sont disponibles dans l’application mobile."
          : "Autorisez les notifications dans les réglages du téléphone.",
      );
  }
  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel="Retour"
            onPress={() => router.back()}
            style={styles.back}
          >
            <Ionicons name="arrow-back" size={20} color={colors.teal} />
          </Pressable>
          <Eyebrow>RÉGLAGES</Eyebrow>
          <Text style={styles.title}>
            Une application{`\n`}qui vous <Text style={styles.accent}>ressemble.</Text>
          </Text>
          <Text style={styles.sectionLabel}>LANGUE</Text>
          <Card>
            <Text style={styles.toggleTitle}>Français</Text>
            <Text style={styles.detailsText}>
              Les versions arabe et anglaise arriveront avec une traduction complète, relue par des professionnelles de
              santé.
            </Text>
          </Card>
          <Text style={styles.sectionLabel}>NUMÉROS D’URGENCE</Text>
          <Card>
            <View style={styles.options}>
              {EMERGENCY_COUNTRIES.map((country) => {
                const active = preferences.emergencyCountry === country;
                return (
                  <Pressable
                    key={country}
                    accessibilityRole="radio"
                    accessibilityState={{ selected: active }}
                    onPress={() => preferences.setEmergencyCountry(country)}
                    style={[styles.option, active && styles.optionActive]}
                  >
                    <Text style={[styles.optionCode, active && styles.optionTextActive]}>{country}</Text>
                    <Text style={[styles.optionLabel, active && styles.optionTextActive]}>
                      {EMERGENCY_NUMBERS[country].countryLabel}
                    </Text>
                  </Pressable>
                );
              })}
            </View>
            <Text style={styles.emergencyHint}>
              Utilisés par les boutons d’appel : {preferences.emergency.medicalLabel} ·{" "}
              {preferences.emergency.policeLabel} · écoute violences {preferences.emergency.violenceHelpline}.
            </Text>
          </Card>
          <Text style={styles.sectionLabel}>APPARENCE</Text>
          <Card>
            <View style={styles.options}>
              {THEMES.map((item) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: Boolean(preferences.theme === item.value) }}
                  key={item.value}
                  onPress={() => void changeTheme(item.value)}
                  style={[styles.option, preferences.theme === item.value && styles.optionActive]}
                >
                  <Ionicons
                    name={item.icon}
                    size={19}
                    color={preferences.theme === item.value ? colors.paper : colors.teal}
                  />
                  <Text style={[styles.optionLabel, preferences.theme === item.value && styles.optionTextActive]}>
                    {item.label}
                  </Text>
                </Pressable>
              ))}
            </View>
          </Card>
          <Text style={styles.sectionLabel}>NOTIFICATIONS</Text>
          <Card style={styles.toggleCard}>
            <View style={styles.toggleIcon}>
              <Ionicons name="notifications-outline" size={21} color={colors.roseDeep} />
            </View>
            <View style={styles.toggleCopy}>
              <Text style={styles.toggleTitle}>Rappels sur ce téléphone</Text>
              <Text style={styles.toggleText}>
                Rendez-vous et rappels locaux. Les push distants seront reliés à l’API.
              </Text>
            </View>
            <Switch
              accessibilityLabel="Rappels sur ce téléphone"
              value={notifications.enabled}
              onValueChange={(value) => void toggleNotifications(value)}
              trackColor={{ false: colors.border, true: colors.tealSoft }}
              thumbColor={notifications.enabled ? colors.teal : colors.muted}
            />
          </Card>
          <Card style={[styles.toggleCard, styles.detailsCard, !notifications.enabled && styles.disabledCard]}>
            <View style={styles.toggleIcon}>
              <Ionicons name="eye-off-outline" size={21} color={colors.roseDeep} />
            </View>
            <View style={styles.toggleCopy}>
              <Text style={styles.toggleTitle}>Afficher le détail sur l’écran verrouillé</Text>
              <Text style={styles.detailsText}>
                Désactivé : « Vous avez un rappel HawaeMD ». Activé : nom du médicament, du médecin ou du centre,
                visibles par toute personne qui voit votre téléphone.
              </Text>
            </View>
            <Switch
              accessibilityLabel="Afficher le détail des rappels sur l’écran verrouillé"
              disabled={!notifications.enabled}
              value={notifications.showDetails}
              onValueChange={(value) => void notifications.setShowDetails(value)}
              trackColor={{ false: colors.border, true: colors.roseSoft }}
              thumbColor={notifications.showDetails ? colors.roseDeep : colors.muted}
            />
          </Card>
          <Text style={styles.sectionLabel}>MES DONNÉES</Text>
          <Pressable accessibilityRole="button" onPress={() => void exportFollowUpPdf(settings, data)}>
            <Card style={styles.menuCard}>
              <View style={styles.menuIcon}>
                <Ionicons name="document-text-outline" size={21} color={colors.teal} />
              </View>
              <View style={styles.toggleCopy}>
                <Text style={styles.toggleTitle}>Exporter mon suivi en PDF</Text>
                <Text style={styles.toggleText}>Mesures, symptômes et rendez-vous à venir.</Text>
              </View>
              <Ionicons name="chevron-forward" size={18} color={colors.muted} />
            </Card>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </Page>
  );
}
const styles = StyleSheet.create({
  detailsCard: { marginTop: 9 },
  disabledCard: { opacity: 0.5 },
  detailsText: { marginTop: 3, color: colors.inkSoft, fontSize: 12, lineHeight: 17 },
  emergencyHint: { marginTop: 10, color: colors.inkSoft, fontSize: 12, lineHeight: 17 },
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 36 },
  back: {
    width: 40,
    height: 40,
    marginBottom: 22,
    borderRadius: 14,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { marginTop: 8, color: colors.ink, fontSize: 29, lineHeight: 35, fontWeight: "900" },
  accent: { color: colors.roseDeep },
  sectionLabel: {
    marginTop: 23,
    marginBottom: 9,
    color: colors.muted,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1,
  },
  options: { flexDirection: "row", gap: 7 },
  option: {
    flex: 1,
    minHeight: 60,
    borderRadius: 14,
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    gap: 4,
  },
  optionActive: { backgroundColor: colors.teal, borderColor: colors.teal },
  optionCode: { color: colors.teal, fontSize: 17, fontWeight: "900" },
  optionLabel: { color: colors.inkSoft, fontSize: 12, fontWeight: "900" },
  optionTextActive: { color: colors.paper },
  helper: { marginTop: 10, color: colors.muted, fontSize: 12, lineHeight: 17 },
  toggleCard: { flexDirection: "row", alignItems: "center" },
  toggleIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.roseSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  toggleCopy: { flex: 1, marginHorizontal: 10 },
  toggleTitle: { color: colors.ink, fontSize: 14, fontWeight: "900" },
  toggleText: { marginTop: 3, color: colors.muted, fontSize: 12, lineHeight: 17 },
  menuCard: { flexDirection: "row", alignItems: "center", shadowOpacity: 0.03 },
  menuIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.tealMist,
    alignItems: "center",
    justifyContent: "center",
  },
});
