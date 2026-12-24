import { Ionicons } from "@expo/vector-icons";
import { Redirect, router } from "expo-router";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Switch, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card, DecorativeBackdrop, DemoNotice, Eyebrow, LoadingView, Page } from "@/components/ui";
import { useAuth } from "@/src/state/auth-context";
import { EMERGENCY_COUNTRIES, EMERGENCY_NUMBERS } from "@/src/data/emergency-numbers";
import { exportFollowUpPdf } from "@/src/lib/pdf-export";
import { useBloom } from "@/src/state/bloom-context";
import { useCycle } from "@/src/state/cycle-context";
import { usePatientData } from "@/src/state/patient-data-context";
import { useNotifications } from "@/src/state/use-notifications";
import { usePreferences, type ThemeMode } from "@/src/state/preferences-context";
import { colors } from "@/src/theme/colors";
import { tMascot } from "@/src/i18n/texts/mascot";
import { tLock } from "@/src/i18n/texts/lock";
import { NewsletterSetting, PracticeContact, saveNewsletterLanguage } from "@/components/practice-settings";
import { LockSettings } from "@/components/lock-settings";
import { AVAILABLE_LANGUAGES, FLIP, LANGUAGES, SELECTABLE_LANGUAGES, type Language } from "@/src/i18n/core";
import { tSettings as t } from "@/src/i18n/texts/settings";

const THEMES: { value: ThemeMode; label: string; icon: "sunny-outline" | "moon-outline" | "phone-portrait-outline" }[] =
  [
    { value: "light", label: t("themeLight"), icon: "sunny-outline" },
    { value: "dark", label: t("themeDark"), icon: "moon-outline" },
    { value: "system", label: t("themeSystem"), icon: "phone-portrait-outline" },
  ];

