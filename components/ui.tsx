import type { ComponentProps, ReactNode } from "react";
import { Ionicons } from "@expo/vector-icons";
import { ActivityIndicator, Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from "react-native";
import { colors, shadows } from "@/src/theme/colors";
import { usePreferences } from "@/src/state/preferences-context";
import { flipIfDirectional } from "@/src/i18n/core";
import { tComponents as t } from "@/src/i18n/texts/components";

export function Page({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { resolvedTheme } = usePreferences();
  return <View style={[styles.page, resolvedTheme === "dark" && styles.pageDark, style]}>{children}</View>;
}

export function DecorativeBackdrop() {
  return (
    <View pointerEvents="none" style={styles.backdrop}>
      <View style={styles.roseOrb} />
      <View style={styles.tealOrb} />
    </View>
  );
}

export function Eyebrow({ children }: { children: ReactNode }) {
  return <Text style={styles.eyebrow}>{children}</Text>;
}

export function SectionTitle({ title, action }: { title: string; action?: string }) {
  return (
    <View style={styles.sectionHeader}>
      <Text style={styles.sectionTitle}>{title}</Text>
      {action ? <Text style={styles.sectionAction}>{action}</Text> : null}
    </View>
  );
}

export function Card({ children, style }: { children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const { resolvedTheme } = usePreferences();
  return <View style={[styles.card, resolvedTheme === "dark" && styles.cardDark, style]}>{children}</View>;
}

export function IconBadge({
  name,
  tone = "teal",
}: {
  name: ComponentProps<typeof Ionicons>["name"];
  tone?: "teal" | "rose" | "gold";
}) {
  const toneColor = tone === "rose" ? colors.rose : tone === "gold" ? colors.gold : colors.teal;
  const backgroundColor = tone === "rose" ? colors.roseSoft : tone === "gold" ? "#F7F0DE" : colors.tealSoft;
  return (
    <View style={[styles.iconBadge, { backgroundColor }]}>
      <Ionicons name={name} size={20} color={toneColor} />
    </View>
  );
}

export function ActionButton({
  label,
  onPress,
  icon = "arrow-forward",
  secondary = false,
}: {
  label: string;
  onPress: () => void;
  icon?: ComponentProps<typeof Ionicons>["name"];
  secondary?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={onPress}
      style={({ pressed }) => [styles.button, secondary && styles.buttonSecondary, pressed && styles.pressed]}
    >
      <Text style={[styles.buttonText, secondary && styles.buttonTextSecondary]}>{label}</Text>
      <Ionicons name={icon} size={18} color={secondary ? colors.teal : colors.paper} style={flipIfDirectional(icon)} />
    </Pressable>
  );
}

/** Persistent notice: text still in medical review, or something she must know before relying on a screen. */
export function DemoNotice({
  title,
  children,
  icon = "construct-outline",
}: {
  title: string;
  children: ReactNode;
  icon?: ComponentProps<typeof Ionicons>["name"];
}) {
  return (
    <View accessibilityRole="alert" style={styles.demo}>
      <Ionicons name={icon} size={20} color="#7A4E00" />
      <View style={styles.demoCopy}>
        <Text style={styles.demoTitle}>{title}</Text>
        <Text style={styles.demoText}>{children}</Text>
      </View>
    </View>
  );
}

export function LoadingView() {
  return (
    <View style={styles.loading}>
      <ActivityIndicator color={colors.rose} />
      <Text style={styles.loadingText}>{t("loading")}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  demo: {
    padding: 13,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: "#E8C77A",
    backgroundColor: "#FFF6DE",
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  demoCopy: { flex: 1 },
  demoTitle: { color: "#5C3B00", fontSize: 14, fontWeight: "900" },
  demoText: { marginTop: 3, color: "#5C3B00", fontSize: 13, lineHeight: 19 },
  page: { flex: 1, backgroundColor: colors.cream },
  pageDark: { backgroundColor: "#102526" },
  // Clipped: a circle going past the left edge would let the page slide sideways in Arabic.
  backdrop: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, overflow: "hidden" },
  roseOrb: {
    position: "absolute",
    width: 260,
    height: 260,
    borderRadius: 130,
    backgroundColor: colors.roseSoft,
    top: -120,
    right: -100,
    opacity: 0.82,
  },
  tealOrb: {
    position: "absolute",
    width: 180,
    height: 180,
    borderRadius: 90,
    backgroundColor: colors.tealSoft,
    bottom: 70,
    left: -110,
    opacity: 0.7,
  },
  eyebrow: { color: colors.roseDeep, fontSize: 14, fontWeight: "900", letterSpacing: 1.4 },
  sectionHeader: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    marginBottom: 12,
  },
  sectionTitle: { color: colors.ink, fontSize: 18, fontWeight: "900", letterSpacing: -0.35 },
  sectionAction: { color: colors.teal, fontSize: 13, fontWeight: "800" },
  card: {
    backgroundColor: colors.paper,
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    padding: 16,
    ...shadows.card,
  },
  cardDark: { backgroundColor: "#173536", borderColor: "#29494A" },
  iconBadge: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
  },
  button: {
    minHeight: 48,
    paddingVertical: 10,
    borderRadius: 15,
    paddingHorizontal: 17,
    backgroundColor: colors.teal,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  buttonSecondary: { backgroundColor: colors.tealMist, borderWidth: 1, borderColor: colors.tealSoft },
  buttonText: { flexShrink: 1, textAlign: "center", color: colors.paper, fontSize: 14, fontWeight: "800" },
  buttonTextSecondary: { color: colors.teal },
  pressed: { opacity: 0.8, transform: [{ scale: 0.985 }] },
  loading: { flex: 1, backgroundColor: colors.cream, alignItems: "center", justifyContent: "center", gap: 12 },
  loadingText: { color: colors.inkSoft, fontSize: 13, fontWeight: "700" },
});
