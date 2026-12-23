import { Ionicons } from "@expo/vector-icons";
import { Redirect, router, type Href } from "expo-router";
import { useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BrandLogo, BrandMark } from "@/components/brand";
import { CareModeSelector } from "@/components/care-mode-selector";
import { ActionButton, DecorativeBackdrop, LoadingView, Page } from "@/components/ui";
import { addDays, formatShortDate, toIsoDate } from "@/src/lib/dates";
import { pregnancyLmpError } from "@/src/lib/care-timeline";
import { formatFrenchInputDate, localDateKey, parseFrenchDate } from "@/src/lib/reminders";
import { useAuth } from "@/src/state/auth-context";
import { useCycle } from "@/src/state/cycle-context";
import { colors, shadows } from "@/src/theme/colors";
import type { CareMode } from "@/src/types/content";
import { tWelcome as t } from "@/src/i18n/texts/welcome";
import { FLIP } from "@/src/i18n/core";

const DATE_OPTIONS = [
  { offset: 0, label: t("today") },
  { offset: -3, label: t("threeDaysAgo") },
  { offset: -7, label: t("sevenDaysAgo") },
] as const;

export default function WelcomeScreen() {
  const { user, hydrated: authHydrated, privacyAccepted } = useAuth();
  const { settings, updateSettings } = useCycle();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [firstName, setFirstName] = useState(settings.firstName || user?.firstName || "");
  const [careMode, setCareMode] = useState<CareMode>(settings.careMode);
  const [periodStart, setPeriodStart] = useState(settings.lastPeriodStart);
  const [pregnancyDate, setPregnancyDate] = useState(
    settings.pregnancyLastPeriodStart
      ? formatFrenchInputDate(new Date(`${settings.pregnancyLastPeriodStart}T12:00:00`))
      : "",
  );
  const [dateError, setDateError] = useState("");

  if (!authHydrated) return <LoadingView />;
  if (!user) return <Redirect href="/auth" />;
  if (!privacyAccepted) return <Redirect href={"/privacy" as Href} />;

  function finish() {
    const parsedPregnancyDate = careMode === "pregnancy" ? parseFrenchDate(pregnancyDate) : null;
    const error = careMode === "pregnancy" ? pregnancyLmpError(parsedPregnancyDate) : null;
    if (error) {
      setDateError(error);
      Alert.alert(t("checkDate"), error);
      return;
    }
    updateSettings({
      firstName: firstName.trim(),
      careMode,
      ...(careMode === "pregnancy" && parsedPregnancyDate
        ? { pregnancyLastPeriodStart: localDateKey(parsedPregnancyDate) }
        : careMode === "cycle"
          ? { lastPeriodStart: periodStart, periodHistory: [periodStart] }
          : {}),
      onboardingComplete: true,
    });
    router.replace("/(tabs)");
  }

  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView style={styles.safe} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.topbar}>
              <BrandMark />
              <View style={styles.stepBadge}>
                <Text style={styles.stepBadgeText}>{step}/3</Text>
              </View>
            </View>

            {step === 1 ? (
              <BrandLogo size={190} />
            ) : (
              <View style={styles.heroMark}>
                <View style={styles.heroRing}>
                  <Ionicons name={step === 2 ? "options" : "sparkles"} size={33} color={colors.roseDeep} />
                </View>
              </View>
            )}

            <View style={styles.panel}>
              {step === 1 ? (
                <>
                  <Text style={styles.eyebrow}>{t("step1Eyebrow")}</Text>
                  <Text style={styles.title}>
                    {t("step1TitleStart")}
                    <Text style={styles.titleAccent}>{t("step1TitleAccent")}</Text>
                  </Text>
                  <Text style={styles.subtitle}>{t("step1Subtitle")}</Text>
                  <Text style={styles.label}>{t("nameQuestion")}</Text>
                  <View style={styles.inputWrap}>
                    <Ionicons name="person-outline" size={19} color={colors.teal} />
                    <TextInput
                      value={firstName}
                      onChangeText={setFirstName}
                      placeholder={t("namePlaceholder")}
                      placeholderTextColor={colors.muted}
                      autoCapitalize="words"
                      style={styles.input}
                      maxLength={40}
                    />
                  </View>
                  <View style={styles.action}>
                    <ActionButton label={t("continue")} onPress={() => setStep(2)} />
                  </View>
                </>
              ) : step === 2 ? (
                <>
                  <Text style={styles.eyebrow}>{t("step2Eyebrow")}</Text>
                  <Text style={styles.title}>
                    {t("step2TitleStart")}
                    <Text style={styles.titleAccent}>{t("step2TitleAccent")}</Text>
                  </Text>
                  <Text style={styles.subtitle}>{t("step2Subtitle")}</Text>
                  <View style={styles.modeList}>
                    <CareModeSelector value={careMode} onChange={setCareMode} />
                  </View>
                  <NavigationRow onBack={() => setStep(1)} onNext={() => setStep(3)} />
                </>
              ) : (
                <>
                  <Text style={styles.eyebrow}>
                    {careMode === "pregnancy"
                      ? t("eyebrowPregnancy")
                      : careMode === "pma"
                        ? t("eyebrowPma")
                        : t("eyebrowCycle")}
                  </Text>
                  <Text style={styles.title}>
                    {careMode === "pregnancy" ? (
                      <>
                        {t("titlePregnancyStart")}
                        <Text style={styles.titleAccent}>{t("titlePregnancyAccent")}</Text>
                      </>
                    ) : careMode === "pma" ? (
                      <>
                        {t("titlePmaStart")}
                        <Text style={styles.titleAccent}>{t("titlePmaAccent")}</Text>
                      </>
                    ) : (
                      <>
                        {t("titleCycleStart")}
                        <Text style={styles.titleAccent}>{t("titleCycleAccent")}</Text>
                      </>
                    )}
                  </Text>
                  <Text style={styles.subtitle}>
                    {careMode === "pregnancy"
                      ? t("subtitlePregnancy")
                      : careMode === "pma"
                        ? t("subtitlePma")
                        : t("subtitleCycle")}
                  </Text>

                  {careMode === "pregnancy" ? (
                    <View style={styles.pregnancyDateBlock}>
                      <Text style={styles.label}>{t("lmpLabel")}</Text>
                      <View style={styles.inputWrap}>
                        <Ionicons name="calendar-outline" size={19} color={colors.teal} />
                        <TextInput
                          value={pregnancyDate}
                          onChangeText={(value) => {
                            setPregnancyDate(value);
                            setDateError("");
                          }}
                          accessibilityLabel={t("lmp")}
                          keyboardType="numbers-and-punctuation"
                          placeholder={t("datePlaceholder")}
                          placeholderTextColor={colors.muted}
                          style={styles.input}
                        />
                      </View>
                      {dateError ? (
                        <Text accessibilityRole="alert" style={styles.dateError}>
                          {dateError}
                        </Text>
                      ) : null}
                    </View>
                  ) : careMode === "cycle" ? (
                    <View style={styles.dateOptions}>
                      {DATE_OPTIONS.map((option) => {
                        const date = toIsoDate(addDays(new Date(), option.offset));
                        const active = periodStart === date;
                        return (
                          <Pressable
                            accessibilityRole="button"
                            accessibilityState={{ selected: Boolean(active) }}
                            key={option.offset}
                            onPress={() => setPeriodStart(date)}
                            style={[styles.dateOption, active && styles.dateOptionActive]}
                          >
                            <View style={[styles.radio, active && styles.radioActive]}>
                              {active ? <View style={styles.radioCenter} /> : null}
                            </View>
                            <View style={styles.dateCopy}>
                              <Text style={styles.dateLabel}>{option.label}</Text>
                              <Text style={styles.dateValue}>{formatShortDate(date)}</Text>
                            </View>
                            <Ionicons
                              name="calendar-outline"
                              size={18}
                              color={active ? colors.roseDeep : colors.muted}
                            />
                          </Pressable>
                        );
                      })}
                    </View>
                  ) : (
                    <View style={styles.protocolInfo}>
                      <Ionicons name="calendar-outline" size={22} color={colors.teal} />
                      <Text style={styles.protocolInfoText}>{t("pmaInfo")}</Text>
                    </View>
                  )}

                  <View style={styles.actionRow}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={t("back")}
                      onPress={() => setStep(2)}
                      style={styles.backButton}
                    >
                      <Ionicons name="arrow-back" style={FLIP} size={19} color={colors.teal} />
                    </Pressable>
                    <View style={styles.finishButton}>
                      <ActionButton label={t("discover")} icon="sparkles-outline" onPress={finish} />
                    </View>
                  </View>
                </>
              )}
            </View>

            <View style={styles.privacy}>
              <Ionicons name="shield-checkmark-outline" size={16} color={colors.teal} />
              <Text style={styles.privacyText}>{t("footer")}</Text>
            </View>
            <View style={styles.privacy}>
              <Ionicons name="phone-portrait-outline" size={16} color={colors.teal} />
              <Text style={styles.privacyText}>{t("onlyHere")}</Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Page>
  );
}

