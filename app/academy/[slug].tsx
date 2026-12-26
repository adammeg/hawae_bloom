import { useLocalSearchParams } from "expo-router";
import { ActivityIndicator, Pressable, ScrollView, StyleSheet, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ContentReader, ScreenHeader } from "@/components/content-reader";
import { Card, DecorativeBackdrop, Page } from "@/components/ui";
import type { EducationContent } from "@/shared/types";
import { useApiResource } from "@/src/lib/use-api";
import { colors } from "@/src/theme/colors";
import { tBloom as t } from "@/src/i18n/texts/bloom";
import { academyContentPath } from "@/src/lib/academy";

export default function AcademyContentScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const { data, error, loading, retry } = useApiResource<{ content: EducationContent }>(
    slug ? academyContentPath(slug) : null,
  );
  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content}>
          <ScreenHeader eyebrow={t("academyEyebrow")} title={t("sheetTitle")} />
          {loading ? (
            <ActivityIndicator color={colors.rose} style={styles.loader} />
          ) : error || !data ? (
            <Card style={styles.state}>
              <Text style={styles.muted}>{error ?? t("unavailableContent")}</Text>
              <Pressable accessibilityRole="button" onPress={retry} style={styles.retry}>
                <Text style={styles.retryText}>{t("retry")}</Text>
              </Pressable>
            </Card>
          ) : (
            <ContentReader content={data.content} />
          )}
        </ScrollView>
      </SafeAreaView>
    </Page>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  loader: { marginTop: 30 },
  state: { marginTop: 16 },
  muted: { color: colors.inkSoft, fontSize: 14, lineHeight: 20 },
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
});
