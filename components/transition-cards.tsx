import { router, type Href } from "expo-router";
import { useState } from "react";
import { StyleSheet, Text, View } from "react-native";
import { ActionButton, Card } from "@/components/ui";
import { isMinor, transitionToMenopause, transitionToPregnancy } from "@/shared/life-stages";
import type { LifeStage } from "@/shared/types";
import { formatFullDate, formatShortDate } from "@/src/lib/dates";
import {
  birthQuestion,
  latePeriodQuestion,
  latePeriodSnoozeDate,
  menopauseSuggestion,
  pmaResultQuestion,
} from "@/src/lib/life-transitions";
import { useBloom } from "@/src/state/bloom-context";
import { useCycle } from "@/src/state/cycle-context";
import { colors } from "@/src/theme/colors";
import { tTransitions as t } from "@/src/i18n/texts/transitions";

/** Life-stage interests follow a confirmed transition, only when the patient shares them for missions. */
function useLifeStageSync() {
  const bloom = useBloom();
  return (change: (stages: readonly LifeStage[]) => LifeStage[]) => {
    const profile = bloom.profile;
    if (!profile?.personalisationConsent) return;
    const next = change(profile.lifeStages);
    if (next.join() === profile.lifeStages.join()) return;
    void bloom.saveProfile({ lifeStages: next }).catch(() => undefined);
  };
}

/**
 * Questions shown on the home screen when the patient's own entries suggest a
 * change of journey. They only propose: nothing changes until she answers.
 * At most one question is shown at a time.
 */
export function TransitionCards() {
  const { settings } = useCycle();
  const bloom = useBloom();
  const lifeStages = bloom.profile?.lifeStages ?? [];
  const minor = isMinor(bloom.profile?.ageRange ?? undefined);

  if (pmaResultQuestion(settings)) return <PmaResultCard />;
  if (birthQuestion(settings)) return <BirthCard />;
  const late = latePeriodQuestion(settings, { minor, lifeStages });
  if (late) return <LatePeriodCard daysLate={late.daysLate} expected={late.expected} />;
  if (menopauseSuggestion(settings, lifeStages)) return <MenopauseCard />;
  return null;
}

function LatePeriodCard({ daysLate, expected }: { daysLate: number; expected: string }) {
  const { settings, updateSettings } = useCycle();
  const syncStages = useLifeStageSync();
  const [confirming, setConfirming] = useState(false);

  function startPregnancy() {
    updateSettings({
      careMode: "pregnancy",
      pregnancyLastPeriodStart: settings.lastPeriodStart,
      pregnancyDatingSource: "lmp",
      pregnancySituation: "standard",
      latePeriodSnoozedUntil: null,
    });
    syncStages(transitionToPregnancy);
    router.push("/journeys/pregnancy" as Href);
  }

  return (
    <Card style={styles.card}>
      <Text accessibilityRole="header" style={styles.title}>
        {t("lateTitle", { days: daysLate })}
      </Text>
      {confirming ? (
        <>
          <Text style={styles.text}>{t("pregnancyConfirm", { date: formatFullDate(settings.lastPeriodStart) })}</Text>
          <View style={styles.actions}>
            <ActionButton label={t("startPregnancy")} icon="heart" onPress={startPregnancy} />
            <ActionButton label={t("cancel")} icon="close" secondary onPress={() => setConfirming(false)} />
          </View>
        </>
      ) : (
        <>
          <Text style={styles.text}>{t("lateText", { date: formatShortDate(expected) })}</Text>
          <View style={styles.actions}>
            <ActionButton label={t("periodCame")} icon="calendar" onPress={() => router.push("/(tabs)/cycle")} />
            <ActionButton label={t("testPositive")} icon="heart" secondary onPress={() => setConfirming(true)} />
            <ActionButton
              label={t("notNow")}
              icon="time-outline"
              secondary
              onPress={() => updateSettings({ latePeriodSnoozedUntil: latePeriodSnoozeDate() })}
            />
          </View>
          <Text style={styles.small}>{t("latePrivacy")}</Text>
        </>
      )}
    </Card>
  );
}

