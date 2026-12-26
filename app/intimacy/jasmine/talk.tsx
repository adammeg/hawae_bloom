import { router, type Href } from "expo-router";
import { useState } from "react";
import { Share, StyleSheet, Text } from "react-native";
import { SectionHeading } from "@/components/intimacy-ui";
import { JasmineStepShell } from "@/components/jasmine-ui";
import { Check, Label, PrimaryButton } from "@/components/journey-ui";
import { Card } from "@/components/ui";
import { PARTNER_SENTENCES } from "@/src/data/jasmine-path";
import { tJasmine as t } from "@/src/i18n/texts/jasmine";
import { pick, toggle } from "@/src/lib/intimacy";
import { colors } from "@/src/theme/colors";

/** Words for her partner and for a consultation. The message carries no mention of the app. */
export default function TalkScreen() {
  const [chosen, setChosen] = useState<string[]>([]);
  const message = PARTNER_SENTENCES.filter((sentence) => chosen.includes(sentence.id))
    .map((sentence) => pick(sentence.text))
    .join("\n");
  return (
    <JasmineStepShell step="talk" intro={t("talkIntro")}>
      <SectionHeading>{t("talkPartner")}</SectionHeading>
      <Card>
        {PARTNER_SENTENCES.map((sentence) => (
          <Check
            key={sentence.id}
            label={pick(sentence.text)}
            value={chosen.includes(sentence.id)}
            onChange={() => setChosen(toggle(chosen, sentence.id))}
          />
        ))}
      </Card>
      <Label>{t("talkPreview")}</Label>
      <Card style={styles.preview}>
        <Text style={styles.text}>{message || t("talkEmpty")}</Text>
      </Card>
      <PrimaryButton
        label={t("talkSend")}
        disabled={!message}
        onPress={() => void Share.share({ message }).catch(() => undefined)}
      />
      <SectionHeading hint={t("talkCareText")}>{t("talkCare")}</SectionHeading>
      <PrimaryButton
        label={t("talkCareButton")}
        onPress={() => router.push("/intimacy/consultation?topics=impossible" as Href)}
      />
    </JasmineStepShell>
  );
}

const styles = StyleSheet.create({
  preview: { backgroundColor: colors.tealMist, shadowOpacity: 0 },
  text: { color: colors.ink, fontSize: 16, lineHeight: 25 },
});
