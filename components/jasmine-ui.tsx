import { Ionicons } from "@expo/vector-icons";
import { router, type Href } from "expo-router";
import { useState, type ReactNode } from "react";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { IntimacyShell, JASMINE_TEXTS_REVIEWED, useIntimacy } from "@/components/intimacy-ui";
import { PrimaryButton } from "@/components/journey-ui";
import { Card } from "@/components/ui";
import { BOUQUET_BUDS, JASMINE_STEPS, type JasmineStep } from "@/src/data/jasmine-path";
import { FLIP, formatNumber } from "@/src/i18n/core";
import { tIntimacy } from "@/src/i18n/texts/intimacy";
import { tJasmine as t } from "@/src/i18n/texts/jasmine";
import { toIsoDate } from "@/src/lib/dates";
import { addMoment, bouquet, hasMoment } from "@/src/lib/jasmine";
import type { Jasmine } from "@/src/lib/journals";
import { usePreferences } from "@/src/state/preferences-context";
import { colors } from "@/src/theme/colors";

export function useJasmine() {
  const { ready, intimacy, change } = useIntimacy();
  return {
    ready,
    path: intimacy.jasmine,
    changePath: (patch: (current: Jasmine) => Jasmine) =>
      change((current) => ({ ...current, jasmine: patch(current.jasmine) })),
  };
}

// Positions of the buds (percent of the drawing), in the order they open: from the middle outwards.
const BUDS: [number, number][] = [
  [50, 16],
  [38, 22],
  [62, 22],
  [44, 33],
  [57, 34],
  [27, 32],
  [73, 32],
  [50, 5],
  [33, 10],
  [67, 10],
  [21, 20],
  [79, 20],
];

/** A machmoum: twelve buds tied above a blue vase. It only ever opens. */
export function JasmineBouquet({ count }: { count: number }) {
  const { open, number } = bouquet(count);
  return (
    <View>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={t("bouquetLabel", { open: formatNumber(open), total: formatNumber(BOUQUET_BUDS) })}
        style={styles.drawing}
      >
        {[-24, -12, 0, 12, 24].map((angle) => (
          <View key={angle} style={[styles.stem, { transform: [{ rotate: `${angle}deg` }] }]} />
        ))}
        {BUDS.map(([left, top], index) => (
          <View key={index} style={[styles.bud, { left: `${left}%`, top: `${top}%` }]}>
            {index < open ? <Flower /> : <View style={styles.closed} />}
          </View>
        ))}
        <View style={styles.neck} />
        <View style={styles.vase}>
          <View style={styles.band} />
        </View>
      </View>
      <Text style={styles.count}>
        {count ? t("bouquetCount", { count: formatNumber(count) }) : t("bouquetEmpty")}
        {number > 1 ? ` · ${t("bouquetNumber", { number: formatNumber(number) })}` : ""}
      </Text>
    </View>
  );
}

function Flower() {
  return (
    <View style={styles.flower}>
      {[0, 72, 144, 216, 288].map((angle) => (
        <View key={angle} style={[styles.petal, { transform: [{ rotate: `${angle}deg` }, { translateY: -9 }] }]} />
      ))}
      <View style={styles.heart} />
    </View>
  );
}

/** Door to the path, from the tab, an article or a check-in. */
export function JasmineLink() {
  const { path } = useJasmine();
  const { open } = bouquet(path.moments.length);
  return (
    <Pressable
      accessibilityRole="link"
      onPress={() => router.push("/intimacy/jasmine" as Href)}
      style={({ pressed }) => [styles.link, pressed && styles.pressed]}
    >
      <View style={styles.linkIcon}>
        <Flower />
      </View>
      <View style={styles.linkCopy}>
        <Text style={styles.linkTitle}>{t("name")}</Text>
        <Text style={styles.linkText}>
          {open ? t("bouquetCount", { count: formatNumber(path.moments.length) }) : t("cardText")}
        </Text>
      </View>
      <Ionicons name="chevron-forward" style={FLIP} size={20} color="#FFFFFF" />
    </Pressable>
  );
}

