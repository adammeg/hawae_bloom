import { Ionicons } from "@expo/vector-icons";
import { router } from "expo-router";
import type { ReactNode } from "react";
import { Linking, Pressable, StyleSheet, Text, View } from "react-native";
import { DemoNotice, Eyebrow } from "@/components/ui";
import type { EducationContent } from "@/shared/types";
import { usePreferences } from "@/src/state/preferences-context";
import { colors } from "@/src/theme/colors";
import { DATE_LOCALE } from "@/src/i18n/core";

/** Back button + eyebrow + title, shared by the Bloom screens. */
export function ScreenHeader({
  eyebrow,
  title,
  accent,
  right,
}: {
  eyebrow: string;
  title: string;
  accent?: string;
  right?: ReactNode;
}) {
  return (
    <View>
      <View style={styles.topbar}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel="Retour"
          onPress={() => (router.canGoBack() ? router.back() : router.replace("/"))}
          style={styles.back}
        >
          <Ionicons name="arrow-back" size={20} color={colors.teal} />
        </Pressable>
        {right}
      </View>
      <Eyebrow>{eyebrow}</Eyebrow>
      <Text accessibilityRole="header" style={styles.title}>
        {title}
        {accent ? <Text style={styles.accent}> {accent}</Text> : null}
      </Text>
    </View>
  );
}

const formatDate = (iso?: string) =>
  iso ? new Intl.DateTimeFormat(DATE_LOCALE, { dateStyle: "long" }).format(new Date(`${iso}T12:00:00`)) : "";

/**
 * Educational content: summary, sections, warning signs (with the emergency
 * number of the user’s country), references and medical review status.
 */
export function ContentReader({ content }: { content: EducationContent }) {
  const { emergency } = usePreferences();
  const reviewed = content.status === "published";
  return (
    <View>
      {!reviewed ? (
        <DemoNotice title="Contenu en cours de relecture médicale">
          Cette fiche n’a pas encore été validée par une professionnelle de santé. Elle n’est visible qu’en version de
          développement.
        </DemoNotice>
      ) : null}
      <Text style={styles.contentTitle}>{content.title}</Text>
      <Text style={styles.summary}>{content.summary}</Text>
      {content.sections.map((section) => (
        <View key={section.heading} style={styles.section}>
          <Text accessibilityRole="header" style={styles.heading}>
            {section.heading}
          </Text>
          <Text style={styles.body}>{section.body}</Text>
        </View>
      ))}
      {content.warningSigns?.length ? (
        <View accessibilityRole="alert" style={styles.warning}>
          <View style={styles.warningHeader}>
            <Ionicons name="warning-outline" size={20} color={colors.danger} />
            <Text style={styles.warningTitle}>Quand consulter sans attendre</Text>
          </View>
          {content.warningSigns.map((sign) => (
            <Text key={sign} style={styles.warningItem}>
              • {sign}
            </Text>
          ))}
          <Pressable
            accessibilityRole="button"
            onPress={() => void Linking.openURL(`tel:${emergency.medical}`)}
            style={styles.call}
          >
            <Ionicons name="call" size={16} color={colors.paper} />
            <Text style={styles.callText}>Urgence : {emergency.medicalLabel}</Text>
          </Pressable>
        </View>
      ) : null}
      <Text style={styles.disclaimer}>
        Information générale : elle ne remplace pas une consultation, un diagnostic ou un traitement.
      </Text>
      <Text style={styles.referencesTitle}>Références</Text>
      {content.references.map((reference) => (
        <Pressable
          key={reference.url + reference.title}
          accessibilityRole="link"
          onPress={() => void Linking.openURL(reference.url)}
          style={styles.reference}
        >
          <Ionicons name="open-outline" size={14} color={colors.teal} />
          <Text style={styles.referenceText}>
            {reference.organisation} — {reference.title}
            {reference.year ? ` (${reference.year})` : ""}
          </Text>
        </Pressable>
      ))}
      <Text style={styles.meta}>
        {reviewed && content.reviewer
          ? `Relu par ${content.reviewer} le ${formatDate(content.validatedAt)}. `
          : `Rédaction : ${content.author}. `}
        Version {content.version} · prochaine relecture le {formatDate(content.reviewDueAt)}.
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  topbar: { flexDirection: "row", justifyContent: "space-between", alignItems: "center", marginBottom: 20 },
  back: {
    width: 44,
    height: 44,
    borderRadius: 14,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { marginTop: 8, color: colors.ink, fontSize: 28, lineHeight: 34, fontWeight: "900" },
  accent: { color: colors.roseDeep },
  contentTitle: { marginTop: 16, color: colors.ink, fontSize: 22, lineHeight: 28, fontWeight: "900" },
  summary: { marginTop: 8, color: colors.ink, fontSize: 16, lineHeight: 24 },
  section: { marginTop: 18 },
  heading: { color: colors.teal, fontSize: 16, fontWeight: "900" },
  body: { marginTop: 6, color: colors.inkSoft, fontSize: 15, lineHeight: 23 },
  warning: {
    marginTop: 20,
    padding: 14,
    borderRadius: 16,
    backgroundColor: colors.dangerSoft,
    borderWidth: 1,
    borderColor: colors.dangerBorder,
  },
  warningHeader: { flexDirection: "row", alignItems: "center", gap: 8, marginBottom: 6 },
  warningTitle: { color: colors.danger, fontSize: 15, fontWeight: "900" },
  warningItem: { marginTop: 4, color: colors.ink, fontSize: 14, lineHeight: 21 },
  call: {
    marginTop: 12,
    alignSelf: "flex-start",
    minHeight: 44,
    paddingHorizontal: 14,
    borderRadius: 12,
    backgroundColor: colors.danger,
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  callText: { color: colors.paper, fontSize: 14, fontWeight: "900" },
  disclaimer: { marginTop: 16, color: colors.inkSoft, fontSize: 13, lineHeight: 19, fontStyle: "italic" },
  referencesTitle: { marginTop: 18, color: colors.ink, fontSize: 15, fontWeight: "900" },
  reference: { marginTop: 8, flexDirection: "row", gap: 8, alignItems: "flex-start" },
  referenceText: { flex: 1, color: colors.teal, fontSize: 13, lineHeight: 19, textDecorationLine: "underline" },
  meta: { marginTop: 16, color: colors.muted, fontSize: 12, lineHeight: 17 },
});
