import { Ionicons } from "@expo/vector-icons";
import { useMemo, useState } from "react";
import { Alert, Linking, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card, DecorativeBackdrop, Eyebrow, Page } from "@/components/ui";
import {
  careContextLabel,
  combinedSymptomAssessment,
  symptomAlertLevel,
  symptomCategoryLabel,
  symptomContext,
  symptomsForSettings,
  SYMPTOM_SOURCES,
  type SymptomCategory,
} from "@/src/data/symptoms";
import { associatedSymptomLabels } from "@/src/lib/symptom-entry";
import { useCycle } from "@/src/state/cycle-context";
import { usePatientData } from "@/src/state/patient-data-context";
import { usePreferences } from "@/src/state/preferences-context";
import { colors } from "@/src/theme/colors";
import { DATE_LOCALE, FLIP } from "@/src/i18n/core";
import { tSymptoms as t } from "@/src/i18n/texts/symptoms";

const DURATIONS = [t("durationToday"), t("duration2to3"), t("duration4to7"), t("durationWeek")];

export default function SymptomsScreen() {
  const { settings } = useCycle();
  const { data, addSymptom } = usePatientData();
  const { emergency } = usePreferences();
  const symptoms = useMemo(() => symptomsForSettings(settings), [settings]);
  const categories = useMemo(() => Array.from(new Set(symptoms.map((item) => item.category))), [symptoms]);
  const [category, setCategory] = useState<SymptomCategory | "Tous">("Tous");
  const [selectedId, setSelectedId] = useState(symptoms[0]?.id ?? "");
  const [associatedIds, setAssociatedIds] = useState<string[]>([]);
  // One intensity per sign, asked for each of them: nothing is assumed.
  const [severities, setSeverities] = useState<Record<string, number>>({});
  const [showMissing, setShowMissing] = useState(false);
  const [duration, setDuration] = useState(DURATIONS[0]!);
  const [notes, setNotes] = useState("");
  const selected = symptoms.find((item) => item.id === selectedId) ?? symptoms[0]!;
  const visibleSymptoms = category === "Tous" ? symptoms : symptoms.filter((item) => item.category === category);
  const selectedSymptoms = [
    selected,
    ...symptoms.filter((item) => associatedIds.includes(item.id) && item.id !== selected.id),
  ];
  const rated = selectedSymptoms.map((symptom) => ({ symptom, severity: severities[symptom.id] }));
  const missing = rated.some((item) => item.severity === undefined);
  const assessment = combinedSymptomAssessment(rated);
  const guidance = (assessment.lead ?? selected).guidance;
  const phase = symptomContext(settings);
  const previewLevel = assessment.level;
  const context = careContextLabel(settings);

  function chooseCategory(next: SymptomCategory | "Tous") {
    setCategory(next);
    const first = next === "Tous" ? symptoms[0] : symptoms.find((item) => item.category === next);
    if (first) setSelectedId(first.id);
  }

  function choosePrimary(id: string) {
    setSelectedId(id);
    setAssociatedIds((current) => current.filter((item) => item !== id));
  }

  function toggleAssociated(id: string) {
    setAssociatedIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
  }

  function alertUrgent() {
    const destination =
      phase === "pregnancy" || phase === "postpartum"
        ? t("destMaternity")
        : phase === "pma"
          ? t("destPma")
          : t("destMedical");
    const reason = assessment.reasons[0];
    Alert.alert(t("urgentTitle"), `${reason ? `${reason}\n\n` : ""}${t("urgentText", { destination })}`, [
      { text: t("close"), style: "cancel" },
      {
        text: t("call", { number: emergency.medical }),
        onPress: () => void Linking.openURL(`tel:${emergency.medical}`),
      },
    ]);
  }

  function save() {
    const { level, reasons } = assessment;
    const severity = severities[selected.id];
    if (missing || severity === undefined) {
      // Never delay an emergency for a form that is not complete.
      setShowMissing(true);
      if (level === "urgent") alertUrgent();
      return;
    }
    const associated = rated.slice(1);
    addSymptom({
      symptom: selected.label,
      associatedSymptoms: associated.map((item) => item.symptom.label),
      associatedSeverities: associated.map((item) => item.severity!),
      alertReasons: reasons,
      severity,
      duration,
      notes: notes.trim(),
      careContext: context,
      guidance,
      alertLevel: level,
    });
    setNotes("");
    setAssociatedIds([]);
    setSeverities({});
    setShowMissing(false);
    if (level === "urgent") alertUrgent();
    else if (level === "contact") Alert.alert(t("contactTitle"), t("contactText"));
  }

  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Eyebrow>{t("eyebrow")}</Eyebrow>
          <Text style={styles.title}>
            {t("titleStart")}
            <Text style={styles.accent}>{t("titleAccent")}</Text>
          </Text>
          <Text style={styles.subtitle}>{t("subtitle")}</Text>

          <View style={styles.contextBanner}>
            <View style={styles.contextIcon}>
              <Ionicons
                name={
                  phase === "pregnancy" || phase === "postpartum"
                    ? "heart-outline"
                    : settings.careMode === "pma"
                      ? "flask-outline"
                      : "calendar-outline"
                }
                size={20}
                color={colors.roseDeep}
              />
            </View>
            <View style={styles.contextCopy}>
              <Text style={styles.contextLabel}>{t("activeContext")}</Text>
              <Text style={styles.contextTitle}>{context}</Text>
              <Text style={styles.contextText}>
                {settings.careMode === "pregnancy"
                  ? settings.pregnancyLastPeriodStart
                    ? t("contextTrimester", { trimester: settings.pregnancyTrimester })
                    : t("contextUndated")
                  : phase === "postpartum"
                    ? t("contextPostpartum")
                    : phase === "pma"
                      ? t("contextPma")
                      : t("contextCycle")}
              </Text>
            </View>
          </View>

          <Card style={styles.formCard}>
            <Text style={styles.label}>{t("category")}</Text>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.categoryRow}>
              {(["Tous", ...categories] as const).map((item) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: Boolean(category === item) }}
                  key={item}
                  onPress={() => chooseCategory(item)}
                  style={[styles.categoryButton, category === item && styles.categoryActive]}
                >
                  <Text style={[styles.categoryText, category === item && styles.categoryTextActive]}>
                    {item === "Tous" ? t("all") : symptomCategoryLabel(item)}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <Text style={[styles.label, styles.symptomLabel]}>{t("whatFeel")}</Text>
            <View style={styles.chips}>
              {visibleSymptoms.map((symptom) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: Boolean(selected.id === symptom.id) }}
                  key={symptom.id}
                  onPress={() => choosePrimary(symptom.id)}
                  style={[styles.chip, selected.id === symptom.id && styles.chipActive]}
                >
                  <Text style={[styles.chipText, selected.id === symptom.id && styles.chipTextActive]}>
                    {symptom.label}
                  </Text>
                </Pressable>
              ))}
            </View>

            <Text style={[styles.label, styles.associatedLabel]}>{t("associated")}</Text>
            <View style={styles.chips}>
              {symptoms
                .filter((item) => item.id !== selected.id)
                .map((symptom) => {
                  const active = associatedIds.includes(symptom.id);
                  return (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ selected: Boolean(active) }}
                      key={symptom.id}
                      onPress={() => toggleAssociated(symptom.id)}
                      style={[styles.associatedChip, active && styles.associatedChipActive]}
                    >
                      <Ionicons
                        name={active ? "checkmark-circle" : "add-circle-outline"}
                        size={14}
                        color={active ? colors.paper : colors.teal}
                      />
                      <Text style={[styles.associatedText, active && styles.associatedTextActive]}>
                        {symptom.label}
                      </Text>
                    </Pressable>
                  );
                })}
            </View>

            <View
              style={[
                styles.guidance,
                previewLevel === "urgent" && styles.guidanceUrgent,
                previewLevel === "contact" && styles.guidanceContact,
              ]}
            >
              <Ionicons
                name={
                  previewLevel === "urgent"
                    ? "warning"
                    : previewLevel === "contact"
                      ? "alert-circle-outline"
                      : "information-circle-outline"
                }
                size={19}
                color={
                  previewLevel === "urgent" ? colors.danger : previewLevel === "contact" ? colors.gold : colors.teal
                }
              />
              <View style={styles.guidanceCopy}>
                <Text style={[styles.guidanceLevel, previewLevel === "urgent" && styles.guidanceLevelUrgent]}>
                  {previewLevel === "urgent"
                    ? t("levelUrgent")
                    : previewLevel === "contact"
                      ? t("levelContact")
                      : t("levelNone")}
                </Text>
                <Text style={styles.guidanceText}>{guidance}</Text>
                {assessment.reasons.map((reason) => (
                  <Text key={reason} style={styles.reasonText}>
                    • {reason}
                  </Text>
                ))}
              </View>
            </View>

            <Text style={[styles.label, styles.intensityLabel]}>{t("intensityEach")}</Text>
            {rated.map(({ symptom, severity }) => {
              const urgent = severity !== undefined && symptomAlertLevel(symptom, severity) === "urgent";
              return (
                <View key={symptom.id}>
                  <View style={styles.severityHeader}>
                    <Text style={styles.severityName}>{symptom.label}</Text>
                    <Text style={[styles.severityValue, severity === undefined && styles.severityMissing]}>
                      {severity === undefined ? t("intensityMissing") : `${severity}/10`}
                    </Text>
                  </View>
                  <View style={styles.scale}>
                    {Array.from({ length: 10 }, (_, index) => index + 1).map((value) => {
                      const filled = severity !== undefined && value <= severity;
                      return (
                        <Pressable
                          accessibilityRole="button"
                          accessibilityLabel={`${symptom.label} · ${t("intensityLabel", { value })}`}
                          accessibilityState={{ selected: value === severity }}
                          key={value}
                          onPress={() => setSeverities((current) => ({ ...current, [symptom.id]: value }))}
                          style={[
                            styles.scaleItem,
                            filled && styles.scaleItemActive,
                            urgent && filled && styles.scaleItemDanger,
                          ]}
                        >
                          <Text style={[styles.scaleText, filled && styles.scaleTextActive]}>{value}</Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              );
            })}
            {showMissing && missing ? (
              <Text accessibilityRole="alert" style={styles.missingText}>
                {t("intensityMissingText")}
              </Text>
            ) : null}

            <Text style={[styles.label, styles.durationLabel]}>{t("since")}</Text>
            <View style={styles.durationRow}>
              {DURATIONS.map((item) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: Boolean(duration === item) }}
                  key={item}
                  onPress={() => setDuration(item)}
                  style={[styles.durationButton, duration === item && styles.durationActive]}
                >
                  <Text style={[styles.durationText, duration === item && styles.durationTextActive]}>{item}</Text>
                </Pressable>
              ))}
            </View>

            <Text style={[styles.label, styles.notesLabel]}>{t("details")}</Text>
            <TextInput
              value={notes}
              onChangeText={setNotes}
              placeholder={t("detailsPlaceholder")}
              placeholderTextColor={colors.muted}
              multiline
              style={styles.notes}
            />
            <Pressable accessibilityRole="button" onPress={save} style={styles.saveButton}>
              <Text style={styles.saveText}>{t("add")}</Text>
              <Ionicons name="checkmark" size={19} color={colors.paper} />
            </Pressable>
          </Card>

          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("callLabel", { label: emergency.medicalLabel })}
            onPress={() => void Linking.openURL(`tel:${emergency.medical}`)}
            style={styles.safety}
          >
            <Ionicons name="call-outline" size={20} color={colors.danger} />
            <Text style={styles.safetyText}>
              {t("safety", { label: emergency.medicalLabel, country: emergency.countryLabel })}
            </Text>
          </Pressable>

          <Text style={styles.sectionLabel}>{t("recent")}</Text>
          <View style={styles.list}>
            {data.symptoms.length ? (
              data.symptoms.map((entry) => (
                <Card key={entry.id} style={styles.entryCard}>
                  <View
                    style={[
                      styles.entryIcon,
                      entry.alertLevel === "urgent" && styles.entryIconDanger,
                      entry.alertLevel === "contact" && styles.entryIconContact,
                    ]}
                  >
                    <Ionicons
                      name={entry.alertLevel === "none" ? "leaf-outline" : "alert-outline"}
                      size={20}
                      color={
                        entry.alertLevel === "urgent"
                          ? colors.danger
                          : entry.alertLevel === "contact"
                            ? colors.gold
                            : colors.teal
                      }
                    />
                  </View>
                  <View style={styles.entryCopy}>
                    <View style={styles.entryTop}>
                      <Text style={styles.entryTitle}>{entry.symptom}</Text>
                      {entry.alertLevel !== "none" ? (
                        <Text style={[styles.alertBadge, entry.alertLevel === "urgent" && styles.alertBadgeUrgent]}>
                          {entry.alertLevel === "urgent" ? t("badgeUrgent") : t("badgeContact")}
                        </Text>
                      ) : null}
                    </View>
                    <Text style={styles.entryMeta}>
                      {new Intl.DateTimeFormat(DATE_LOCALE, {
                        day: "numeric",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      }).format(new Date(entry.createdAt))}{" "}
                      · {t("entryIntensity", { value: entry.severity })}
                      {entry.duration ? ` · ${entry.duration}` : ""}
                    </Text>
                    {entry.associatedSymptoms?.length ? (
                      <Text style={styles.entryAssociated}>
                        {t("associatedWith", { list: associatedSymptomLabels(entry).join(", ") })}
                      </Text>
                    ) : null}
                    {entry.careContext ? <Text style={styles.entryContext}>{entry.careContext}</Text> : null}
                    {entry.notes ? <Text style={styles.entryNotes}>{entry.notes}</Text> : null}
                  </View>
                </Card>
              ))
            ) : (
              <Text style={styles.empty}>{t("empty")}</Text>
            )}
          </View>

          <Text style={styles.sectionLabel}>{t("sources")}</Text>
          <Card style={styles.sourcesCard}>
            <Text style={styles.sourcesIntro}>{t("sourcesIntro")}</Text>
            {SYMPTOM_SOURCES[phase].map((source, index) => (
              <View key={source.url}>
                {index ? <View style={styles.sourceDivider} /> : null}
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void Linking.openURL(source.url)}
                  style={styles.sourceRow}
                >
                  <Ionicons name="open-outline" size={16} color={colors.teal} />
                  <Text style={styles.sourceText}>{source.label}</Text>
                  <Ionicons name="chevron-forward" style={FLIP} size={15} color={colors.muted} />
                </Pressable>
              </View>
            ))}
          </Card>
        </ScrollView>
      </SafeAreaView>
    </Page>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  title: { marginTop: 8, color: colors.ink, fontSize: 29, lineHeight: 35, fontWeight: "900", letterSpacing: -0.8 },
  accent: { color: colors.roseDeep },
  subtitle: { marginTop: 9, color: colors.inkSoft, fontSize: 12, lineHeight: 18 },
  contextBanner: {
    marginTop: 17,
    padding: 13,
    borderRadius: 18,
    backgroundColor: colors.roseSoft,
    borderWidth: 1,
    borderColor: colors.blush,
    flexDirection: "row",
    alignItems: "center",
  },
  contextIcon: {
    width: 43,
    height: 43,
    borderRadius: 14,
    backgroundColor: colors.paper,
    alignItems: "center",
    justifyContent: "center",
  },
  contextCopy: { flex: 1, marginLeft: 10 },
  contextLabel: { color: colors.roseDeep, fontSize: 11, fontWeight: "900", letterSpacing: 0.8 },
  contextTitle: { marginTop: 2, color: colors.ink, fontSize: 13, fontWeight: "900" },
  contextText: { marginTop: 2, color: colors.inkSoft, fontSize: 12 },
  formCard: { marginTop: 13 },
  label: { color: colors.muted, fontSize: 12, fontWeight: "900", letterSpacing: 0.9 },
  categoryRow: { paddingTop: 9, paddingBottom: 2, gap: 7 },
  categoryButton: {
    paddingHorizontal: 11,
    paddingVertical: 8,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cream,
  },
  categoryActive: { backgroundColor: colors.teal, borderColor: colors.teal },
  categoryText: { color: colors.inkSoft, fontSize: 12, fontWeight: "800" },
  categoryTextActive: { color: colors.paper },
  symptomLabel: { marginTop: 17 },
  chips: { marginTop: 9, flexDirection: "row", flexWrap: "wrap", gap: 7 },
  chip: {
    maxWidth: "100%",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 999,
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.roseSoft, borderColor: colors.rose },
  chipText: { color: colors.inkSoft, fontSize: 12, fontWeight: "800" },
  chipTextActive: { color: colors.roseDeep },
  associatedLabel: { marginTop: 17 },
  associatedChip: {
    maxWidth: "100%",
    paddingHorizontal: 9,
    paddingVertical: 7,
    borderRadius: 999,
    backgroundColor: colors.tealMist,
    borderWidth: 1,
    borderColor: colors.tealSoft,
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  associatedChipActive: { backgroundColor: colors.teal, borderColor: colors.teal },
  associatedText: { flexShrink: 1, color: colors.teal, fontSize: 12, fontWeight: "800" },
  associatedTextActive: { color: colors.paper },
  guidance: {
    marginTop: 14,
    padding: 12,
    borderRadius: 14,
    backgroundColor: colors.tealMist,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 8,
  },
  guidanceContact: { backgroundColor: colors.warningSoft },
  guidanceUrgent: { backgroundColor: colors.dangerSoft },
  guidanceCopy: { flex: 1 },
  guidanceLevel: { color: colors.teal, fontSize: 11, fontWeight: "900", letterSpacing: 0.7 },
  guidanceLevelUrgent: { color: colors.danger },
  guidanceText: { marginTop: 4, color: colors.inkSoft, fontSize: 12, lineHeight: 17 },
  reasonText: { marginTop: 5, color: colors.ink, fontSize: 12, lineHeight: 17, fontWeight: "800" },
  intensityLabel: { marginTop: 20 },
  severityName: { flex: 1, marginEnd: 10, color: colors.ink, fontSize: 13, lineHeight: 18, fontWeight: "800" },
  severityMissing: { color: colors.muted },
  missingText: { marginTop: 10, color: colors.danger, fontSize: 13, lineHeight: 18, fontWeight: "700" },
  severityHeader: { marginTop: 12, flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  severityValue: { color: colors.roseDeep, fontSize: 13, fontWeight: "900" },
  scale: { marginTop: 9, flexDirection: "row", gap: 3 },
  scaleItem: {
    flex: 1,
    height: 32,
    borderRadius: 8,
    backgroundColor: colors.cream,
    alignItems: "center",
    justifyContent: "center",
  },
  scaleItemActive: { backgroundColor: colors.teal },
  scaleItemDanger: { backgroundColor: colors.danger },
  scaleText: { color: colors.muted, fontSize: 12, fontWeight: "800" },
  scaleTextActive: { color: colors.paper },
  durationLabel: { marginTop: 19 },
  durationRow: { marginTop: 8, flexDirection: "row", flexWrap: "wrap", gap: 6 },
  durationButton: {
    width: "48%",
    flexGrow: 1,
    minHeight: 35,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  durationActive: { borderColor: colors.teal, backgroundColor: colors.tealMist },
  durationText: { color: colors.muted, fontSize: 12, fontWeight: "800" },
  durationTextActive: { color: colors.teal },
  notesLabel: { marginTop: 19 },
  notes: {
    marginTop: 7,
    minHeight: 80,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cream,
    color: colors.ink,
    fontSize: 14,
    textAlignVertical: "top",
  },
  saveButton: {
    marginTop: 13,
    minHeight: 48,
    borderRadius: 14,
    backgroundColor: colors.teal,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  saveText: { color: colors.paper, fontSize: 12, fontWeight: "900" },
  safety: {
    marginTop: 14,
    padding: 13,
    borderRadius: 16,
    backgroundColor: colors.dangerSoft,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
  },
  safetyText: { flex: 1, color: colors.danger, fontSize: 12, lineHeight: 17, fontWeight: "700" },
  sectionLabel: {
    marginTop: 23,
    marginBottom: 9,
    color: colors.muted,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1,
  },
  list: { gap: 9 },
  entryCard: { flexDirection: "row", alignItems: "flex-start", shadowOpacity: 0.035 },
  entryIcon: {
    width: 41,
    height: 41,
    borderRadius: 13,
    backgroundColor: colors.tealMist,
    alignItems: "center",
    justifyContent: "center",
  },
  entryIconDanger: { backgroundColor: colors.dangerSoft },
  entryIconContact: { backgroundColor: colors.warningSoft },
  entryCopy: { flex: 1, marginLeft: 10 },
  entryTop: { flexDirection: "row", alignItems: "flex-start", gap: 6 },
  entryTitle: { flex: 1, color: colors.ink, fontSize: 12, fontWeight: "900" },
  alertBadge: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: "#FBF5E7",
    color: "#7D5F17",
    fontSize: 10,
    fontWeight: "900",
  },
  alertBadgeUrgent: { backgroundColor: colors.dangerSoft, color: colors.danger },
  entryMeta: { marginTop: 3, color: colors.muted, fontSize: 12 },
  entryAssociated: { marginTop: 4, color: colors.inkSoft, fontSize: 12, lineHeight: 17, fontWeight: "700" },
  entryContext: { marginTop: 4, color: colors.roseDeep, fontSize: 12, fontWeight: "800" },
  entryNotes: { marginTop: 6, color: colors.inkSoft, fontSize: 13, lineHeight: 19 },
  empty: { padding: 18, textAlign: "center", color: colors.muted, fontSize: 14 },
  sourcesCard: { shadowOpacity: 0.03 },
  sourcesIntro: { color: colors.inkSoft, fontSize: 12, lineHeight: 17 },
  sourceRow: { minHeight: 43, flexDirection: "row", alignItems: "center", gap: 8 },
  sourceText: { flex: 1, color: colors.teal, fontSize: 12, fontWeight: "800" },
  sourceDivider: { height: 1, backgroundColor: colors.border },
});