/** Frame of a step: the pause is always one touch away, and ending it opens a bud. */
export function JasmineStepShell({
  step,
  intro,
  canFinish = true,
  children,
}: {
  step: JasmineStep;
  intro: string;
  canFinish?: boolean;
  children: ReactNode;
}) {
  const { emergency } = usePreferences();
  const { path, changePath } = useJasmine();
  const [paused, setPaused] = useState(false);
  const [finished, setFinished] = useState<"new" | "again" | null>(null);
  const back = () => (router.canGoBack() ? router.back() : router.replace("/intimacy/jasmine" as Href));

  return (
    <IntimacyShell
      title={t(`step_${step}`)}
      intro={finished || paused ? undefined : intro}
      reviewed={JASMINE_TEXTS_REVIEWED}
      right={
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: paused }}
          onPress={() => setPaused(!paused)}
          style={styles.pause}
        >
          <Ionicons name={paused ? "play" : "pause"} size={18} color={colors.roseDeep} />
          <Text style={styles.pauseText}>{paused ? t("resume") : t("pause")}</Text>
        </Pressable>
      }
    >
      {paused ? (
        <Card style={styles.rest}>
          <Text accessibilityRole="header" style={styles.restTitle}>
            {t("pauseTitle")}
          </Text>
          <Text style={styles.restText}>{t("pauseText")}</Text>
          <Text style={styles.restText}>{t("pauseCare")}</Text>
          <Pressable
            accessibilityRole="button"
            onPress={() => void Linking.openURL(`tel:${emergency.violenceHelpline}`)}
            style={styles.call}
          >
            <Ionicons name="call-outline" size={18} color={colors.teal} />
            <Text style={styles.callText}>{tIntimacy("helpline", { number: emergency.violenceHelpline })}</Text>
          </Pressable>
          <PrimaryButton label={t("resume")} onPress={() => setPaused(false)} />
          <Pressable accessibilityRole="button" onPress={back} style={styles.leave}>
            <Text style={styles.callText}>{t("leave")}</Text>
          </Pressable>
        </Card>
      ) : null}
      {/* Kept mounted during a pause: she finds her place again. */}
      <View style={paused || finished ? styles.hidden : undefined}>
        {children}
        {canFinish ? (
          <PrimaryButton
            label={t("finishStep")}
            onPress={() => {
              const today = toIsoDate(new Date());
              setFinished(hasMoment(path, today, step) ? "again" : "new");
              changePath((current) => addMoment(current, today, step));
            }}
          />
        ) : null}
      </View>
      {finished && !paused ? (
        <Card style={styles.done}>
          <JasmineBouquet count={path.moments.length} />
          {finished === "new" ? (
            <Text accessibilityRole="alert" style={styles.restTitle}>
              {t("budOpened")}
            </Text>
          ) : null}
          <Text style={styles.restText}>{t("budText")}</Text>
          <PrimaryButton label={t("backToPath")} onPress={back} />
        </Card>
      ) : null}
    </IntimacyShell>
  );
}

export const stepNumber = (step: JasmineStep) => JASMINE_STEPS.indexOf(step) + 1;

const styles = StyleSheet.create({
  drawing: { alignSelf: "center", width: 260, height: 240 },
  stem: {
    position: "absolute",
    left: 128,
    top: 40,
    width: 4,
    height: 136,
    borderRadius: 2,
    backgroundColor: "#5E8F63",
    transformOrigin: "bottom",
  },
  bud: {
    position: "absolute",
    width: 34,
    height: 34,
    marginLeft: -17,
    alignItems: "center",
    justifyContent: "center",
  },
  closed: {
    width: 11,
    height: 17,
    borderRadius: 7,
    backgroundColor: "#EBC3CF",
    borderWidth: 1,
    borderColor: "#D99FB0",
  },
  flower: { width: 34, height: 34, alignItems: "center", justifyContent: "center" },
  petal: {
    position: "absolute",
    width: 12,
    height: 17,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    borderWidth: 1,
    borderColor: "#E9D3DA",
  },
  heart: { width: 8, height: 8, borderRadius: 4, backgroundColor: "#E5B84C" },
  neck: {
    position: "absolute",
    left: 110,
    top: 160,
    width: 40,
    height: 18,
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    backgroundColor: "#2A6FA8",
  },
  vase: {
    position: "absolute",
    left: 88,
    top: 172,
    width: 84,
    height: 62,
    borderRadius: 30,
    backgroundColor: "#1F5C93",
    justifyContent: "center",
  },
  band: { height: 5, backgroundColor: "#F3E8D8" },
  count: { marginTop: 10, textAlign: "center", color: colors.ink, fontSize: 15, lineHeight: 22, fontWeight: "800" },
  pause: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 14,
    backgroundColor: colors.roseSoft,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  pauseText: { color: colors.roseDeep, fontSize: 14, fontWeight: "900" },
  rest: { marginTop: 18, backgroundColor: colors.tealMist, shadowOpacity: 0 },
  restTitle: { marginTop: 4, color: colors.ink, fontSize: 19, lineHeight: 26, fontWeight: "900" },
  restText: { marginTop: 8, color: colors.inkSoft, fontSize: 16, lineHeight: 25 },
  call: { marginTop: 8, minHeight: 44, flexDirection: "row", alignItems: "center", gap: 8 },
  callText: { color: colors.teal, fontSize: 15, fontWeight: "900" },
  leave: { minHeight: 48, alignItems: "center", justifyContent: "center" },
  // Fixed deep rose in both themes, so the white text stays readable.
  link: {
    padding: 15,
    borderRadius: 20,
    backgroundColor: "#A94866",
    flexDirection: "row",
    alignItems: "center",
    gap: 13,
  },
  pressed: { opacity: 0.85 },
  linkIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: "rgba(255,255,255,0.18)",
    alignItems: "center",
    justifyContent: "center",
  },
  linkCopy: { flex: 1 },
  linkTitle: { color: "#FFFFFF", fontSize: 17, lineHeight: 24, fontWeight: "900" },
  linkText: { marginTop: 2, color: "#FBE4EA", fontSize: 14, lineHeight: 20 },
  hidden: { display: "none" },
  done: { marginTop: 18 },
});
