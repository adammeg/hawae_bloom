import { Ionicons } from "@expo/vector-icons";
import { router, type Href } from "expo-router";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "@/components/content-reader";
import { Card, DecorativeBackdrop, Page } from "@/components/ui";
import { useCycle } from "@/src/state/cycle-context";
import { colors } from "@/src/theme/colors";

const JOURNEYS = [
  {
    href: "/journeys/pregnancy",
    icon: "heart-outline",
    title: "Grossesse",
    text: "Semaines d'aménorrhée, guide de la semaine, journal, examens et signes d'alerte.",
  },
  {
    href: "/journeys/postpartum",
    icon: "flower-outline",
    title: "Post-partum",
    text: "Récupération, périnée, alimentation du bébé, moral et visite postnatale.",
  },
  {
    href: "/journeys/menopause",
    icon: "sunny-outline",
    title: "Périménopause et ménopause",
    text: "Transition, bouffées de chaleur, sommeil, santé osseuse et résumé pour la consultation.",
  },
] as const;

/**
 * Life-stage journeys. Each one is open to every user who chooses it: nothing
 * is inferred from age, and journeys can be followed at the same time.
 */
export default function JourneysScreen() {
  const { settings } = useCycle();
  const current =
    settings.careMode === "pregnancy" ? "/journeys/pregnancy" : settings.deliveredAt ? "/journeys/postpartum" : null;
  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content}>
          <ScreenHeader eyebrow="MES PARCOURS DE VIE" title="À chaque étape," accent="à vos côtés." />
          <Text style={styles.intro}>
            Choisissez librement les parcours qui vous concernent : ils peuvent se cumuler, et vos notes restent sur
            votre téléphone.
          </Text>
          <View style={styles.list}>
            {JOURNEYS.map((journey) => (
              <Pressable
                key={journey.href}
                accessibilityRole="button"
                onPress={() => router.push(journey.href as Href)}
              >
                <Card style={[styles.card, current === journey.href && styles.current]}>
                  <View style={styles.icon}>
                    <Ionicons name={journey.icon} size={22} color={colors.roseDeep} />
                  </View>
                  <View style={styles.copy}>
                    <Text style={styles.title}>{journey.title}</Text>
                    <Text style={styles.text}>{journey.text}</Text>
                    {current === journey.href ? <Text style={styles.badge}>Votre parcours actuel</Text> : null}
                  </View>
                  <Ionicons name="chevron-forward" size={18} color={colors.muted} />
                </Card>
              </Pressable>
            ))}
          </View>
          <Pressable accessibilityRole="button" onPress={() => router.push("/(tabs)/profile" as Href)}>
            <Text style={styles.link}>Choisir mes étapes de vie pour les missions (profil)</Text>
          </Pressable>
        </ScrollView>
      </SafeAreaView>
    </Page>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  intro: { marginTop: 10, color: colors.inkSoft, fontSize: 14, lineHeight: 21 },
  list: { marginTop: 18, gap: 10 },
  card: { flexDirection: "row", alignItems: "center", gap: 12 },
  current: { borderColor: colors.teal, borderWidth: 2 },
  icon: {
    width: 46,
    height: 46,
    borderRadius: 15,
    backgroundColor: colors.roseSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  copy: { flex: 1 },
  title: { color: colors.ink, fontSize: 16, fontWeight: "900" },
  text: { marginTop: 3, color: colors.inkSoft, fontSize: 13, lineHeight: 19 },
  badge: {
    marginTop: 6,
    alignSelf: "flex-start",
    paddingHorizontal: 8,
    paddingVertical: 3,
    borderRadius: 8,
    backgroundColor: colors.tealMist,
    color: colors.teal,
    fontSize: 11,
    fontWeight: "900",
  },
  link: { marginTop: 20, color: colors.teal, fontSize: 14, fontWeight: "800", textDecorationLine: "underline" },
});