function PmaResultCard() {
  const { settings, updateSettings } = useCycle();
  const syncStages = useLifeStageSync();
  const [step, setStep] = useState<"ask" | "positive" | "negative" | "hidden">("ask");
  if (step === "hidden") return null;

  function startPregnancy() {
    updateSettings({
      careMode: "pregnancy",
      pmaResultAnsweredFor: settings.pmaResultDate,
      pregnancyLastPeriodStart: null,
      pregnancyDatingSource: "transfer",
      pregnancySituation: "standard",
    });
    syncStages(transitionToPregnancy);
    router.push("/journeys/pregnancy" as Href);
  }

  if (step === "negative")
    return (
      <Card style={styles.card}>
        <Text accessibilityRole="header" style={styles.title}>
          {t("pmaNegativeTitle")}
        </Text>
        <Text style={styles.text}>{t("pmaNegativeText")}</Text>
        <View style={styles.actions}>
          <ActionButton
            label={t("close")}
            icon="close"
            secondary
            onPress={() => {
              updateSettings({ pmaResultAnsweredFor: settings.pmaResultDate });
              setStep("hidden");
            }}
          />
        </View>
      </Card>
    );

  return (
    <Card style={styles.card}>
      <Text accessibilityRole="header" style={styles.title}>
        {t("pmaTitle")}
      </Text>
      {step === "positive" ? (
        <>
          <Text style={styles.text}>{t("pmaPositiveConfirm")}</Text>
          <View style={styles.actions}>
            <ActionButton label={t("startPregnancy")} icon="heart" onPress={startPregnancy} />
            <ActionButton label={t("cancel")} icon="close" secondary onPress={() => setStep("ask")} />
          </View>
        </>
      ) : (
        <>
          <Text style={styles.text}>{t("pmaText")}</Text>
          <View style={styles.actions}>
            <ActionButton label={t("pmaPositive")} icon="heart" onPress={() => setStep("positive")} />
            <ActionButton label={t("pmaNegative")} icon="leaf-outline" secondary onPress={() => setStep("negative")} />
            <ActionButton label={t("later")} icon="time-outline" secondary onPress={() => setStep("hidden")} />
          </View>
        </>
      )}
    </Card>
  );
}

function BirthCard() {
  return (
    <Card style={styles.card}>
      <Text accessibilityRole="header" style={styles.title}>
        {t("birthTitle")}
      </Text>
      <Text style={styles.text}>{t("birthText")}</Text>
      <View style={styles.actions}>
        <ActionButton
          label={t("birthYes")}
          icon="heart"
          onPress={() => router.push("/journeys/pregnancy?ending=birth" as Href)}
        />
        <ActionButton
          label={t("checkDating")}
          icon="calendar"
          secondary
          onPress={() => router.push("/journeys/pregnancy" as Href)}
        />
      </View>
    </Card>
  );
}

function MenopauseCard() {
  const { updateSettings } = useCycle();
  const syncStages = useLifeStageSync();
  return (
    <Card style={styles.card}>
      <Text accessibilityRole="header" style={styles.title}>
        {t("menopauseTitle")}
      </Text>
      <Text style={styles.text}>{t("menopauseText")}</Text>
      <View style={styles.actions}>
        <ActionButton
          label={t("menopauseYes")}
          icon="flower-outline"
          onPress={() => {
            syncStages(transitionToMenopause);
            updateSettings({ menopauseSuggestionDismissed: true });
            router.push("/journeys/menopause" as Href);
          }}
        />
        <ActionButton
          label={t("noThanks")}
          icon="close"
          secondary
          onPress={() => updateSettings({ menopauseSuggestionDismissed: true })}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 16, borderWidth: 1, borderColor: colors.roseSoft },
  title: { color: colors.ink, fontSize: 18, fontWeight: "900" },
  text: { marginTop: 8, color: colors.inkSoft, fontSize: 15, lineHeight: 22 },
  small: { marginTop: 10, color: colors.muted, fontSize: 12, lineHeight: 17 },
  actions: { marginTop: 14, gap: 10 },
});
