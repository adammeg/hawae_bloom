import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import { Redirect, router } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card, DecorativeBackdrop, Eyebrow, LoadingView, Page } from "@/components/ui";
import { useAuth } from "@/src/state/auth-context";
import { usePatientData } from "@/src/state/patient-data-context";
import { colors } from "@/src/theme/colors";
import { DATE_LOCALE, FLIP } from "@/src/i18n/core";
import { tPrivacy as t } from "@/src/i18n/texts/privacy";

export default function RecordScreen() {
  const auth = useAuth();
  const { data, addAttachment } = usePatientData();
  if (!auth.hydrated) return <LoadingView />;
  if (!auth.user) return <Redirect href="/auth" />;
  async function pickDocument() {
    const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true, multiple: false });
    if (!result.canceled) {
      const file = result.assets[0];
      if (file) addAttachment({ name: file.name, uri: file.uri, mimeType: file.mimeType });
    }
  }
  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("back")}
            onPress={() => router.back()}
            style={styles.back}
          >
            <Ionicons name="arrow-back" style={FLIP} size={20} color={colors.teal} />
          </Pressable>
          <Eyebrow>{t("recordEyebrow")}</Eyebrow>
          <Text style={styles.title}>
            {t("recordTitleStart")}
            <Text style={styles.accent}>{t("recordTitleAccent")}</Text>
          </Text>
          <View style={styles.readOnly}>
            <Ionicons name="eye-outline" size={16} color={colors.teal} />
            <Text style={styles.readOnlyText}>{t("readOnly")}</Text>
          </View>
          <RecordSection icon="water-outline" title={t("bloodType")} values={[data.record.bloodType]} />
          <RecordSection icon="alert-circle-outline" title={t("allergies")} values={data.record.allergies} />
          <RecordSection icon="document-text-outline" title={t("history")} values={data.record.history} />
          <RecordSection icon="medkit-outline" title={t("treatments")} values={data.record.currentTreatments} />
          <View style={styles.attachHeader}>
            <View>
              <Text style={styles.sectionTitle}>{t("attachments")}</Text>
              <Text style={styles.sectionHint}>{t("attachmentsHint")}</Text>
            </View>
            <Pressable accessibilityRole="button" onPress={() => void pickDocument()} style={styles.add}>
              <Ionicons name="attach" size={18} color={colors.paper} />
              <Text style={styles.addText}>{t("add")}</Text>
            </Pressable>
          </View>
          {data.attachments.length ? (
            data.attachments.map((item) => (
              <Card key={item.id} style={styles.attachment}>
                <View style={styles.fileIcon}>
                  <Ionicons name="document-outline" size={21} color={colors.roseDeep} />
                </View>
                <View style={styles.fileCopy}>
                  <Text numberOfLines={1} style={styles.fileName}>
                    {item.name}
                  </Text>
                  <Text style={styles.fileMeta}>
                    {new Intl.DateTimeFormat(DATE_LOCALE).format(new Date(item.addedAt))}
                  </Text>
                </View>
              </Card>
            ))
          ) : (
            <Text style={styles.empty}>{t("noAttachments")}</Text>
          )}
        </ScrollView>
      </SafeAreaView>
    </Page>
  );
}
function RecordSection({
  icon,
  title,
  values,
}: {
  icon: "water-outline" | "alert-circle-outline" | "document-text-outline" | "medkit-outline";
  title: string;
  values: string[];
}) {
  return (
    <Card style={styles.section}>
      <View style={styles.sectionIcon}>
        <Ionicons name={icon} size={20} color={colors.teal} />
      </View>
      <View style={styles.sectionCopy}>
        <Text style={styles.sectionTitle}>{title}</Text>
        {values.map((value) => (
          <Text key={value} style={styles.value}>
            • {value.startsWith("Non renseign") ? t("notProvided") : value}
          </Text>
        ))}
      </View>
      <Ionicons name="lock-closed-outline" size={15} color={colors.muted} />
    </Card>
  );
}
const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 36 },
  back: {
    width: 44,
    height: 44,
    marginBottom: 22,
    borderRadius: 14,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  title: { marginTop: 8, color: colors.ink, fontSize: 29, lineHeight: 35, fontWeight: "900" },
  accent: { color: colors.roseDeep },
  readOnly: {
    alignSelf: "flex-start",
    marginTop: 12,
    paddingHorizontal: 10,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: colors.tealMist,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  readOnlyText: { color: colors.teal, fontSize: 13, fontWeight: "900" },
  section: { marginTop: 10, flexDirection: "row", alignItems: "flex-start", shadowOpacity: 0.035 },
  sectionIcon: {
    width: 41,
    height: 41,
    borderRadius: 13,
    backgroundColor: colors.tealMist,
    alignItems: "center",
    justifyContent: "center",
  },
  sectionCopy: { flex: 1, marginStart: 11 },
  sectionTitle: { color: colors.ink, fontSize: 13, fontWeight: "900" },
  value: { marginTop: 5, color: colors.inkSoft, fontSize: 13, lineHeight: 19 },
  attachHeader: {
    marginTop: 25,
    marginBottom: 9,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  sectionHint: { marginTop: 3, color: colors.muted, fontSize: 13 },
  add: {
    paddingHorizontal: 11,
    minHeight: 44,
    borderRadius: 12,
    backgroundColor: colors.teal,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  addText: { color: colors.paper, fontSize: 13, fontWeight: "900" },
  attachment: { marginBottom: 8, flexDirection: "row", alignItems: "center", shadowOpacity: 0.03 },
  fileIcon: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.roseSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  fileCopy: { flex: 1, marginStart: 10 },
  fileName: { color: colors.ink, fontSize: 13, fontWeight: "900" },
  fileMeta: { marginTop: 3, color: colors.muted, fontSize: 13 },
  empty: { padding: 18, textAlign: "center", color: colors.muted, fontSize: 13 },
});
