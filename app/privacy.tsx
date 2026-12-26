import { Ionicons } from "@expo/vector-icons";
import { router, type Href } from "expo-router";
import { useState } from "react";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ActionButton, Card, DecorativeBackdrop, Eyebrow, LoadingView, Page } from "@/components/ui";
import { PRIVACY_POLICY, PRIVACY_POLICY_VERSION } from "@/src/data/privacy-policy";
import { useAuth } from "@/src/state/auth-context";
import { useCycle } from "@/src/state/cycle-context";
import { useWipeDevice } from "@/src/state/use-wipe-device";
import { colors } from "@/src/theme/colors";
import { DATE_LOCALE, FLIP, LANGUAGE } from "@/src/i18n/core";
import { POLICY_TEXTS, tPrivacy as t } from "@/src/i18n/texts/privacy";

/**
 * Privacy policy. Readable by anyone; a signed-in patient who has not accepted
 * the current version is sent here and must accept it to use the app.
 */
/** French is the reference; other languages show an informative translation. */
const POLICY = LANGUAGE === "fr" ? PRIVACY_POLICY : POLICY_TEXTS[LANGUAGE];

export default function PrivacyScreen() {
  const auth = useAuth();
  const { settings } = useCycle();
  const wipeDevice = useWipeDevice();
  const [saving, setSaving] = useState(false);

  if (!auth.hydrated) return <LoadingView />;
  const mustAccept = Boolean(auth.user) && !auth.privacyAccepted;

  async function accept() {
    setSaving(true);
    try {
      await auth.acceptPrivacy();
      router.replace((settings.onboardingComplete ? "/(tabs)" : "/welcome") as Href);
    } finally {
      setSaving(false);
    }
  }

  function decline() {
    const message = t("declineText");
    const remove = () => void wipeDevice().then(() => router.replace("/auth" as Href));
    const signOut = () => void auth.signOut().then(() => router.replace("/auth" as Href));
    if (Platform.OS === "web") {
      if (typeof window !== "undefined" && window.confirm(`${message}\n\n${t("declineWeb")}`)) remove();
      else signOut();
      return;
    }
    Alert.alert(t("declineTitle"), message, [
      { text: t("cancel"), style: "cancel" },
      { text: t("signOut"), onPress: signOut },
      { text: t("deleteData"), style: "destructive", onPress: remove },
    ]);
  }

  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content}>
          {!mustAccept ? (
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("back")}
              onPress={() => (router.canGoBack() ? router.back() : router.replace("/" as Href))}
              style={styles.back}
            >
              <Ionicons name="arrow-back" style={FLIP} size={20} color={colors.teal} />
            </Pressable>
          ) : null}
          <Eyebrow>{t("eyebrow")}</Eyebrow>
          <Text accessibilityRole="header" style={styles.title}>
            {t("titleStart")}
            <Text style={styles.accent}>{t("titleAccent")}</Text>
          </Text>
          <Text style={styles.version}>
            {t("version", {
              date: new Intl.DateTimeFormat(DATE_LOCALE, { dateStyle: "long" }).format(
                new Date(`${PRIVACY_POLICY_VERSION}T12:00:00`),
              ),
            })}
          </Text>

          {mustAccept ? (
            <Card style={styles.notice}>
              <Ionicons name="shield-checkmark-outline" size={22} color={colors.teal} />
              <Text style={styles.noticeText}>{t("mustAccept")}</Text>
            </Card>
          ) : null}

          {t("translationNote") ? <Text style={styles.version}>{t("translationNote")}</Text> : null}
          {POLICY.map((section) => (
            <View key={section.title} style={styles.section}>
              <Text accessibilityRole="header" style={styles.sectionTitle}>
                {section.title}
              </Text>
              {section.paragraphs.map((paragraph) => (
                <Text key={paragraph} style={styles.paragraph}>
                  {paragraph}
                </Text>
              ))}
            </View>
          ))}

          {mustAccept ? (
            <View style={styles.actions}>
              <ActionButton
                label={saving ? t("saving") : t("accept")}
                icon="checkmark"
                onPress={() => {
                  if (!saving) void accept();
                }}
              />
              <Pressable accessibilityRole="button" onPress={decline} style={styles.decline}>
                <Text style={styles.declineText}>{t("decline")}</Text>
              </Pressable>
            </View>
          ) : auth.privacyConsent ? (
            <Text style={styles.accepted}>
              {t("acceptedOn", {
                date: new Intl.DateTimeFormat(DATE_LOCALE, { dateStyle: "long", timeStyle: "short" }).format(
                  new Date(auth.privacyConsent.acceptedAt),
                ),
              })}
            </Text>
          ) : null}
        </ScrollView>
      </SafeAreaView>
    </Page>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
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
  version: { marginTop: 8, color: colors.muted, fontSize: 13 },
  notice: {
    marginTop: 18,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    backgroundColor: colors.tealMist,
    shadowOpacity: 0,
  },
  noticeText: { flex: 1, color: colors.ink, fontSize: 14, lineHeight: 20 },
  section: { marginTop: 22 },
  sectionTitle: { color: colors.ink, fontSize: 17, fontWeight: "900" },
  paragraph: { marginTop: 8, color: colors.inkSoft, fontSize: 14, lineHeight: 21 },
  actions: { marginTop: 28, gap: 12 },
  decline: { minHeight: 48, alignItems: "center", justifyContent: "center" },
  declineText: { color: colors.danger, fontSize: 15, fontWeight: "800" },
  accepted: { marginTop: 24, color: colors.muted, fontSize: 13 },
});
