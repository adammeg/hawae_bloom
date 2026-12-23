import { Ionicons } from "@expo/vector-icons";
import { useMemo, useRef, useState } from "react";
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
import { associatedSymptomLabels, entrySigns } from "@/src/lib/symptom-entry";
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
  // Nothing is chosen for her: neither a sign, nor its intensity, nor its duration.
  const [chosenIds, setChosenIds] = useState<string[]>([]);
  const [severities, setSeverities] = useState<Record<string, number>>({});
  const [showMissing, setShowMissing] = useState(false);
  const [duration, setDuration] = useState<string | null>(null);
  const [notes, setNotes] = useState("");
  const [saved, setSaved] = useState(false);
  // The advice is open by default as soon as a contact is advised; she can open or fold it.
  const [adviceOpen, setAdviceOpen] = useState<boolean | null>(null);
  const scroller = useRef<ScrollView>(null);
  const offsets = useRef({ card: 0, list: 0, rows: {} as Record<string, number> });

  const chosen = chosenIds.flatMap((id) => symptoms.find((item) => item.id === id) ?? []);
  // A chosen sign stays visible whatever the filter, so that none is forgotten.
  const visibleSymptoms = symptoms.filter(
    (item) => category === "Tous" || item.category === category || chosenIds.includes(item.id),
  );
  const rated = chosen.map((symptom) => ({ symptom, severity: severities[symptom.id] }));
  const assessment = combinedSymptomAssessment(rated);
  const phase = symptomContext(settings);
  const level = assessment.level;
  const showAdvice = adviceOpen ?? level !== "none";
  const context = careContextLabel(settings);

  function toggle(id: string) {
    setSaved(false);
    setChosenIds((current) => (current.includes(id) ? current.filter((item) => item !== id) : [...current, id]));
    setSeverities(({ [id]: _removed, ...others }) => others);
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
    const signs = entrySigns(rated, assessment.lead);
    if (!signs) {
      setShowMissing(true);
      const first = rated.find((item) => item.severity === undefined);
      const { card, list, rows } = offsets.current;
      if (first) scroller.current?.scrollTo({ y: Math.max(0, card + list + (rows[first.symptom.id] ?? 0) - 12) });
      // Never delay an emergency for a form that is not complete.
      if (level === "urgent") alertUrgent();
      return;
    }
    addSymptom({
      ...signs,
      alertReasons: assessment.reasons,
      duration: duration ?? undefined,
      notes: notes.trim(),
      careContext: context,
      guidance: assessment.lead?.guidance,
      alertLevel: level,
    });
    setNotes("");
    setDuration(null);
    setChosenIds([]);
    setSeverities({});
    setShowMissing(false);
    setAdviceOpen(null);
    setSaved(true);
    scroller.current?.scrollTo({ y: 0 });
    if (level === "urgent") alertUrgent();
    else if (level === "contact") Alert.alert(t("contactTitle"), t("contactText"));
  }

  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe} edges={["top"]}>
        <ScrollView
          ref={scroller}
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <Eyebrow>{t("eyebrow")}</Eyebrow>
          <Text style={styles.title}>
            {t("titleStart")}
            <Text style={styles.accent}>{t("titleAccent")}</Text>
          </Text>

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

          {saved ? (
            <View accessibilityRole="alert" accessibilityLiveRegion="polite" style={styles.saved}>
              <Ionicons name="checkmark-circle" size={20} color={colors.teal} />
              <Text style={styles.savedText}>{t("saved")}</Text>
            </View>
          ) : null}

          <View
            onLayout={(event) => {
              offsets.current.card = event.nativeEvent.layout.y;
            }}
          >
            <Text accessibilityRole="header" style={styles.question}>
              {t("whatFeel")}
            </Text>
            <Text style={styles.hint}>{t("pickAll")}</Text>
            <ScrollView
              horizontal
              accessibilityLabel={t("category")}
              showsHorizontalScrollIndicator={false}
              style={styles.categories}
              contentContainerStyle={styles.categoryRow}
            >
              {(["Tous", ...categories] as const).map((item) => (
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: category === item }}
                  key={item}
                  onPress={() => setCategory(item)}
                  style={[styles.categoryButton, category === item && styles.categoryActive]}
                >
                  <Text style={[styles.categoryText, category === item && styles.categoryTextActive]}>
                    {item === "Tous" ? t("all") : symptomCategoryLabel(item)}
                  </Text>
                </Pressable>
              ))}
            </ScrollView>

            <View
              onLayout={(event) => {
                offsets.current.list = event.nativeEvent.layout.y;
              }}
              style={styles.signs}
            >
              {visibleSymptoms.map((symptom) => {
                const active = chosenIds.includes(symptom.id);
                const severity = severities[symptom.id];
                const unrated = active && severity === undefined;
                const urgent = severity !== undefined && symptomAlertLevel(symptom, severity) === "urgent";
                return (
                  <View
                    key={symptom.id}
                    onLayout={(event) => {
                      offsets.current.rows[symptom.id] = event.nativeEvent.layout.y;
                    }}
                    style={[styles.sign, active && styles.signActive, showMissing && unrated && styles.signMissing]}
                  >
                    <Pressable
                      accessibilityRole="checkbox"
                      aria-checked={active}
                      onPress={() => toggle(symptom.id)}
                      style={styles.signRow}
                    >
                      <Ionicons
                        name={active ? "checkmark-circle" : "ellipse-outline"}
                        size={24}
                        color={active ? colors.teal : colors.muted}
                      />
                      <Text style={[styles.signText, active && styles.signTextActive]}>{symptom.label}</Text>
                      {severity !== undefined ? <Text style={styles.signSeverity}>{severity}/10</Text> : null}
                    </Pressable>
                    {active ? (
                      <View style={styles.rating}>
                        <Text style={[styles.ratingLabel, showMissing && unrated && styles.ratingMissing]}>
                          {t("intensity")}
                          {unrated ? ` · ${t("intensityMissing")}` : ""}
                        </Text>
                        <View style={styles.scale}>
                          {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((value) => {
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
                    ) : null}
                  </View>
                );
              })}
            </View>
          </View>

          {chosen.length ? (
            <Card style={styles.details}>
              <Text style={styles.label}>{t("since")}</Text>
              <View style={styles.durationRow}>
                {DURATIONS.map((item) => (
                  <Pressable
                    accessibilityRole="button"
                    accessibilityState={{ selected: duration === item }}
                    key={item}
                    onPress={() => setDuration((current) => (current === item ? null : item))}
                    style={[styles.durationButton, duration === item && styles.durationActive]}
                  >
                    <Text style={[styles.durationText, duration === item && styles.durationTextActive]}>{item}</Text>
                  </Pressable>
                ))}
              </View>
              <Text style={[styles.label, styles.notesLabel]}>{t("details")}</Text>
              <TextInput
                accessibilityLabel={t("details")}
                value={notes}
                onChangeText={setNotes}
                placeholder={t("detailsPlaceholder")}
                placeholderTextColor={colors.muted}
                multiline
                style={styles.notes}
              />
            </Card>
          ) : null}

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

        {chosen.length ? (
          <View style={[styles.bar, level === "urgent" && styles.barUrgent, level === "contact" && styles.barContact]}>
            <Pressable
              accessibilityRole="button"
              accessibilityState={{ expanded: showAdvice }}
              onPress={() => setAdviceOpen(!showAdvice)}
              style={styles.barHeader}
            >
              <Ionicons
                name={
                  level === "urgent"
                    ? "warning"
                    : level === "contact"
                      ? "alert-circle-outline"
                      : "information-circle-outline"
                }
                size={20}
                color={level === "urgent" ? colors.danger : colors.teal}
              />
              <Text
                accessibilityLiveRegion="polite"
                style={[styles.barLevel, level === "urgent" && styles.barLevelUrgent]}
              >
                {level === "urgent" ? t("levelUrgent") : level === "contact" ? t("levelContact") : t("levelNone")}
              </Text>
              <Ionicons name={showAdvice ? "chevron-down" : "chevron-up"} size={20} color={colors.muted} />
            </Pressable>
            {showAdvice ? (
              <ScrollView style={styles.advice}>
                <Text style={styles.adviceText}>{assessment.lead?.guidance}</Text>
                {assessment.reasons.map((reason) => (
                  <Text key={reason} style={styles.reasonText}>
                    • {reason}
                  </Text>
                ))}
              </ScrollView>
            ) : null}
            {showMissing && rated.some((item) => item.severity === undefined) ? (
              <Text accessibilityRole="alert" style={styles.missingText}>
                {t("intensityMissingText")}
              </Text>
            ) : null}
            <View style={styles.barActions}>
              {level === "urgent" ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void Linking.openURL(`tel:${emergency.medical}`)}
                  style={[styles.saveButton, styles.callButton]}
                >
                  <Ionicons name="call" size={18} color={colors.paper} />
                  <Text style={styles.saveText}>{t("call", { number: emergency.medical })}</Text>
                </Pressable>
              ) : null}
              <Pressable accessibilityRole="button" onPress={save} style={styles.saveButton}>
                <Text style={styles.saveText}>{t("add")}</Text>
              </Pressable>
            </View>
          </View>
        ) : null}
      </SafeAreaView>
    </Page>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  title: { marginTop: 8, color: colors.ink, fontSize: 24, lineHeight: 30, fontWeight: "900", letterSpacing: -0.8 },
  accent: { color: colors.roseDeep },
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
  contextCopy: { flex: 1, marginStart: 10 },
  contextTitle: { color: colors.ink, fontSize: 14, fontWeight: "900" },
  contextText: { marginTop: 2, color: colors.inkSoft, fontSize: 13, lineHeight: 18 },
  saved: {
    marginTop: 13,
    padding: 13,
    borderRadius: 16,
    backgroundColor: colors.tealSoft,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  savedText: { flex: 1, color: colors.ink, fontSize: 14, fontWeight: "800" },
  question: { marginTop: 22, color: colors.ink, fontSize: 15, fontWeight: "900", letterSpacing: 0.4 },
  hint: { marginTop: 4, color: colors.inkSoft, fontSize: 14, lineHeight: 20 },
  // Runs to the edges of the screen, so that a cut label shows there is more.
  categories: { marginTop: 10, marginHorizontal: -20 },
  label: { color: colors.muted, fontSize: 12, fontWeight: "900", letterSpacing: 0.9 },
  categoryRow: { paddingHorizontal: 20, gap: 8 },
  categoryButton: {
    minHeight: 44,
    paddingHorizontal: 15,
    justifyContent: "center",
    borderRadius: 22,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.paper,
  },
  categoryActive: { backgroundColor: colors.teal, borderColor: colors.teal },
  categoryText: { color: colors.inkSoft, fontSize: 13, fontWeight: "800" },
  categoryTextActive: { color: colors.paper },
  signs: { marginTop: 12, gap: 8 },
  sign: { borderRadius: 16, borderWidth: 1, borderColor: colors.border, backgroundColor: colors.paper },
  signActive: { borderColor: colors.teal, backgroundColor: colors.tealMist },
  signMissing: { borderColor: colors.danger },
  signRow: {
    minHeight: 50,
    paddingHorizontal: 13,
    paddingVertical: 9,
    flexDirection: "row",
    alignItems: "center",
    gap: 11,
  },
  signText: { flex: 1, color: colors.ink, fontSize: 15, lineHeight: 20, fontWeight: "600" },
  signTextActive: { fontWeight: "900" },
  signSeverity: { color: colors.teal, fontSize: 14, fontWeight: "900" },
  rating: { paddingHorizontal: 13, paddingBottom: 13 },
  ratingLabel: { color: colors.inkSoft, fontSize: 13, fontWeight: "700" },
  ratingMissing: { color: colors.danger },
  // Two rows of five: each number stays easy to touch.
  scale: { marginTop: 8, flexDirection: "row", flexWrap: "wrap", gap: 6 },
  scaleItem: {
    flexBasis: "17%",
    flexGrow: 1,
    height: 44,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.paper,
    alignItems: "center",
    justifyContent: "center",
  },
  scaleItemActive: { backgroundColor: colors.teal },
  scaleItemDanger: { backgroundColor: colors.danger },
  scaleText: { color: colors.inkSoft, fontSize: 15, fontWeight: "800" },
  scaleTextActive: { color: colors.paper },
  details: { marginTop: 14 },
  durationRow: { marginTop: 8, flexDirection: "row", flexWrap: "wrap", gap: 6 },
  durationButton: {
    width: "48%",
    flexGrow: 1,
    minHeight: 44,
    borderRadius: 11,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  durationActive: { borderColor: colors.teal, backgroundColor: colors.tealMist },
  durationText: { color: colors.inkSoft, fontSize: 13, fontWeight: "800" },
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
  bar: {
    paddingHorizontal: 20,
    paddingTop: 4,
    paddingBottom: 10,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    backgroundColor: colors.paper,
  },
  barContact: { backgroundColor: colors.warningSoft },
  barUrgent: { backgroundColor: colors.dangerSoft, borderTopColor: colors.dangerBorder },
  barHeader: { minHeight: 44, flexDirection: "row", alignItems: "center", gap: 8 },
  barLevel: { flex: 1, color: colors.ink, fontSize: 14, fontWeight: "900", letterSpacing: 0.4 },
  barLevelUrgent: { color: colors.danger },
  advice: { maxHeight: 170, flexGrow: 0, marginBottom: 8 },
  adviceText: { color: colors.ink, fontSize: 14, lineHeight: 20 },
  reasonText: { marginTop: 5, color: colors.ink, fontSize: 13, lineHeight: 18, fontWeight: "800" },
  missingText: { marginBottom: 8, color: colors.danger, fontSize: 13, lineHeight: 18, fontWeight: "700" },
  barActions: { flexDirection: "row", gap: 9 },
  saveButton: {
    flex: 1,
    minHeight: 48,
    paddingHorizontal: 8,
    borderRadius: 14,
    backgroundColor: colors.teal,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 8,
  },
  callButton: { backgroundColor: colors.danger },
  saveText: { flexShrink: 1, color: colors.paper, fontSize: 14, fontWeight: "900", textAlign: "center" },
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
  entryCopy: { flex: 1, marginStart: 10 },
  entryTop: { flexDirection: "row", alignItems: "flex-start", gap: 6 },
  entryTitle: { flex: 1, color: colors.ink, fontSize: 14, fontWeight: "900" },
  alertBadge: {
    paddingHorizontal: 6,
    paddingVertical: 3,
    borderRadius: 6,
    backgroundColor: "#FBF5E7",
    color: "#7D5F17",
    fontSize: 11,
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
