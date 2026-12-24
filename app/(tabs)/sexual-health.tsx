import { Ionicons } from "@expo/vector-icons";
import { router, type Href } from "expo-router";
import { useMemo, useState } from "react";
import { Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ArticleRow, ReviewNotice, useIntimacy } from "@/components/intimacy-ui";
import { JasmineLink } from "@/components/jasmine-ui";
import { Card, DecorativeBackdrop, Eyebrow, Page } from "@/components/ui";
import { SEXUAL_HEALTH_ARTICLES, type SexualHealthAudience } from "@/src/data/sexual-health";
import { usePreferences } from "@/src/state/preferences-context";
import { colors } from "@/src/theme/colors";
import { DATE_LOCALE } from "@/src/i18n/core";
import { tIntimacy } from "@/src/i18n/texts/intimacy";
import { tSexual as t } from "@/src/i18n/texts/sexual-health";
import { useBloom } from "@/src/state/bloom-context";

const TOOLS = [
  { href: "/intimacy/check-in", icon: "compass-outline", title: "checkIn", text: "checkInText" },
  { href: "/intimacy/consultation", icon: "list-outline", title: "consult", text: "consultText" },
  { href: "/intimacy/quiz", icon: "help-circle-outline", title: "quiz", text: "quizText" },
  { href: "/intimacy/exercises", icon: "body-outline", title: "exercises", text: "exercisesText" },
] as const;

const AUDIENCES: {
  value: SexualHealthAudience;
  label: string;
  short: string;
  icon: "sparkles-outline" | "heart-outline" | "flower-outline";
}[] = [
  { value: "young", label: t("audienceYoung"), short: t("audienceYoungShort"), icon: "sparkles-outline" },
  { value: "all", label: t("audienceAll"), short: t("audienceAllShort"), icon: "heart-outline" },
  {
    value: "menopause",
    label: t("audienceMenopause"),
    short: t("audienceMenopauseShort"),
    icon: "flower-outline",
  },
];

const CATEGORIES = [
  "Tout",
  "Consentement",
  "Prévention",
  "Plaisir",
  "Douleur",
  "Corps",
  "Ménopause",
  "Relation",
] as const;

