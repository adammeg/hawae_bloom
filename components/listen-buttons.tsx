import { Ionicons } from "@expo/vector-icons";
import * as Speech from "expo-speech";
import { useEffect, useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { translationOf } from "@/shared/catalog";
import type { ContentLanguage, EducationContent } from "@/shared/types";
import { LANGUAGE } from "@/src/i18n/core";
import { tAudio as t } from "@/src/i18n/texts/read-aloud";
import { pickVoice, spokenPassages } from "@/src/lib/read-aloud";
import { useApiResource } from "@/src/lib/use-api";
import { colors } from "@/src/theme/colors";

type Spoken = Pick<EducationContent, "title" | "summary" | "sections" | "warningSigns">;

/**
 * Listen to a sheet in the displayed language, or in derja. Derja is read from
 * the reviewed (published) version only; in development, from the bundled
 * translation so it can be checked.
 */
export function ListenButtons({
  slug,
  content,
  language = LANGUAGE,
}: {
  /** Academy sheet, whose derja version is offered too. Absent for the other texts. */
  slug?: string;
  content: Spoken;
  /** Language of the text itself: a sheet not translated yet is shown, and read, in French. */
  language?: ContentLanguage;
}) {
  const [playing, setPlaying] = useState<ContentLanguage | null>(null);
  const [noVoice, setNoVoice] = useState(false);
  const published = useApiResource<{ content: EducationContent }>(
    LANGUAGE === "aeb" || !slug ? null : `/v1/academy/${encodeURIComponent(slug)}?lang=aeb&audio=1`,
  ).data?.content;
  const derja: Spoken | undefined =
    LANGUAGE === "aeb" || !slug
      ? undefined
      : published?.language === "aeb" && published.status === "published"
        ? published
        : __DEV__
          ? translationOf(slug, "aeb")
          : undefined;

  useEffect(() => () => void Speech.stop(), []);

  async function toggle(language: ContentLanguage, text: Spoken) {
    await Speech.stop();
    setNoVoice(false);
    if (playing === language) return setPlaying(null);
    const voices = await Speech.getAvailableVoicesAsync().catch(() => []);
    const voice = pickVoice(voices, language);
    // Some engines list no voice until first use: only refuse when the list is known and lacks the language.
    if (!voice && voices.length) {
      setPlaying(null);
      return setNoVoice(true);
    }
    setPlaying(language);
    const passages = spokenPassages(text);
    passages.forEach((passage, index) =>
      Speech.speak(passage, {
        language: voice?.language,
        voice: voice?.identifier,
        rate: 0.95,
        onDone: index === passages.length - 1 ? () => setPlaying(null) : undefined,
        onError: () => setPlaying(null),
      }),
    );
  }

  const button = (language: ContentLanguage, label: string, text: Spoken) => (
    <Pressable accessibilityRole="button" onPress={() => void toggle(language, text)} style={styles.button}>
      <Ionicons name={playing === language ? "stop-circle" : "volume-high-outline"} size={19} color={colors.teal} />
      <Text style={styles.label}>{playing === language ? t("stop") : label}</Text>
    </Pressable>
  );

  return (
    <View style={styles.block}>
      <View style={styles.row}>
        {button(language, t("listen"), content)}
        {derja ? button("aeb", t("listenDerja"), derja) : null}
      </View>
      {noVoice ? (
        <Text accessibilityRole="alert" style={styles.note}>
          {t("noVoice")}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  block: { marginTop: 12, marginBottom: 6 },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  button: {
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.teal,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
  },
  label: { color: colors.teal, fontSize: 14, fontWeight: "900" },
  note: { marginTop: 8, color: colors.muted, fontSize: 13, lineHeight: 18 },
});
