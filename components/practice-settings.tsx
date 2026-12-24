import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import { Alert, Linking, Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { Card } from "@/components/ui";
import { tInformation as t } from "@/src/i18n/texts/information";
import { api } from "@/src/lib/api-client";
import { useInformation } from "@/src/lib/information";
import { useBloom } from "@/src/state/bloom-context";
import { LANGUAGE, type Language } from "@/src/i18n/core";
import { colors } from "@/src/theme/colors";

/** Version of the newsletter text the patient agrees to (`newsletterText`). */
const NEWSLETTER_CONSENT_VERSION = "2026-12-22";

/** Best effort: at worst the next e-mail comes in the previous language. */
export const saveNewsletterLanguage = (language: Language) =>
  api("/v1/me/newsletter-language", { method: "PUT", body: { language } }).catch(() => undefined);

/** Newsletter: off until the patient turns it on. Needs the online account; never offered to a declared minor. */
export function NewsletterSetting({ labelStyle }: { labelStyle: object }) {
  const bloom = useBloom();
  const [granted, setGranted] = useState<boolean | null>(null);
  const available = bloom.status === "ready" && bloom.profile?.ageRange !== "13-17";
  useEffect(() => {
    if (!available) return;
    let active = true;
    api<{ consents: { newsletter: { granted: boolean } | null }; newsletterLanguage?: Language }>("/v1/me")
      .then((me) => {
        const subscribed = me.consents.newsletter?.granted ?? false;
        // The app may have changed language since she subscribed.
        if (subscribed && me.newsletterLanguage && me.newsletterLanguage !== LANGUAGE)
          void saveNewsletterLanguage(LANGUAGE);
        if (active) setGranted(subscribed);
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [available]);
  if (!available || granted === null) return null;

  async function change(next: boolean) {
    setGranted(next);
    try {
      await api("/v1/me/consents", {
        method: "POST",
        body: { kind: "newsletter", version: NEWSLETTER_CONSENT_VERSION, granted: next, language: LANGUAGE },
      });
    } catch {
      setGranted(!next);
      Alert.alert(t("newsletterTitle"), t("newsletterFailed"));
    }
  }

  return (
    <>
      <Text style={labelStyle}>{t("newsletter")}</Text>
      <Card style={styles.row}>
        <View style={styles.copy}>
          <Text style={styles.title}>{t("newsletterTitle")}</Text>
          <Text style={styles.text}>{t("newsletterText")}</Text>
        </View>
        <Switch
          accessibilityLabel={t("newsletterTitle")}
          value={granted}
          onValueChange={(value) => void change(value)}
          trackColor={{ false: colors.border, true: colors.tealSoft }}
          thumbColor={granted ? colors.teal : colors.muted}
        />
      </Card>
    </>
  );
}

/** Contact details entered in the dashboard; nothing is shown while they are empty. */
export function PracticeContact({ labelStyle }: { labelStyle: object }) {
  const { contact } = useInformation();
  const { contactName, contactAddress, openingHours, contactPhone, contactEmail, website } = contact;
  const links = [
    contactPhone && {
      icon: "call-outline" as const,
      label: t("call", { value: contactPhone }),
      url: `tel:${contactPhone.replace(/[^0-9+]/g, "")}`,
    },
    contactEmail && {
      icon: "mail-outline" as const,
      label: t("write", { value: contactEmail }),
      url: `mailto:${contactEmail}`,
    },
    website && {
      icon: "globe-outline" as const,
      label: t("visit", { value: website.replace(/^https:\/\//, "") }),
      url: website,
    },
  ].filter((link) => !!link);
  if (!links.length && !contactName && !contactAddress && !openingHours) return null;

  return (
    <>
      <Text style={labelStyle}>{t("contact")}</Text>
      <Card>
        {contactName ? <Text style={styles.title}>{contactName}</Text> : null}
        {contactAddress ? <Text style={styles.text}>{contactAddress}</Text> : null}
        {openingHours ? <Text style={styles.text}>{openingHours}</Text> : null}
        {links.map((link) => (
          <Pressable
            key={link.url}
            accessibilityRole="link"
            onPress={() => void Linking.openURL(link.url)}
            style={styles.link}
          >
            <Ionicons name={link.icon} size={19} color={colors.teal} />
            <Text style={styles.linkText}>{link.label}</Text>
          </Pressable>
        ))}
        <Text style={styles.text}>{t("contactHint")}</Text>
      </Card>
    </>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  copy: { flex: 1, marginEnd: 12 },
  title: { color: colors.ink, fontSize: 14, fontWeight: "900" },
  text: { marginTop: 5, color: colors.inkSoft, fontSize: 13, lineHeight: 18 },
  link: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 10 },
  linkText: { flex: 1, color: colors.teal, fontSize: 14, fontWeight: "800" },
});
