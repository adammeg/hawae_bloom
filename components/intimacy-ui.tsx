import { Ionicons } from "@expo/vector-icons";
import { router, type Href } from "expo-router";
import type { ReactNode } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "@/components/content-reader";
import { Card, DecorativeBackdrop, DemoNotice, Page } from "@/components/ui";
import type { SexualHealthArticle } from "@/src/data/sexual-health";
import { FLIP } from "@/src/i18n/core";
import { tIntimacy as t } from "@/src/i18n/texts/intimacy";
import { tSexual } from "@/src/i18n/texts/sexual-health";
import { useJournals } from "@/src/state/journals-context";
import type { Intimacy } from "@/src/lib/journals";
import { colors } from "@/src/theme/colors";

/**
 * Texts of the articles and tools approved by the medical lead on 24/12/2026.
 * Set back to false when a new text waits for review: the notice shows again.
 */
export const INTIMACY_TEXTS_REVIEWED: boolean = true;
/** Texts of "Le chemin du jasmin" (src/data/jasmine-path.ts, src/i18n/texts/jasmine.ts). */
export const JASMINE_TEXTS_REVIEWED: boolean = true;

export function ReviewNotice({ reviewed = INTIMACY_TEXTS_REVIEWED }: { reviewed?: boolean }) {
  return reviewed ? null : (
    <View style={styles.notice}>
      <DemoNotice title={t("inReviewTitle")}>{t("inReviewText")}</DemoNotice>
    </View>
  );
}

export function IntimacyShell({
  title,
  accent,
  intro,
  right,
  reviewed,
  children,
}: {
  title: string;
  accent?: string;
  intro?: string;
  right?: ReactNode;
  reviewed?: boolean;
  children: ReactNode;
}) {
  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ScreenHeader eyebrow={t("eyebrow")} title={title} accent={accent} right={right} />
          {intro ? <Text style={styles.intro}>{intro}</Text> : null}
          <ReviewNotice reviewed={reviewed} />
          {children}
        </ScrollView>
      </SafeAreaView>
    </Page>
  );
}

export function SectionHeading({ children, hint }: { children: string; hint?: string }) {
  return (
    <View style={styles.section}>
      <Text accessibilityRole="header" style={styles.sectionTitle}>
        {children}
      </Text>
      {hint ? <Text style={styles.hint}>{hint}</Text> : null}
    </View>
  );
}

export const openArticle = (id: string) => router.push(`/intimacy/article/${id}` as Href);

export function ArticleRow({ article, favorite }: { article: SexualHealthArticle; favorite?: boolean }) {
  return (
    <Pressable accessibilityRole="link" onPress={() => openArticle(article.id)}>
      <Card style={styles.row}>
        <View style={styles.rowIcon}>
          <Ionicons name={article.icon} size={21} color={colors.roseDeep} />
        </View>
        <View style={styles.rowCopy}>
          <Text style={styles.rowCategory}>{tSexual(`cat_${article.category}`)}</Text>
          <Text style={styles.rowTitle}>{article.title}</Text>
          <Text style={styles.rowSummary}>{article.summary}</Text>
        </View>
        {favorite ? <Ionicons name="heart" size={16} color={colors.roseDeep} /> : null}
        <Ionicons name="chevron-forward" style={FLIP} size={18} color={colors.muted} />
      </Card>
    </Pressable>
  );
}

/** Private notes of the intimate-health tools: on the phone only, wiped with the other journals. */
export function useIntimacy() {
  const { journals, ready, update } = useJournals();
  return {
    ready,
    intimacy: journals.intimacy,
    change: (patch: (current: Intimacy) => Intimacy) =>
      update((current) => ({ ...current, intimacy: patch(current.intimacy) })),
  };
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 44 },
  intro: { marginTop: 10, color: colors.inkSoft, fontSize: 15, lineHeight: 23 },
  notice: { marginTop: 16 },
  section: { marginTop: 24, marginBottom: 10 },
  sectionTitle: { color: colors.ink, fontSize: 17, lineHeight: 24, fontWeight: "900" },
  hint: { marginTop: 3, color: colors.muted, fontSize: 14, lineHeight: 20 },
  row: { marginBottom: 10, flexDirection: "row", alignItems: "center", gap: 11, shadowOpacity: 0.035 },
  rowIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: colors.roseSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  rowCopy: { flex: 1 },
  rowCategory: { color: colors.roseDeep, fontSize: 13, fontWeight: "900" },
  rowTitle: { marginTop: 2, color: colors.ink, fontSize: 15, lineHeight: 21, fontWeight: "900" },
  rowSummary: { marginTop: 4, color: colors.inkSoft, fontSize: 14, lineHeight: 20 },
});
