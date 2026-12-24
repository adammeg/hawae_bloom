import { Ionicons } from "@expo/vector-icons";
import { router, type Href } from "expo-router";
import { Linking, Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { Card } from "@/components/ui";
import type { JournalAlert } from "@/src/lib/journals";
import { usePreferences } from "@/src/state/preferences-context";
import { colors } from "@/src/theme/colors";
import { tJourneys as t } from "@/src/i18n/texts/journeys";
import { FLIP } from "@/src/i18n/core";

/** Small building blocks shared by the pregnancy, postpartum and menopause journeys. */
export function Label({ children }: { children: string }) {
  return <Text style={styles.label}>{children}</Text>;
}

export function Scale({
  label,
  value,
  onChange,
  low,
  high,
  hideLabel,
}: {
  label: string;
  value: number | undefined;
  onChange: (value: number) => void;
  low: string;
  high: string;
  /** The label is already shown above: kept for screen readers only. */
  hideLabel?: boolean;
}) {
  return (
    <View style={styles.block}>
      {hideLabel ? null : <Label>{label}</Label>}
      <View style={styles.scale}>
        {[1, 2, 3, 4, 5].map((step) => (
          <Pressable
            key={step}
            accessibilityRole="radio"
            accessibilityLabel={t("scaleLabel", { label, step })}
            accessibilityState={{ selected: value === step }}
            onPress={() => onChange(step)}
            style={[styles.step, value === step && styles.stepActive]}
          >
            <Text style={[styles.stepText, value === step && styles.stepTextActive]}>{step}</Text>
          </Pressable>
        ))}
      </View>
      <View style={styles.scaleLegend}>
        <Text style={styles.legend}>{low}</Text>
        <Text style={styles.legend}>{high}</Text>
      </View>
    </View>
  );
}

export function Options<T extends string>({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: T | undefined;
  options: { value: T; label: string }[];
  onChange: (value: T | undefined) => void;
}) {
  return (
    <View style={styles.block}>
      <Label>{label}</Label>
      <View style={styles.chips}>
        {options.map((option) => {
          const selected = value === option.value;
          return (
            <Pressable
              key={option.value}
              accessibilityRole="radio"
              accessibilityState={{ selected }}
              onPress={() => onChange(selected ? undefined : option.value)}
              style={[styles.chip, selected && styles.chipActive]}
            >
              <Text style={[styles.chipText, selected && styles.chipTextActive]}>{option.label}</Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

export function Check({
  label,
  value,
  onChange,
}: {
  label: string;
  value: boolean;
  onChange: (value: boolean) => void;
}) {
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: value }}
      onPress={() => onChange(!value)}
      style={styles.check}
    >
      <View style={[styles.box, value && styles.boxChecked]}>
        {value ? <Ionicons name="checkmark" size={15} color={colors.paper} /> : null}
      </View>
      <Text style={styles.checkText}>{label}</Text>
    </Pressable>
  );
}

export function Notes({
  label,
  value,
  onChange,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
}) {
  return (
    <View style={styles.block}>
      <Label>{label}</Label>
      <TextInput
        accessibilityLabel={label}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={colors.muted}
        multiline
        maxLength={1000}
        style={styles.notes}
      />
    </View>
  );
}

export function Alerts({ alerts }: { alerts: JournalAlert[] }) {
  const { emergency } = usePreferences();
  if (!alerts.length) return null;
  const urgent = alerts.some((alert) => alert.level === "urgent");
  return (
    <View accessibilityRole="alert" style={[styles.alerts, urgent && styles.alertsUrgent]}>
      {alerts.map((alert) => (
        <Text key={alert.message} style={[styles.alertText, urgent && styles.alertTextUrgent]}>
          • {alert.message}
        </Text>
      ))}
      <Pressable
        accessibilityRole="button"
        onPress={() => void Linking.openURL(`tel:${emergency.medical}`)}
        style={styles.call}
      >
        <Ionicons name="call" size={16} color={colors.callRed} />
        <Text style={styles.callText}>{t("call", { label: emergency.medicalLabel })}</Text>
      </Pressable>
    </View>
  );
}

export function AcademyLink({ slug, title }: { slug: string; title: string }) {
  return (
    <Pressable accessibilityRole="link" onPress={() => router.push(`/academy/${slug}` as Href)}>
      <Card style={styles.link}>
        <Ionicons name="school-outline" size={20} color={colors.teal} />
        <Text style={styles.linkText}>{title}</Text>
        <Ionicons name="chevron-forward" style={FLIP} size={18} color={colors.muted} />
      </Card>
    </Pressable>
  );
}

export function PrimaryButton({
  label,
  onPress,
  disabled,
}: {
  label: string;
  onPress: () => void;
  disabled?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={onPress}
      style={[styles.primary, disabled && styles.disabled]}
    >
      <Text style={styles.primaryText}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  block: { marginTop: 14 },
  label: { marginTop: 10, marginBottom: 8, color: colors.muted, fontSize: 13, fontWeight: "900", letterSpacing: 0.6 },
  scale: { flexDirection: "row", gap: 6 },
  step: {
    flex: 1,
    minHeight: 44,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cream,
    alignItems: "center",
    justifyContent: "center",
  },
  stepActive: { backgroundColor: colors.teal, borderColor: colors.teal },
  stepText: { color: colors.ink, fontSize: 15, fontWeight: "900" },
  stepTextActive: { color: colors.paper },
  scaleLegend: { marginTop: 4, flexDirection: "row", justifyContent: "space-between" },
  legend: { color: colors.muted, fontSize: 13 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 7 },
  chip: {
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cream,
    justifyContent: "center",
  },
  chipActive: { backgroundColor: colors.teal, borderColor: colors.teal },
  chipText: { color: colors.inkSoft, fontSize: 13, fontWeight: "800" },
  chipTextActive: { color: colors.paper },
  check: { marginTop: 6, minHeight: 44, flexDirection: "row", alignItems: "center", gap: 10 },
  box: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: colors.teal,
    alignItems: "center",
    justifyContent: "center",
  },
  boxChecked: { backgroundColor: colors.teal },
  checkText: { flex: 1, color: colors.ink, fontSize: 14 },
  notes: {
    minHeight: 80,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cream,
    padding: 12,
    color: colors.ink,
    fontSize: 14,
    textAlignVertical: "top",
  },
  alerts: {
    marginTop: 14,
    padding: 14,
    borderRadius: 16,
    backgroundColor: "#FFF6DE",
    borderWidth: 1,
    borderColor: "#E8C77A",
  },
  alertsUrgent: { backgroundColor: "#9E2F48", borderColor: "#9E2F48" },
  alertText: { color: "#5C3B00", fontSize: 14, lineHeight: 20 },
  alertTextUrgent: { color: "#FFFFFF" },
  call: {
    marginTop: 10,
    alignSelf: "flex-start",
    minHeight: 44,
    paddingHorizontal: 12,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  callText: { color: colors.callRed, fontSize: 14, fontWeight: "900" },
  link: { marginBottom: 8, flexDirection: "row", alignItems: "center", gap: 10 },
  linkText: { flex: 1, color: colors.ink, fontSize: 14, fontWeight: "800" },
  primary: {
    marginTop: 16,
    minHeight: 50,
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 15,
    backgroundColor: colors.teal,
    alignItems: "center",
    justifyContent: "center",
  },
  primaryText: { textAlign: "center", color: colors.paper, fontSize: 15, fontWeight: "900" },
  disabled: { opacity: 0.5 },
});
