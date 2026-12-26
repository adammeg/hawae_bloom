import { Ionicons } from "@expo/vector-icons";
import { router, type Href } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { IntimacyShell, JASMINE_TEXTS_REVIEWED } from "@/components/intimacy-ui";
import { JasmineBouquet, stepNumber, useJasmine } from "@/components/jasmine-ui";
import { PrimaryButton } from "@/components/journey-ui";
import { Card } from "@/components/ui";
import { JASMINE_STEPS } from "@/src/data/jasmine-path";
import { FLIP, formatNumber } from "@/src/i18n/core";
import { tJasmine as t } from "@/src/i18n/texts/jasmine";
import { colors } from "@/src/theme/colors";

export default function JasminePathScreen() {
  const { ready, path, changePath } = useJasmine();
  return (
    <IntimacyShell title={t("head")} accent={t("accent")} intro={t("intro")} reviewed={JASMINE_TEXTS_REVIEWED}>
      {!ready ? null : path.started ? (
        <>
          <Card style={styles.bouquet}>
            <JasmineBouquet count={path.moments.length} />
            <Text style={styles.rule}>{t("budRule")}</Text>
          </Card>
          <View style={styles.steps}>
            {JASMINE_STEPS.map((step, index) => {
              const visited = path.moments.some((moment) => moment.step === step);
              return (
                <View key={step} style={styles.stepRow}>
                  <View style={styles.rail}>
                    <View style={[styles.dot, visited && styles.dotVisited]}>
                      {visited ? (
                        <Ionicons name="flower" size={17} color="#FFFFFF" />
                      ) : (
                        <Text style={styles.dotText}>{formatNumber(stepNumber(step))}</Text>
                      )}
                    </View>
                    {index < JASMINE_STEPS.length - 1 ? <View style={styles.line} /> : null}
                  </View>
                  <Pressable
                    accessibilityRole="link"
                    onPress={() => router.push(`/intimacy/jasmine/${step}` as Href)}
                    style={styles.step}
                  >
                    <Card style={styles.stepCard}>
                      <View style={styles.copy}>
                        <Text style={styles.number}>
                          {t("stepNumber", { number: formatNumber(stepNumber(step)) })}
                          {visited ? ` · ${t("stepDone")}` : ""}
                        </Text>
                        <Text style={styles.title}>{t(`step_${step}`)}</Text>
                        <Text style={styles.text}>{t(`step_${step}_text`)}</Text>
                      </View>
                      <Ionicons name="chevron-forward" style={FLIP} size={18} color={colors.muted} />
                    </Card>
                  </Pressable>
                </View>
              );
            })}
          </View>
        </>
      ) : (
        <Card style={styles.bouquet}>
          <Text accessibilityRole="header" style={styles.beforeTitle}>
            {t("beforeTitle")}
          </Text>
          {(["before1", "before2", "before3"] as const).map((key) => (
            <View key={key} style={styles.before}>
              <Ionicons name="leaf" size={18} color={colors.teal} />
              <Text style={styles.beforeText}>{t(key)}</Text>
            </View>
          ))}
          <View style={styles.care}>
            <Text style={styles.careText}>{t("beforeCare")}</Text>
            <Pressable
              accessibilityRole="link"
              onPress={() => router.push("/intimacy/check-in" as Href)}
              style={styles.careLink}
            >
              <Text style={styles.careLinkText}>{t("beforeCheck")}</Text>
            </Pressable>
          </View>
          <PrimaryButton label={t("begin")} onPress={() => changePath((current) => ({ ...current, started: true }))} />
        </Card>
      )}
    </IntimacyShell>
  );
}

const styles = StyleSheet.create({
  bouquet: { marginTop: 18 },
  rule: { marginTop: 6, textAlign: "center", color: colors.muted, fontSize: 14, lineHeight: 20 },
  steps: { marginTop: 22 },
  stepRow: { flexDirection: "row", gap: 12 },
  rail: { width: 36, alignItems: "center" },
  dot: {
    marginTop: 22,
    width: 36,
    height: 36,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: "#A94866",
    backgroundColor: colors.paper,
    alignItems: "center",
    justifyContent: "center",
  },
  dotVisited: { backgroundColor: "#A94866" },
  dotText: { color: colors.roseDeep, fontSize: 15, fontWeight: "900" },
  line: { flex: 1, width: 3, marginBottom: -22, borderRadius: 2, backgroundColor: colors.blush },
  step: { flex: 1, marginBottom: 12 },
  stepCard: { flexDirection: "row", alignItems: "center", gap: 8 },
  copy: { flex: 1 },
  number: { color: colors.roseDeep, fontSize: 13, fontWeight: "900" },
  title: { marginTop: 2, color: colors.ink, fontSize: 17, lineHeight: 23, fontWeight: "900" },
  text: { marginTop: 2, color: colors.inkSoft, fontSize: 14, lineHeight: 20 },
  beforeTitle: { color: colors.ink, fontSize: 19, lineHeight: 26, fontWeight: "900" },
  before: { marginTop: 13, flexDirection: "row", alignItems: "flex-start", gap: 10 },
  beforeText: { flex: 1, color: colors.ink, fontSize: 16, lineHeight: 24 },
  care: { marginTop: 18, padding: 14, borderRadius: 16, backgroundColor: colors.warningSoft },
  careText: { color: colors.ink, fontSize: 15, lineHeight: 22 },
  careLink: { marginTop: 4, minHeight: 44, justifyContent: "center" },
  careLinkText: { color: colors.teal, fontSize: 15, lineHeight: 21, fontWeight: "900" },
});
