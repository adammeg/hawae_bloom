import { Ionicons } from "@expo/vector-icons";
import { router, type Href } from "expo-router";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { Card, SectionTitle } from "@/components/ui";
import { tInformation as t } from "@/src/i18n/texts/information";
import { loadHiddenIds, saveHiddenIds, useInformation } from "@/src/lib/information";
import { colors } from "@/src/theme/colors";

/** Information published from the dashboard (practice closed, new sheet…). Hidden one by one by the patient. */
export function HomeAnnouncements() {
  const { announcements } = useInformation();
  const [hidden, setHidden] = useState<string[] | null>(null);
  useEffect(() => {
    let active = true;
    void loadHiddenIds().then((ids) => {
      if (active) setHidden(ids);
    });
    return () => {
      active = false;
    };
  }, []);

  const visible = hidden ? announcements.filter((item) => !hidden.includes(item.id)) : [];
  if (!visible.length) return null;
  function hide(id: string) {
    const next = [...(hidden ?? []), id];
    setHidden(next);
    void saveHiddenIds(next).catch(() => undefined);
  }

  return (
    <View style={styles.section}>
      <SectionTitle title={t("title")} />
      {visible.map((item) => (
        <Card key={item.id} style={styles.card}>
          <View style={styles.header}>
            <Text style={styles.title}>{item.title}</Text>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("hide", { title: item.title })}
              hitSlop={10}
              onPress={() => hide(item.id)}
            >
              <Ionicons name="close" size={20} color={colors.muted} />
            </Pressable>
          </View>
          <Text style={styles.body}>{item.body}</Text>
          {item.contentSlug ? (
            <Pressable
              accessibilityRole="link"
              hitSlop={8}
              onPress={() => router.push(`/academy/${item.contentSlug}` as Href)}
            >
              <Text style={styles.link}>{t("openSheet")}</Text>
            </Pressable>
          ) : null}
        </Card>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  section: { marginTop: 22 },
  card: { marginBottom: 9 },
  header: { flexDirection: "row", alignItems: "flex-start", gap: 12 },
  title: { flex: 1, color: colors.ink, fontSize: 15, lineHeight: 21, fontWeight: "900" },
  body: { marginTop: 5, color: colors.inkSoft, fontSize: 13, lineHeight: 19 },
  link: { marginTop: 10, color: colors.teal, fontSize: 13, fontWeight: "900" },
});
