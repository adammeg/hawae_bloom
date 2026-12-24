import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { SectionHeading } from "@/components/intimacy-ui";
import { JasmineStepShell } from "@/components/jasmine-ui";
import { Card } from "@/components/ui";
import { FEAR_CIRCLE } from "@/src/data/jasmine-path";
import { tJasmine as t } from "@/src/i18n/texts/jasmine";
import { pick } from "@/src/lib/intimacy";
import { colors } from "@/src/theme/colors";

// Top, right, bottom, left of the circle.
const PLACES = [
  { left: 91, top: 0 },
  { left: 182, top: 91 },
  { left: 91, top: 182 },
  { left: 0, top: 91 },
];

/** The circle fear → tightening → pain → avoidance, discovered one point at a time. */
export default function UnderstandScreen() {
  const [current, setCurrent] = useState(0);
  const [seen, setSeen] = useState(1);
  const card = FEAR_CIRCLE[current]!;
  const last = seen === FEAR_CIRCLE.length;
  const show = (index: number) => {
    setCurrent(index);
    setSeen((value) => Math.max(value, index + 1));
  };
  return (
    <JasmineStepShell step="understand" intro={t("circleIntro")} canFinish={last}>
      <View style={styles.circle}>
        <View style={styles.ring} />
        {FEAR_CIRCLE.map((item, index) => {
          const known = index < seen;
          return (
            <Pressable
              key={item.id}
              accessibilityRole="button"
              accessibilityLabel={pick(item.title)}
              accessibilityState={{ selected: index === current, disabled: index > seen }}
              disabled={index > seen}
              onPress={() => show(index)}
              style={[styles.point, PLACES[index], known && styles.known, index === current && styles.current]}
            >
              <Ionicons name={item.icon} size={27} color={index === current ? "#FFFFFF" : colors.roseDeep} />
            </Pressable>
          );
        })}
      </View>
      <Card>
        <Text accessibilityRole="header" style={styles.title}>
          {pick(card.title)}
        </Text>
        <Text accessibilityLiveRegion="polite" style={styles.text}>
          {pick(card.text)}
        </Text>
        {current < FEAR_CIRCLE.length - 1 ? (
          <Pressable accessibilityRole="button" onPress={() => show(current + 1)} style={styles.next}>
            <Text style={styles.nextText}>{t("next")}</Text>
          </Pressable>
        ) : null}
      </Card>
      {last ? (
        <>
          <SectionHeading>{t("circleCut")}</SectionHeading>
          <Text style={styles.text}>{t("circleCutText")}</Text>
        </>
      ) : null}
    </JasmineStepShell>
  );
}

const styles = StyleSheet.create({
  circle: { alignSelf: "center", width: 246, height: 246, marginVertical: 20 },
  ring: {
    position: "absolute",
    left: 32,
    top: 32,
    width: 182,
    height: 182,
    borderRadius: 91,
    borderWidth: 4,
    borderColor: colors.blush,
  },
  point: {
    position: "absolute",
    width: 64,
    height: 64,
    borderRadius: 32,
    borderWidth: 2,
    borderColor: colors.border,
    backgroundColor: colors.paper,
    alignItems: "center",
    justifyContent: "center",
  },
  known: { borderColor: "#A94866" },
  current: { backgroundColor: "#A94866" },
  title: { color: colors.ink, fontSize: 20, lineHeight: 27, fontWeight: "900" },
  text: { marginTop: 7, color: colors.inkSoft, fontSize: 16, lineHeight: 25 },
  next: { marginTop: 8, minHeight: 44, justifyContent: "center" },
  nextText: { color: colors.teal, fontSize: 16, fontWeight: "900" },
});