function NavigationRow({ onBack, onNext }: { onBack: () => void; onNext: () => void }) {
  return (
    <View style={styles.actionRow}>
      <Pressable accessibilityRole="button" accessibilityLabel={t("back")} onPress={onBack} style={styles.backButton}>
        <Ionicons name="arrow-back" style={FLIP} size={19} color={colors.teal} />
      </Pressable>
      <View style={styles.finishButton}>
        <ActionButton label={t("continue")} onPress={onNext} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { flexGrow: 1, padding: 20, paddingBottom: 30 },
  topbar: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  stepBadge: {
    paddingHorizontal: 11,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.border,
  },
  stepBadgeText: { color: colors.teal, fontSize: 13, fontWeight: "900" },
  heroMark: { alignItems: "center", marginTop: 28, marginBottom: -31, zIndex: 2 },
  heroRing: {
    width: 88,
    height: 88,
    borderRadius: 44,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.roseSoft,
    borderWidth: 8,
    borderColor: "rgba(255,255,255,0.72)",
  },
  panel: {
    paddingTop: 49,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderRadius: 28,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  eyebrow: { textAlign: "center", color: colors.roseDeep, fontSize: 13, fontWeight: "900", letterSpacing: 1.1 },
  title: {
    marginTop: 9,
    textAlign: "center",
    color: colors.ink,
    fontSize: 26,
    lineHeight: 32,
    fontWeight: "900",
    letterSpacing: -0.8,
  },
  titleAccent: { color: colors.roseDeep },
  subtitle: { marginTop: 9, textAlign: "center", color: colors.inkSoft, fontSize: 14, lineHeight: 20 },
  label: { marginTop: 22, color: colors.ink, fontSize: 13, fontWeight: "900", letterSpacing: 0.8 },
  inputWrap: {
    marginTop: 7,
    height: 51,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cream,
    paddingHorizontal: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  input: { flex: 1, color: colors.ink, fontSize: 14, fontWeight: "700" },
  action: { marginTop: 15 },
  modeList: { marginTop: 18 },
  actionRow: { marginTop: 15, flexDirection: "row", gap: 9 },
  backButton: {
    width: 49,
    height: 49,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.tealSoft,
    backgroundColor: colors.tealMist,
    alignItems: "center",
    justifyContent: "center",
  },
  finishButton: { flex: 1 },
  pregnancyDateBlock: { marginTop: 4 },
  dateError: { marginTop: 8, color: colors.danger, fontSize: 13, lineHeight: 18, fontWeight: "700" },
  protocolInfo: {
    marginTop: 18,
    padding: 14,
    borderRadius: 16,
    backgroundColor: colors.tealMist,
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
  },
  protocolInfoText: { flex: 1, color: colors.inkSoft, fontSize: 13, lineHeight: 19 },
  dateOptions: { marginTop: 18, gap: 8 },
  dateOption: {
    minHeight: 61,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cream,
    paddingHorizontal: 13,
    flexDirection: "row",
    alignItems: "center",
  },
  dateOptionActive: { borderColor: colors.rose, backgroundColor: colors.roseSoft },
  radio: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 1.5,
    borderColor: colors.muted,
    alignItems: "center",
    justifyContent: "center",
  },
  radioActive: { borderColor: colors.roseDeep },
  radioCenter: { width: 10, height: 10, borderRadius: 5, backgroundColor: colors.roseDeep },
  dateCopy: { flex: 1, marginStart: 10 },
  dateLabel: { color: colors.ink, fontSize: 13, fontWeight: "900" },
  dateValue: { marginTop: 2, color: colors.muted, fontSize: 13 },
  privacy: { marginTop: 18, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  privacyText: { color: colors.muted, fontSize: 13, fontWeight: "700" },
});