export default function SettingsScreen() {
  const auth = useAuth();
  const preferences = usePreferences();
  const { settings } = useCycle();
  const { data } = usePatientData();
  const notifications = useNotifications();
  const bloom = useBloom();
  if (!auth.hydrated) return <LoadingView />;
  if (!auth.user) return <Redirect href="/auth" />;
  async function changeTheme(theme: ThemeMode) {
    const result = await preferences.setTheme(theme);
    if (result === "next-launch") Alert.alert(t("themeSaved"), t("appliedNextLaunch"));
  }
  async function changeLanguage(language: Language | "system") {
    // Before the app reopens in the new language; a slow network never holds the change back.
    if (language !== "system" && bloom.status === "ready")
      await Promise.race([saveNewsletterLanguage(language), new Promise((done) => setTimeout(done, 2000))]);
    const result = await preferences.setLanguage(language);
    if (result === "next-launch") Alert.alert(t("languageSaved"), t("appliedNextLaunch"));
  }
  async function toggleNotifications(enabled: boolean) {
    if (!enabled) return notifications.disable();
    const granted = await notifications.enable();
    if (!granted)
      Alert.alert(t("notificationsDenied"), Platform.OS === "web" ? t("notificationsWeb") : t("notificationsPhone"));
  }
  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("back")}
            onPress={() => router.back()}
            style={styles.back}
          >
            <Ionicons name="arrow-back" style={FLIP} size={20} color={colors.teal} />
          </Pressable>
          <Eyebrow>{t("eyebrow")}</Eyebrow>
          <Text style={styles.title}>
            {t("titleStart")}
            <Text style={styles.accent}>{t("titleAccent")}</Text>
          </Text>
          {AVAILABLE_LANGUAGES.length > 1 ? (
            <>
              <Text style={styles.sectionLabel}>{t("language")}</Text>
              <Card>
                <View style={styles.options}>
                  {(["system", ...AVAILABLE_LANGUAGES] as const).map((language) => {
                    const active = preferences.languageChoice === language;
                    return (
                      <Pressable
                        key={language}
                        accessibilityRole="radio"
                        accessibilityState={{ selected: active }}
                        onPress={() => void changeLanguage(language)}
                        style={[styles.option, active && styles.optionActive]}
                      >
                        <Text style={[styles.optionLabel, active && styles.optionTextActive]}>
                          {language === "system" ? t("phoneLanguage") : LANGUAGES[language].nativeName}
                        </Text>
                        {language !== "system" && !SELECTABLE_LANGUAGES.includes(language) ? (
                          <Text style={[styles.optionCode, active && styles.optionTextActive]}>{t("preview")}</Text>
                        ) : null}
                      </Pressable>
                    );
                  })}
                </View>
                <Text style={styles.emergencyHint}>{t("languageHint")}</Text>
              </Card>
            </>
          ) : null}
          <Text style={styles.sectionLabel}>{t("emergencyNumbers")}</Text>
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
              {t("emergencyHint", {
                medical: preferences.emergency.medicalLabel,
                police: preferences.emergency.policeLabel,
                violence: preferences.emergency.violenceHelpline,
              })}
            </Text>
          </Card>
          <Text style={styles.sectionLabel}>{t("appearance")}</Text>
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
          <Card style={[styles.toggleCard, styles.mascotCard]}>
            <View style={styles.toggleIcon}>
              <Ionicons name="happy-outline" size={21} color={colors.roseDeep} />
            </View>
            <View style={styles.toggleCopy}>
              <Text style={styles.toggleTitle}>{tMascot("settingTitle")}</Text>
              <Text style={styles.toggleText}>{tMascot("settingText")}</Text>
            </View>
            <Switch
              accessibilityLabel={tMascot("settingTitle")}
              value={preferences.mascotVisible}
              onValueChange={preferences.setMascotVisible}
              trackColor={{ false: colors.border, true: colors.tealSoft }}
              thumbColor={preferences.mascotVisible ? colors.teal : colors.muted}
            />
          </Card>

          <Text style={styles.sectionLabel}>{tLock("sectionLabel")}</Text>
          <LockSettings />

          <Text style={styles.sectionLabel}>{t("notifications")}</Text>
          <Card style={styles.toggleCard}>
            <View style={styles.toggleIcon}>
              <Ionicons name="notifications-outline" size={21} color={colors.roseDeep} />
            </View>
            <View style={styles.toggleCopy}>
              <Text style={styles.toggleTitle}>{t("remindersPhone")}</Text>
              <Text style={styles.toggleText}>{t("remindersPhoneText")}</Text>
            </View>
            <Switch
              accessibilityLabel={t("remindersPhone")}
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
              <Text style={styles.toggleTitle}>{t("lockScreenTitle")}</Text>
              <Text style={styles.detailsText}>{t("lockScreenText")}</Text>
            </View>
            <Switch
              accessibilityLabel={t("lockScreenLabel")}
              disabled={!notifications.enabled}
              value={notifications.showDetails}
              onValueChange={(value) => void notifications.setShowDetails(value)}
              trackColor={{ false: colors.border, true: colors.roseSoft }}
              thumbColor={notifications.showDetails ? colors.roseDeep : colors.muted}
            />
          </Card>
          <NewsletterSetting labelStyle={styles.sectionLabel} />
          <PracticeContact labelStyle={styles.sectionLabel} />
          <Text style={styles.sectionLabel}>{t("myData")}</Text>
          <View style={styles.onlyHere}>
            <DemoNotice icon="phone-portrait-outline" title={t("onlyHere")}>
              {t("onlyHereText")}
            </DemoNotice>
          </View>
          <Pressable accessibilityRole="button" onPress={() => void exportFollowUpPdf(settings, data)}>
            <Card style={styles.menuCard}>
              <View style={styles.menuIcon}>
                <Ionicons name="document-text-outline" size={21} color={colors.teal} />
              </View>
              <View style={styles.toggleCopy}>
                <Text style={styles.toggleTitle}>{t("exportPdf")}</Text>
                <Text style={styles.toggleText}>{t("exportPdfText")}</Text>
              </View>
              <Ionicons name="chevron-forward" style={FLIP} size={18} color={colors.muted} />
            </Card>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </Page>
  );
}
const styles = StyleSheet.create({
  onlyHere: { marginBottom: 10 },
  detailsCard: { marginTop: 9 },
  disabledCard: { opacity: 0.5 },
  detailsText: { marginTop: 3, color: colors.inkSoft, fontSize: 13, lineHeight: 18 },
  emergencyHint: { marginTop: 10, color: colors.inkSoft, fontSize: 13, lineHeight: 18 },
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 36 },
  back: {
    width: 44,
    height: 44,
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
  mascotCard: { marginTop: 12 },
  sectionLabel: {
    marginTop: 23,
    marginBottom: 9,
    color: colors.muted,
    fontSize: 13,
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
  optionLabel: {
    paddingHorizontal: 6,
    color: colors.inkSoft,
    fontSize: 13,
    lineHeight: 18,
    fontWeight: "900",
    textAlign: "center",
  },
  optionTextActive: { color: colors.paper },
  helper: { marginTop: 10, color: colors.muted, fontSize: 13, lineHeight: 18 },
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
  toggleText: { marginTop: 3, color: colors.muted, fontSize: 13, lineHeight: 18 },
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