export default function SexualHealthScreen() {
  const { emergency } = usePreferences();
  const { profile } = useBloom();
  const { intimacy } = useIntimacy();
  const [chosenAudience, setAudience] = useState<SexualHealthAudience | null>(null);
  // Only from what she declared herself; otherwise the articles for every stage.
  const audience: SexualHealthAudience =
    chosenAudience ??
    (profile?.lifeStages.some((stage) => stage === "perimenopause" || stage === "menopause")
      ? "menopause"
      : profile?.ageRange === "13-17" || profile?.ageRange === "18-24"
        ? "young"
        : "all");
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [category, setCategory] = useState<(typeof CATEGORIES)[number]>("Tout");
  const [query, setQuery] = useState("");

  const articles = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase(DATE_LOCALE);
    return SEXUAL_HEALTH_ARTICLES.filter((article) => {
      if (favoritesOnly) return intimacy.favorites.includes(article.id);
      const matchesAudience = article.audiences.includes(audience);
      const matchesCategory = category === "Tout" || article.category === category;
      const matchesQuery =
        !normalized ||
        `${article.title} ${article.summary} ${article.body}`.toLocaleLowerCase(DATE_LOCALE).includes(normalized);
      return matchesAudience && matchesCategory && matchesQuery;
    });
  }, [audience, category, query, favoritesOnly, intimacy.favorites]);

  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.headingRow}>
            <View style={styles.headingCopy}>
              <Eyebrow>{t("eyebrow")}</Eyebrow>
              <Text style={styles.title}>
                {t("titleStart")}
                <Text style={styles.accent}>{t("titleAccent")}</Text>
              </Text>
            </View>
            <View style={styles.privateBadge}>
              <Ionicons name="lock-closed" size={14} color={colors.teal} />
              <Text style={styles.privateText}>{t("private")}</Text>
            </View>
          </View>
          <Text style={styles.subtitle}>{t("subtitle")}</Text>

          <View style={styles.toolsHeader}>
            <Text accessibilityRole="header" style={styles.listTitle}>
              {tIntimacy("toolsTitle")}
            </Text>
            <Text style={styles.updated}>{tIntimacy("toolsPrivate")}</Text>
          </View>
          <View style={styles.tools}>
            {TOOLS.map((tool) => (
              <Pressable
                key={tool.href}
                accessibilityRole="link"
                onPress={() => router.push(tool.href as Href)}
                style={({ pressed }) => [styles.tool, pressed && styles.pressed]}
              >
                <View style={styles.toolIcon}>
                  <Ionicons name={tool.icon} size={22} color={colors.roseDeep} />
                </View>
                <Text style={styles.toolTitle}>{tIntimacy(tool.title)}</Text>
                <Text style={styles.toolText}>{tIntimacy(tool.text)}</Text>
              </Pressable>
            ))}
          </View>

          <View style={styles.path}>
            <JasmineLink />
          </View>

          <View style={styles.audiencePanel}>
            <Text style={styles.panelLabel}>{t("adviceFor")}</Text>
            <View style={styles.audienceRow}>
              {AUDIENCES.map((item) => {
                const active = audience === item.value;
                return (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: Boolean(active) }}
                    key={item.value}
                    onPress={() => {
                      setAudience(item.value);
                      setFavoritesOnly(false);
                    }}
                    style={[styles.audienceButton, active && styles.audienceButtonActive]}
                  >
                    <Ionicons name={item.icon} size={19} color={active ? colors.paper : colors.roseDeep} />
                    <Text style={[styles.audienceText, active && styles.audienceTextActive]}>{item.short}</Text>
                  </Pressable>
                );
              })}
            </View>
          </View>

          <View style={styles.searchWrap}>
            <Ionicons name="search-outline" size={18} color={colors.teal} />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={t("searchPlaceholder")}
              placeholderTextColor={colors.muted}
              style={styles.searchInput}
            />
            <Text style={styles.resultCount}>{articles.length}</Text>
          </View>

          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categories}>
            {intimacy.favorites.length ? (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: favoritesOnly }}
                onPress={() => setFavoritesOnly((value) => !value)}
                style={[styles.category, favoritesOnly && styles.categoryActive]}
              >
                <Text style={[styles.categoryText, favoritesOnly && styles.categoryTextActive]}>
                  {tIntimacy("favorites")}
                </Text>
              </Pressable>
            ) : null}
            {CATEGORIES.map((item) => (
              <Pressable
                accessibilityRole="button"
                accessibilityState={{ selected: !favoritesOnly && category === item }}
                key={item}
                onPress={() => {
                  setCategory(item);
                  setFavoritesOnly(false);
                }}
                style={[styles.category, !favoritesOnly && category === item && styles.categoryActive]}
              >
                <Text style={[styles.categoryText, !favoritesOnly && category === item && styles.categoryTextActive]}>
                  {t(`cat_${item}`)}
                </Text>
              </Pressable>
            ))}
          </ScrollView>

          <View style={styles.featured}>
            <View style={styles.featuredIcon}>
              <Ionicons name="heart-circle-outline" size={26} color={colors.paper} />
            </View>
            <View style={styles.featuredCopy}>
              <Text style={styles.featuredTitle}>{t("featuredTitle")}</Text>
              <Text style={styles.featuredText}>{t("featuredText")}</Text>
            </View>
          </View>

          <View style={styles.listHeader}>
            <Text style={styles.listTitle}>
              {favoritesOnly ? tIntimacy("favorites") : AUDIENCES.find((item) => item.value === audience)?.label}
            </Text>
            <Text style={styles.updated}>{t("verifiedSources")}</Text>
          </View>
          <ReviewNotice />
          <View style={styles.list}>
            {articles.length ? (
              articles.map((article) => (
                <ArticleRow key={article.id} article={article} favorite={intimacy.favorites.includes(article.id)} />
              ))
            ) : (
              <Card style={styles.empty}>
                <Ionicons name="search-outline" size={24} color={colors.muted} />
                <Text style={styles.emptyTitle}>{t("noResults")}</Text>
                <Text style={styles.emptyText}>{t("noResultsText")}</Text>
              </Card>
            )}
          </View>

          <Card style={styles.consultCard}>
            <View style={styles.consultIcon}>
              <Ionicons name="chatbubbles-outline" size={22} color={colors.teal} />
            </View>
            <View style={styles.consultCopy}>
              <Text style={styles.consultTitle}>{t("prepareTitle")}</Text>
              <Text style={styles.consultText}>{t("prepareText")}</Text>
            </View>
          </Card>

          <View style={styles.helpCard}>
            <Ionicons name="shield-outline" size={25} color={colors.paper} />
            <Text style={styles.helpTitle}>{t("helpTitle")}</Text>
            <Text style={styles.helpText}>
              {t("helpText", {
                police: emergency.policeLabel,
                medical: emergency.medicalLabel,
                country: emergency.countryLabel,
                helpline: emergency.violenceHelplineLabel,
              })}
            </Text>
            <View style={styles.helpActions}>
              <Pressable
                accessibilityRole="button"
                onPress={() => void Linking.openURL(`tel:${emergency.police}`)}
                style={styles.emergencyButton}
              >
                <Ionicons name="call" size={16} color={colors.danger} />
                <Text style={styles.emergencyText}>{emergency.policeLabel}</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => void Linking.openURL(`tel:${emergency.violenceHelpline}`)}
                style={styles.supportButton}
              >
                <Ionicons name="call-outline" size={16} color={colors.paper} />
                <Text style={styles.supportText}>{t("listen", { number: emergency.violenceHelpline })}</Text>
              </Pressable>
            </View>
          </View>

          <Text style={styles.disclaimer}>{t("disclaimer")}</Text>
        </ScrollView>
      </SafeAreaView>
    </Page>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 42 },
  headingRow: { flexDirection: "row", alignItems: "flex-start" },
  headingCopy: { flex: 1 },
  privateBadge: {
    paddingHorizontal: 8,
    paddingVertical: 6,
    borderRadius: 999,
    backgroundColor: colors.tealMist,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  privateText: { color: colors.teal, fontSize: 12, fontWeight: "900", letterSpacing: 0.7 },
  title: { marginTop: 8, color: colors.ink, fontSize: 28, lineHeight: 34, fontWeight: "900", letterSpacing: -0.8 },
  accent: { color: colors.roseDeep },
  subtitle: { marginTop: 10, color: colors.inkSoft, fontSize: 13, lineHeight: 19 },
  toolsHeader: { marginTop: 22, marginBottom: 10 },
  tools: { flexDirection: "row", flexWrap: "wrap", gap: 10 },
  tool: {
    flexBasis: "47%",
    flexGrow: 1,
    minHeight: 132,
    padding: 14,
    borderRadius: 20,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pressed: { opacity: 0.75 },
  path: { marginTop: 10 },
  toolIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.roseSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  toolTitle: { marginTop: 10, color: colors.ink, fontSize: 15, lineHeight: 21, fontWeight: "900" },
  toolText: { marginTop: 2, color: colors.inkSoft, fontSize: 13, lineHeight: 19 },
  audiencePanel: {
    marginTop: 19,
    padding: 13,
    borderRadius: 20,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.border,
  },
  panelLabel: { marginBottom: 9, color: colors.muted, fontSize: 13, fontWeight: "900", letterSpacing: 0.9 },
  audienceRow: { flexDirection: "row", gap: 7 },
  audienceButton: {
    flex: 1,
    minHeight: 62,
    paddingHorizontal: 4,
    borderRadius: 14,
    backgroundColor: colors.cream,
    alignItems: "center",
    justifyContent: "center",
    gap: 5,
  },
  audienceButtonActive: { backgroundColor: colors.teal },
  audienceText: { textAlign: "center", color: colors.inkSoft, fontSize: 13, fontWeight: "900" },
  audienceTextActive: { color: colors.paper },
  searchWrap: {
    marginTop: 13,
    height: 49,
    paddingHorizontal: 13,
    borderRadius: 15,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  searchInput: { flex: 1, alignSelf: "stretch", color: colors.ink, fontSize: 15 },
  resultCount: {
    minWidth: 25,
    textAlign: "center",
    paddingVertical: 4,
    borderRadius: 999,
    color: colors.roseDeep,
    backgroundColor: colors.roseSoft,
    fontSize: 13,
    fontWeight: "900",
  },
  categories: { paddingVertical: 12, gap: 7 },
  category: {
    minHeight: 44,
    justifyContent: "center",
    paddingHorizontal: 14,
    borderRadius: 999,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.border,
  },
  categoryActive: { backgroundColor: colors.roseSoft, borderColor: colors.rose },
  categoryText: { color: colors.inkSoft, fontSize: 13, fontWeight: "800" },
  categoryTextActive: { color: colors.roseDeep },
  featured: {
    padding: 16,
    borderRadius: 21,
    // Fixed deep rose in both themes, so the light text stays readable.
    backgroundColor: "#A94866",
    flexDirection: "row",
    alignItems: "center",
  },
  featuredIcon: {
    width: 45,
    height: 45,
    borderRadius: 15,
    backgroundColor: "rgba(255,255,255,0.15)",
    alignItems: "center",
    justifyContent: "center",
  },
  featuredCopy: { flex: 1, marginStart: 12 },
  featuredTitle: { color: "#FFFFFF", fontSize: 13, lineHeight: 18, fontWeight: "900" },
  featuredText: { marginTop: 4, color: "#F8DEE5", fontSize: 13, lineHeight: 18 },
  listHeader: {
    marginTop: 23,
    marginBottom: 9,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  listTitle: { color: colors.ink, fontSize: 16, fontWeight: "900" },
  updated: { color: colors.muted, fontSize: 12, fontWeight: "900", letterSpacing: 0.7 },
  list: { marginTop: 12 },
  empty: { alignItems: "center", paddingVertical: 25 },
  emptyTitle: { marginTop: 8, color: colors.ink, fontSize: 13, fontWeight: "900" },
  emptyText: { marginTop: 4, color: colors.muted, fontSize: 13 },
  consultCard: {
    marginTop: 18,
    flexDirection: "row",
    alignItems: "flex-start",
    backgroundColor: colors.tealMist,
    shadowOpacity: 0,
  },
  consultIcon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    backgroundColor: colors.tealSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  consultCopy: { flex: 1, marginStart: 11 },
  consultTitle: { color: colors.teal, fontSize: 14, fontWeight: "900" },
  consultText: { marginTop: 4, color: colors.inkSoft, fontSize: 13, lineHeight: 18 },
  helpCard: { marginTop: 15, padding: 18, borderRadius: 23, backgroundColor: colors.tealDeep },
  helpTitle: { marginTop: 10, color: "#FFFFFF", fontSize: 15, fontWeight: "900" },
  helpText: { marginTop: 6, color: "#D7E8E5", fontSize: 13, lineHeight: 19 },
  helpActions: { marginTop: 13, flexDirection: "row", gap: 8 },
  emergencyButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 13,
    backgroundColor: colors.paper,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  emergencyText: { color: colors.danger, fontSize: 13, fontWeight: "900" },
  supportButton: {
    flex: 1,
    minHeight: 44,
    borderRadius: 13,
    backgroundColor: "rgba(255,255,255,0.13)",
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 6,
  },
  supportText: { color: colors.paper, fontSize: 13, fontWeight: "900" },
  disclaimer: { marginTop: 16, textAlign: "center", color: colors.muted, fontSize: 13, lineHeight: 18 },
});
