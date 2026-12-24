import { Ionicons } from "@expo/vector-icons";
import { router, type Href } from "expo-router";
import { useEffect, useMemo } from "react";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "@/components/content-reader";
import { CATEGORY_LABELS } from "@/components/life-stage-settings";
import { Card, DecorativeBackdrop, Page } from "@/components/ui";
import { MISSION_CATEGORIES, type MissionCategory } from "@/shared/types";
import { useApiResource } from "@/src/lib/use-api";
import { useBloom } from "@/src/state/bloom-context";
import { colors } from "@/src/theme/colors";
import { tBloom as t } from "@/src/i18n/texts/bloom";
import { FLIP } from "@/src/i18n/core";
import { academyListPath } from "@/src/lib/academy";

type AcademyItem = { slug: string; title: string; category: MissionCategory; summary: string; status: string };

/** Bloom Academy: every reviewed content, freely readable (never locked behind a mission). */
export default function AcademyScreen() {
  const bloom = useBloom();
  const enabled = bloom.status === "ready" || bloom.status === "offline";
  const { data, error, loading, retry } = useApiResource<{ contents: AcademyItem[] }>(
    enabled ? academyListPath() : null,
  );
  const { track } = bloom;
  useEffect(() => track("academy_view"), [track]);

  const groups = useMemo(() => {
    const byCategory = new Map<MissionCategory, AcademyItem[]>();
    for (const item of data?.contents ?? [])
      byCategory.set(item.category, [...(byCategory.get(item.category) ?? []), item]);
    return MISSION_CATEGORIES.filter((category) => byCategory.has(category)).map((category) => ({
      category,
      items: byCategory.get(category)!,
    }));
  }, [data]);

  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content}>
          <ScreenHeader eyebrow={t("academyEyebrow")} title={t("academyTitle")} accent={t("academyAccent")} />
          <Text style={styles.intro}>{t("academyIntro")}</Text>

          {!enabled ? (
            <Card style={styles.state}>
              <Text style={styles.muted}>{t("activateFirst")}</Text>
            </Card>
          ) : loading ? (
            <ActivityIndicator color={colors.rose} style={styles.loader} />
          ) : error ? (
            <Card style={styles.state}>
              <Text style={styles.muted}>{error}</Text>
              <Pressable accessibilityRole="button" onPress={retry} style={styles.retry}>
                <Text style={styles.retryText}>{t("retry")}</Text>
              </Pressable>
            </Card>
          ) : groups.length === 0 ? (
            <Card style={styles.state}>
              <Text style={styles.muted}>{t("academyEmpty")}</Text>
            </Card>
          ) : (
            groups.map((group) => (
              <View key={group.category}>
                <Text style={styles.sectionLabel}>{CATEGORY_LABELS[group.category].toUpperCase()}</Text>
                {group.items.map((item) => (
                  <Pressable
                    key={item.slug}
                    accessibilityRole="button"
                    onPress={() => router.push(`/academy/${item.slug}` as Href)}
                  >
                    <Card style={styles.item}>
                      <View style={styles.itemCopy}>
                        <Text style={styles.itemTitle}>{item.title}</Text>
                        <Text style={styles.itemSummary} numberOfLines={2}>
                          {item.summary}
                        </Text>
                        {item.status !== "published" ? <Text style={styles.draft}>{t("inReview")}</Text> : null}
                      </View>
                      <Ionicons name="chevron-forward" style={FLIP} size={18} color={colors.muted} />
                    </Card>
                  </Pressable>
                ))}
              </View>
            ))
          )}
        </ScrollView>
      </SafeAreaView>
    </Page>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  intro: { marginTop: 10, marginBottom: 8, color: colors.inkSoft, fontSize: 14, lineHeight: 21 },
  state: { marginTop: 16 },
  muted: { color: colors.inkSoft, fontSize: 14, lineHeight: 20 },
  loader: { marginTop: 30 },
  retry: {
    marginTop: 10,
    alignSelf: "flex-start",
    paddingHorizontal: 14,
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: colors.teal,
    justifyContent: "center",
  },
  retryText: { color: colors.paper, fontSize: 14, fontWeight: "900" },
  sectionLabel: {
    marginTop: 22,
    marginBottom: 9,
    color: colors.muted,
    fontSize: 13,
    fontWeight: "900",
    letterSpacing: 1,
  },
  item: { marginBottom: 9, flexDirection: "row", alignItems: "center", gap: 10 },
  itemCopy: { flex: 1 },
  itemTitle: { color: colors.ink, fontSize: 15, fontWeight: "900" },
  itemSummary: { marginTop: 4, color: colors.inkSoft, fontSize: 13, lineHeight: 19 },
  draft: {
    marginTop: 6,
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: "#FFF6DE",
    color: "#5C3B00",
    fontSize: 12,
    fontWeight: "900",
  },
});
