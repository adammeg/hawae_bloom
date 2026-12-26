import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams } from "expo-router";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { ArticleRow, IntimacyShell, SectionHeading, useIntimacy } from "@/components/intimacy-ui";
import { JasmineLink } from "@/components/jasmine-ui";
import { Check } from "@/components/journey-ui";
import { ListenButtons } from "@/components/listen-buttons";
import { Card } from "@/components/ui";
import { INTIMACY_TOPICS } from "@/src/data/intimacy-tools";
import { articleById } from "@/src/data/sexual-health";
import { tIntimacy as t } from "@/src/i18n/texts/intimacy";
import { tSexual } from "@/src/i18n/texts/sexual-health";
import { pick, toggle } from "@/src/lib/intimacy";
import { colors } from "@/src/theme/colors";

export default function IntimacyArticleScreen() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { intimacy, change } = useIntimacy();
  const article = articleById(id);
  if (!article) return <IntimacyShell title={t("notFound")}>{null}</IntimacyShell>;

  const favorite = intimacy.favorites.includes(article.id);
  // The subject this article speaks of first gives the questions, then its other articles.
  const topic =
    INTIMACY_TOPICS.find((item) => item.articles[0] === article.id) ??
    INTIMACY_TOPICS.find((item) => item.articles.includes(article.id));
  const others = (topic?.articles ?? []).filter((other) => other !== article.id).slice(0, 2);

  return (
    <IntimacyShell
      title={article.title}
      right={
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ selected: favorite }}
          accessibilityLabel={favorite ? t("removeFavorite") : t("addFavorite")}
          onPress={() => change((current) => ({ ...current, favorites: toggle(current.favorites, article.id) }))}
          style={styles.heart}
        >
          <Ionicons name={favorite ? "heart" : "heart-outline"} size={22} color={colors.roseDeep} />
        </Pressable>
      }
    >
      <Text style={styles.summary}>{article.summary}</Text>
      <ListenButtons
        content={{
          title: article.title,
          summary: article.summary,
          sections: [{ heading: t("keyPoints"), body: `${article.body}\n${article.keyPoints.join(". ")}` }],
        }}
      />
      {article.body.split("\n\n").map((paragraph) => (
        <Text key={paragraph} style={styles.body}>
          {paragraph}
        </Text>
      ))}
      <Card style={styles.points}>
        <Text style={styles.pointsTitle}>{t("keyPoints")}</Text>
        {article.keyPoints.map((point) => (
          <View key={point} style={styles.point}>
            <Ionicons name="checkmark-circle" size={19} color={colors.teal} />
            <Text style={styles.pointText}>{point}</Text>
          </View>
        ))}
      </Card>

      {article.id === "vaginismus" ? (
        <View style={styles.path}>
          <JasmineLink />
        </View>
      ) : null}

      {topic ? (
        <>
          <SectionHeading hint={t("askHint")}>{t("askTitle")}</SectionHeading>
          <Card>
            {Object.entries(topic.questions).map(([question, text]) => (
              <Check
                key={question}
                label={pick(text)}
                value={intimacy.questions.includes(question)}
                onChange={() => change((current) => ({ ...current, questions: toggle(current.questions, question) }))}
              />
            ))}
          </Card>
        </>
      ) : null}

      {others.length ? <SectionHeading>{t("readAlso")}</SectionHeading> : null}
      {others.map((other) => {
        const next = articleById(other);
        return next ? <ArticleRow key={other} article={next} /> : null;
      })}

      <Pressable accessibilityRole="link" onPress={() => void Linking.openURL(article.sourceUrl)} style={styles.source}>
        <Ionicons name="open-outline" size={16} color={colors.teal} />
        <Text style={styles.sourceText}>
          {t("source")} : {article.sourceLabel}
        </Text>
      </Pressable>
      <Text style={styles.disclaimer}>{tSexual("disclaimer")}</Text>
    </IntimacyShell>
  );
}

const styles = StyleSheet.create({
  heart: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  summary: { marginTop: 14, color: colors.ink, fontSize: 17, lineHeight: 26, fontWeight: "700" },
  body: { marginTop: 12, color: colors.inkSoft, fontSize: 16, lineHeight: 25 },
  path: { marginTop: 14 },
  points: { marginTop: 20, backgroundColor: colors.tealMist, shadowOpacity: 0 },
  pointsTitle: { color: colors.teal, fontSize: 15, fontWeight: "900" },
  point: { marginTop: 10, flexDirection: "row", alignItems: "flex-start", gap: 9 },
  pointText: { flex: 1, color: colors.ink, fontSize: 15, lineHeight: 22 },
  source: { marginTop: 20, minHeight: 44, flexDirection: "row", alignItems: "center", gap: 8 },
  sourceText: { flex: 1, color: colors.teal, fontSize: 14, lineHeight: 20, fontWeight: "800" },
  disclaimer: { marginTop: 8, color: colors.muted, fontSize: 13, lineHeight: 19 },
});
