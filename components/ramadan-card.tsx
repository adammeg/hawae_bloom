import { Ionicons } from "@expo/vector-icons";
import { router, type Href } from "expo-router";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card } from "@/components/ui";
import { FLIP } from "@/src/i18n/core";
import { tRamadan as t } from "@/src/i18n/texts/ramadan";
import { nextRamadan, RAMADAN_NOTICE_DAYS } from "@/src/lib/ramadan";
import { colors } from "@/src/theme/colors";

/** Home shortcut, shown from two months before Ramadan until its end. */
export function RamadanHomeCard() {
  const period = nextRamadan();
  if (!period || period.daysUntil > RAMADAN_NOTICE_DAYS) return null;
  return (
    <Pressable accessibilityRole="button" onPress={() => router.push("/journeys/ramadan" as Href)}>
      <Card style={styles.card}>
        <Ionicons name="moon-outline" size={24} color={colors.teal} />
        <View style={styles.copy}>
          <Text style={styles.title}>{period.ongoing ? t("ongoing") : t("homeTitle")}</Text>
          <Text style={styles.text}>{t("homeText")}</Text>
        </View>
        <Ionicons name="chevron-forward" style={FLIP} size={18} color={colors.muted} />
      </Card>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: { marginTop: 14, flexDirection: "row", alignItems: "center", gap: 12 },
  copy: { flex: 1 },
  title: { color: colors.ink, fontSize: 15, fontWeight: "900" },
  text: { marginTop: 3, color: colors.inkSoft, fontSize: 13, lineHeight: 19 },
});
