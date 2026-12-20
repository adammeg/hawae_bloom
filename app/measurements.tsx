import { Ionicons } from "@expo/vector-icons";
import { Redirect, router } from "expo-router";
import { useState } from "react";
import { Alert, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Card, DecorativeBackdrop, Eyebrow, LoadingView, Page } from "@/components/ui";
import { HORMONE_UNITS, storedUnitLabel, toStoredHormoneValue, type HormoneKey } from "@/src/lib/lab-units";
import {
  assessMeasurement,
  formatGlucose,
  GLUCOSE_UNITS,
  glucoseToMgDl,
  type GlucoseUnit,
  type MeasurementAlert,
} from "@/src/lib/measurement-alerts";
import { exportFollowUpPdf } from "@/src/lib/pdf-export";
import { useAuth } from "@/src/state/auth-context";
import { useCycle } from "@/src/state/cycle-context";
import { usePatientData } from "@/src/state/patient-data-context";
import { usePreferences } from "@/src/state/preferences-context";
import { colors } from "@/src/theme/colors";
import type { Measurement } from "@/src/types/patient";
import { DATE_LOCALE, FLIP } from "@/src/i18n/core";
import { tMeasurements as t } from "@/src/i18n/texts/measurements";

type NumericField = keyof Pick<
  Measurement,
  | "weightKg"
  | "systolic"
  | "diastolic"
  | "glucoseMgDl"
  | "lhMiUml"
  | "fshMiUml"
  | "progesteroneNgMl"
  | "estradiolPgMl"
  | "prolactinNgMl"
>;
type GlucoseTiming = NonNullable<Measurement["glucoseTiming"]>;

const GLUCOSE_TIMINGS: { value: GlucoseTiming; label: string }[] = [
  { value: "fasting", label: t("fasting") },
  { value: "1h", label: t("after1h") },
  { value: "2h", label: t("after2h") },
  { value: "other", label: t("other") },
];

const HORMONES: { key: NumericField; label: string; unit: string; color: string }[] = [
  { key: "lhMiUml", label: "LH", unit: "mUI/mL", color: colors.teal },
  { key: "fshMiUml", label: "FSH", unit: "mUI/mL", color: colors.roseDeep },
  { key: "progesteroneNgMl", label: t("progesterone"), unit: "ng/mL", color: colors.gold },
  { key: "estradiolPgMl", label: t("estradiol"), unit: "pg/mL", color: colors.rose },
  { key: "prolactinNgMl", label: t("prolactin"), unit: "ng/mL", color: colors.plum },
];

function parseNumber(value: string): number | undefined {
  if (!value.trim()) return undefined;
  return Number(value.replace(",", "."));
}

function formatNumber(value: number): string {
  return Number.isInteger(value) ? String(value) : value.toLocaleString(DATE_LOCALE, { maximumFractionDigits: 2 });
}

export default function MeasurementsScreen() {
  const auth = useAuth();
  const { settings } = useCycle();
  const { data, addMeasurement } = usePatientData();
  const [values, setValues] = useState<Record<NumericField, string>>({
    weightKg: "",
    systolic: "",
    diastolic: "",
    glucoseMgDl: "",
    lhMiUml: "",
    fshMiUml: "",
    progesteroneNgMl: "",
    estradiolPgMl: "",
    prolactinNgMl: "",
  });
  const [glucoseTiming, setGlucoseTiming] = useState<GlucoseTiming>("fasting");
  const [glucoseUnit, setGlucoseUnit] = useState<GlucoseUnit>("g/L");
  const [hormoneUnits, setHormoneUnits] = useState<Record<HormoneKey, string>>(
    () =>
      Object.fromEntries(
        (Object.keys(HORMONE_UNITS) as HormoneKey[]).map((key) => [key, storedUnitLabel(key)]),
      ) as Record<HormoneKey, string>,
  );
  const cycleHormoneUnit = (key: HormoneKey) =>
    setHormoneUnits((current) => {
      const units = HORMONE_UNITS[key];
      const index = units.findIndex((unit) => unit.label === current[key]);
      return { ...current, [key]: units[(index + 1) % units.length]!.label };
    });
  const [alerts, setAlerts] = useState<MeasurementAlert[]>([]);
  const { emergency } = usePreferences();
  const isPregnancy = settings.careMode === "pregnancy";
  const showHormones = settings.careMode === "cycle" || settings.careMode === "pma";

  if (!auth.hydrated) return <LoadingView />;
  if (!auth.user) return <Redirect href="/auth" />;

  const setField = (field: NumericField) => (value: string) => setValues((current) => ({ ...current, [field]: value }));

  function save() {
    const parsed = Object.fromEntries(
      Object.entries(values).map(([key, value]) => [key, parseNumber(value)]),
    ) as Record<NumericField, number | undefined>;
    // Glucose is typed in the unit chosen by the patient and stored in mg/dL.
    if (parsed.glucoseMgDl !== undefined) parsed.glucoseMgDl = glucoseToMgDl(parsed.glucoseMgDl, glucoseUnit);
    // Hormones are typed in the lab's unit and stored in the reference unit.
    for (const { key } of HORMONES) {
      const value = parsed[key];
      if (value !== undefined && Number.isFinite(value))
        parsed[key] = toStoredHormoneValue(key as HormoneKey, value, hormoneUnits[key as HormoneKey]);
    }
    const hasPressure = parsed.systolic !== undefined || parsed.diastolic !== undefined;
    const pressureInvalid =
      hasPressure &&
      (parsed.systolic === undefined ||
        parsed.diastolic === undefined ||
        !Number.isFinite(parsed.systolic) ||
        !Number.isFinite(parsed.diastolic) ||
        parsed.systolic < 60 ||
        parsed.systolic > 260 ||
        parsed.diastolic < 30 ||
        parsed.diastolic > 160 ||
        parsed.systolic <= parsed.diastolic);
    const visibleSpecificValues = isPregnancy
      ? [parsed.glucoseMgDl]
      : showHormones
        ? HORMONES.map((hormone) => parsed[hormone.key])
        : [];
    const hasAnyValue = [parsed.weightKg, parsed.systolic, parsed.diastolic, ...visibleSpecificValues].some(
      (value) => value !== undefined,
    );
    const invalidGeneral =
      parsed.weightKg !== undefined &&
      (!Number.isFinite(parsed.weightKg) || parsed.weightKg < 30 || parsed.weightKg > 250);
    const invalidGlucose =
      parsed.glucoseMgDl !== undefined &&
      (!Number.isFinite(parsed.glucoseMgDl) || parsed.glucoseMgDl < 20 || parsed.glucoseMgDl > 600);
    const invalidHormone = HORMONES.some(
      ({ key }) =>
        parsed[key] !== undefined && (!Number.isFinite(parsed[key]) || parsed[key]! < 0 || parsed[key]! > 100000),
    );

    if (!hasAnyValue || pressureInvalid || invalidGeneral || invalidGlucose || invalidHormone) {
      Alert.alert(t("invalidTitle"), t("invalidText"));
      return;
    }

    const entry = {
      weightKg: parsed.weightKg,
      systolic: parsed.systolic,
      diastolic: parsed.diastolic,
      glucoseMgDl: isPregnancy ? parsed.glucoseMgDl : undefined,
      glucoseTiming: isPregnancy && parsed.glucoseMgDl !== undefined ? glucoseTiming : undefined,
      lhMiUml: showHormones ? parsed.lhMiUml : undefined,
      fshMiUml: showHormones ? parsed.fshMiUml : undefined,
      progesteroneNgMl: showHormones ? parsed.progesteroneNgMl : undefined,
      estradiolPgMl: showHormones ? parsed.estradiolPgMl : undefined,
      prolactinNgMl: showHormones ? parsed.prolactinNgMl : undefined,
    };
    addMeasurement(entry);
    const nextAlerts = assessMeasurement(entry, { careMode: settings.careMode, deliveredAt: settings.deliveredAt });
    setAlerts(nextAlerts);
    const mostSevere = nextAlerts.find((alert) => alert.level === "urgent") ?? nextAlerts[0];
    if (mostSevere && Platform.OS !== "web") {
      Alert.alert(
        mostSevere.title,
        mostSevere.message,
        mostSevere.level === "urgent"
          ? [
              { text: t("close"), style: "cancel" },
              {
                text: t("call", { number: emergency.medical }),
                onPress: () => void Linking.openURL(`tel:${emergency.medical}`),
              },
            ]
          : [{ text: t("understood") }],
      );
    }
    setValues(
      (current) => Object.fromEntries(Object.keys(current).map((key) => [key, ""])) as Record<NumericField, string>,
    );
  }

  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <View style={styles.topbar}>
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t("back")}
              onPress={() => router.back()}
              style={styles.back}
            >
              <Ionicons name="arrow-back" style={FLIP} size={20} color={colors.teal} />
            </Pressable>
            <Pressable
              accessibilityRole="button"
              onPress={() => void exportFollowUpPdf(settings, data)}
              style={styles.export}
            >
              <Ionicons name="download-outline" size={17} color={colors.teal} />
              <Text style={styles.exportText}>PDF</Text>
            </Pressable>
          </View>
          <Eyebrow>{t("eyebrow")}</Eyebrow>
          <Text style={styles.title}>
            {t("titleStart")}
            <Text style={styles.accent}>{t("titleAccent")}</Text>
          </Text>

          <Card style={styles.form}>
            <Text style={styles.formTitle}>{t("addTitle")}</Text>
            <Text style={styles.groupTitle}>{t("general")}</Text>
            <View style={styles.inputs}>
              <MeasureInput label={t("weight")} unit="kg" value={values.weightKg} onChange={setField("weightKg")} />
              <MeasureInput label={t("systolic")} unit="mmHg" value={values.systolic} onChange={setField("systolic")} />
              <MeasureInput
                label={t("diastolic")}
                unit="mmHg"
                value={values.diastolic}
                onChange={setField("diastolic")}
              />
            </View>

            {isPregnancy ? (
              <>
                <Text style={styles.groupTitle}>{t("glucosePregnancy")}</Text>
                <MeasureInput
                  label={t("capillaryGlucose")}
                  unit={glucoseUnit}
                  value={values.glucoseMgDl}
                  onChange={setField("glucoseMgDl")}
                />
                <Text style={styles.contextLabel}>{t("unitHint")}</Text>
                <View style={styles.chips}>
                  {GLUCOSE_UNITS.map((unit) => (
                    <Pressable
                      key={unit}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: glucoseUnit === unit }}
                      onPress={() => setGlucoseUnit(unit)}
                      style={[styles.chip, glucoseUnit === unit && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, glucoseUnit === unit && styles.chipTextActive]}>{unit}</Text>
                    </Pressable>
                  ))}
                </View>
                <Text style={styles.contextLabel}>{t("sampleContext")}</Text>
                <View style={styles.chips}>
                  {GLUCOSE_TIMINGS.map((timing) => (
                    <Pressable
                      accessibilityRole="button"
                      accessibilityState={{ selected: Boolean(glucoseTiming === timing.value) }}
                      key={timing.value}
                      onPress={() => setGlucoseTiming(timing.value)}
                      style={[styles.chip, glucoseTiming === timing.value && styles.chipActive]}
                    >
                      <Text style={[styles.chipText, glucoseTiming === timing.value && styles.chipTextActive]}>
                        {timing.label}
                      </Text>
                    </Pressable>
                  ))}
                </View>
              </>
            ) : null}

            {showHormones ? (
              <>
                <Text style={styles.groupTitle}>
                  {t("hormones", { context: settings.careMode === "pma" ? t("contextPma") : t("contextGyn") })}
                </Text>
                <View style={styles.hormoneInputs}>
                  {HORMONES.map((hormone) => (
                    <MeasureInput
                      key={hormone.key}
                      label={hormone.label}
                      unit={hormoneUnits[hormone.key as HormoneKey]}
                      value={values[hormone.key]}
                      onChange={setField(hormone.key)}
                      onUnitPress={() => cycleHormoneUnit(hormone.key as HormoneKey)}
                    />
                  ))}
                </View>
                <Text style={styles.formHint}>{t("unitTapHint")}</Text>
              </>
            ) : null}

            <Pressable accessibilityRole="button" onPress={save} style={styles.save}>
              <Text style={styles.saveText}>{t("save")}</Text>
            </Pressable>
          </Card>

          {alerts.map((alert) => (
            <View
              key={alert.title}
              accessibilityRole="alert"
              style={[styles.alertCard, alert.level === "urgent" && styles.alertCardUrgent]}
            >
              <Ionicons
                name={alert.level === "urgent" ? "warning" : "alert-circle-outline"}
                size={22}
                color={alert.level === "urgent" ? colors.paper : "#7A4E00"}
              />
              <View style={styles.alertCopy}>
                <Text style={[styles.alertTitle, alert.level === "urgent" && styles.alertTextUrgent]}>
                  {alert.title}
                </Text>
                <Text style={[styles.alertText, alert.level === "urgent" && styles.alertTextUrgent]}>
                  {alert.message}
                </Text>
                {alert.level === "urgent" ? (
                  <Pressable
                    accessibilityRole="button"
                    onPress={() => void Linking.openURL(`tel:${emergency.medical}`)}
                    style={styles.alertCall}
                  >
                    <Ionicons name="call" size={16} color={colors.danger} />
                    <Text style={styles.alertCallText}>{t("callLabel", { label: emergency.medicalLabel })}</Text>
                  </Pressable>
                ) : null}
              </View>
            </View>
          ))}

          <Text style={styles.sectionLabel}>{t("weightTrend")}</Text>
          <Card>
            <MetricChart values={metricValues(data.measurements, "weightKg")} color={colors.roseDeep} suffix=" kg" />
          </Card>
          <Text style={styles.sectionLabel}>{t("bloodPressure")}</Text>
          <Card>
            <BloodPressureChart
              values={data.measurements
                .filter((item) => item.systolic !== undefined && item.diastolic !== undefined)
                .map((item) => ({ systolic: item.systolic!, diastolic: item.diastolic!, measuredAt: item.measuredAt }))}
            />
            <Text style={styles.chartHint}>{t("bpHint")}</Text>
          </Card>

          {isPregnancy ? (
            <>
              <Text style={styles.sectionLabel}>{t("glucosePregnancy")}</Text>
              <Card>
                <GlucoseChart measurements={data.measurements} />
              </Card>
            </>
          ) : null}

          {showHormones ? (
            <>
              <Text style={styles.sectionLabel}>
                {t("hormoneCurves", { context: settings.careMode === "pma" ? t("contextPma") : t("contextGyn") })}
              </Text>
              {HORMONES.map((hormone) => (
                <Card key={hormone.key} style={styles.metricCard}>
                  <Text style={styles.metricTitle}>
                    {hormone.label} <Text style={styles.metricUnit}>({hormone.unit})</Text>
                  </Text>
                  <MetricChart
                    values={metricValues(data.measurements, hormone.key)}
                    color={hormone.color}
                    suffix={` ${hormone.unit}`}
                  />
                </Card>
              ))}
            </>
          ) : null}

          <Text style={styles.sectionLabel}>{t("history")}</Text>
          {[...data.measurements].reverse().map((item) => (
            <MeasurementRow key={item.id} item={item} />
          ))}
        </ScrollView>
      </SafeAreaView>
    </Page>
  );
}

function metricValues(measurements: Measurement[], key: NumericField): { value: number; measuredAt: string }[] {
  return measurements.flatMap((item) =>
    typeof item[key] === "number" ? [{ value: item[key] as number, measuredAt: item.measuredAt }] : [],
  );
}

function glucoseTimingLabel(value?: Measurement["glucoseTiming"]): string {
  return GLUCOSE_TIMINGS.find((item) => item.value === value)?.label ?? t("noContext");
}

function MeasureInput({
  label,
  unit,
  value,
  onChange,
  onUnitPress,
}: {
  label: string;
  unit: string;
  value: string;
  onChange: (value: string) => void;
  onUnitPress?: () => void;
}) {
  return (
    <View style={[styles.inputBlock, onUnitPress ? styles.inputBlockWide : null]}>
      <Text style={styles.inputLabel}>{label}</Text>
      <View style={styles.inputWrap}>
        <TextInput
          accessibilityLabel={t("inputLabel", { label, unit })}
          value={value}
          onChangeText={onChange}
          keyboardType="decimal-pad"
          placeholder="—"
          placeholderTextColor={colors.muted}
          style={styles.input}
        />
        {onUnitPress ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t("unitLabel", { unit })}
            onPress={onUnitPress}
            hitSlop={8}
            style={styles.unitButton}
          >
            <Text style={styles.unitButtonText}>{unit}</Text>
            <Ionicons name="swap-vertical" size={12} color={colors.teal} />
          </Pressable>
        ) : (
          <Text style={styles.unit}>{unit}</Text>
        )}
      </View>
    </View>
  );
}

function MetricChart({
  values,
  color,
  suffix,
}: {
  values: { value: number; measuredAt: string }[];
  color: string;
  suffix: string;
}) {
  const visible = values.slice(-7);
  const min = visible.length ? Math.min(...visible.map((item) => item.value)) : 0;
  const max = visible.length ? Math.max(...visible.map((item) => item.value)) : 1;
  return (
    <View>
      {visible.length ? (
        <>
          <View style={styles.chart}>
            {visible.map((item, index) => {
              const height = 28 + ((item.value - min) / Math.max(0.01, max - min)) * 70;
              return (
                <View key={`${item.measuredAt}-${index}`} style={styles.barColumn}>
                  <Text style={styles.barValue}>{formatNumber(item.value)}</Text>
                  <View style={[styles.bar, { height, backgroundColor: color }]} />
                  <Text style={styles.barDate}>
                    {new Intl.DateTimeFormat(DATE_LOCALE, { day: "2-digit", month: "2-digit" }).format(
                      new Date(item.measuredAt),
                    )}
                  </Text>
                </View>
              );
            })}
          </View>
          <Text style={styles.latest}>
            {t("latest", { value: `${formatNumber(visible[visible.length - 1]!.value)}${suffix}` })}
          </Text>
        </>
      ) : (
        <Text style={styles.empty}>{t("noMeasurement")}</Text>
      )}
    </View>
  );
}

function GlucoseChart({ measurements }: { measurements: Measurement[] }) {
  const visible = measurements.filter((item) => item.glucoseMgDl !== undefined).slice(-7);
  const values = visible.map((item) => item.glucoseMgDl!);
  const max = values.length ? Math.max(...values, 140) : 140;
  return (
    <View>
      {visible.length ? (
        <>
          <View style={styles.chart}>
            {visible.map((item) => (
              <View key={item.id} style={styles.barColumn}>
                <Text style={styles.barValue}>{formatNumber(item.glucoseMgDl!)}</Text>
                <View
                  style={[
                    styles.bar,
                    {
                      height: 28 + (item.glucoseMgDl! / max) * 70,
                      backgroundColor: item.glucoseTiming === "fasting" ? colors.teal : colors.roseDeep,
                    },
                  ]}
                />
                <Text style={styles.glucoseContext}>
                  {item.glucoseTiming === "fasting"
                    ? t("fasting")
                    : item.glucoseTiming === "1h"
                      ? t("short1h")
                      : item.glucoseTiming === "2h"
                        ? t("short2h")
                        : t("other")}
                </Text>
              </View>
            ))}
          </View>
          <Text style={styles.latest}>
            {t("latest", {
              value: `${formatGlucose(visible[visible.length - 1]!.glucoseMgDl!)} · ${glucoseTimingLabel(visible[visible.length - 1]!.glucoseTiming)}`,
            })}
          </Text>
        </>
      ) : (
        <Text style={styles.empty}>{t("noGlucose")}</Text>
      )}
    </View>
  );
}

function BloodPressureChart({ values }: { values: { systolic: number; diastolic: number; measuredAt: string }[] }) {
  const visible = values.slice(-7);
  const scale = (value: number) => 22 + ((Math.max(30, Math.min(260, value)) - 30) / 230) * 82;
  return (
    <View>
      {visible.length ? (
        <>
          <View style={styles.bpLegend}>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.teal }]} />
              <Text style={styles.legendText}>{t("systolic")}</Text>
            </View>
            <View style={styles.legendItem}>
              <View style={[styles.legendDot, { backgroundColor: colors.rose }]} />
              <Text style={styles.legendText}>{t("diastolic")}</Text>
            </View>
          </View>
          <View style={styles.chart}>
            {visible.map((item) => (
              <View key={item.measuredAt} style={styles.bpColumn}>
                <Text style={styles.bpValue}>
                  {item.systolic}/{item.diastolic}
                </Text>
                <View style={styles.bpBars}>
                  <View style={[styles.bpBar, { height: scale(item.systolic), backgroundColor: colors.teal }]} />
                  <View style={[styles.bpBar, { height: scale(item.diastolic), backgroundColor: colors.rose }]} />
                </View>
                <Text style={styles.bpDate}>
                  {new Intl.DateTimeFormat(DATE_LOCALE, { day: "2-digit", month: "2-digit" }).format(
                    new Date(item.measuredAt),
                  )}
                </Text>
              </View>
            ))}
          </View>
          <Text style={styles.latest}>
            {t("latestBp", {
              value: `${visible[visible.length - 1]!.systolic}/${visible[visible.length - 1]!.diastolic}`,
            })}
          </Text>
        </>
      ) : (
        <Text style={styles.empty}>{t("noBp")}</Text>
      )}
    </View>
  );
}

function MeasurementRow({ item }: { item: Measurement }) {
  const details: string[] = [];
  if (item.weightKg !== undefined) details.push(`${formatNumber(item.weightKg)} kg`);
  if (item.systolic !== undefined && item.diastolic !== undefined)
    details.push(`${item.systolic}/${item.diastolic} mmHg`);
  if (item.glucoseMgDl !== undefined)
    details.push(
      t("glucose", { value: formatGlucose(item.glucoseMgDl), context: glucoseTimingLabel(item.glucoseTiming) }),
    );
  HORMONES.forEach((hormone) => {
    const value = item[hormone.key];
    if (typeof value === "number") details.push(`${hormone.label} ${formatNumber(value)} ${hormone.unit}`);
  });
  return (
    <Card style={styles.row}>
      <View style={styles.rowIcon}>
        <Ionicons name="analytics-outline" size={19} color={colors.roseDeep} />
      </View>
      <View style={styles.rowCopy}>
        <Text style={styles.rowDate}>
          {new Intl.DateTimeFormat(DATE_LOCALE, { day: "numeric", month: "long", year: "numeric" }).format(
            new Date(item.measuredAt),
          )}
        </Text>
        <Text style={styles.rowValue}>{details.join(" · ") || t("noValue")}</Text>
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  inputBlockWide: { flexBasis: 140 },
  unitButton: {
    paddingHorizontal: 6,
    paddingVertical: 4,
    borderRadius: 8,
    backgroundColor: colors.tealMist,
    flexDirection: "row",
    alignItems: "center",
    gap: 2,
  },
  unitButtonText: { color: colors.teal, fontSize: 11, fontWeight: "900" },
  alertCard: {
    marginTop: 12,
    padding: 14,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: "#E8C77A",
    backgroundColor: "#FFF6DE",
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
  },
  alertCardUrgent: { borderColor: "#9E2F48", backgroundColor: "#9E2F48" },
  alertCopy: { flex: 1 },
  alertTitle: { color: "#5C3B00", fontSize: 15, fontWeight: "900" },
  alertText: { marginTop: 4, color: "#5C3B00", fontSize: 13, lineHeight: 19 },
  alertTextUrgent: { color: "#FFFFFF" },
  alertCall: {
    alignSelf: "flex-start",
    marginTop: 10,
    paddingHorizontal: 12,
    minHeight: 40,
    borderRadius: 12,
    backgroundColor: "#FFFFFF",
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  alertCallText: { color: colors.danger, fontSize: 14, fontWeight: "900" },
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 36 },
  topbar: { flexDirection: "row", justifyContent: "space-between", marginBottom: 22 },
  back: {
    width: 40,
    height: 40,
    borderRadius: 14,
    backgroundColor: colors.paper,
    alignItems: "center",
    justifyContent: "center",
    borderWidth: 1,
    borderColor: colors.border,
  },
  export: {
    height: 40,
    paddingHorizontal: 13,
    borderRadius: 14,
    backgroundColor: colors.tealMist,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  exportText: { color: colors.teal, fontSize: 13, fontWeight: "900" },
  title: { marginTop: 8, color: colors.ink, fontSize: 29, lineHeight: 35, fontWeight: "900" },
  accent: { color: colors.roseDeep },
  form: { marginTop: 19 },
  formTitle: { color: colors.ink, fontSize: 14, fontWeight: "900" },
  groupTitle: {
    marginTop: 17,
    marginBottom: 7,
    color: colors.teal,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 0.8,
  },
  inputs: { flexDirection: "row", gap: 8 },
  hormoneInputs: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  inputBlock: { flexGrow: 1, flexBasis: 95 },
  inputLabel: { color: colors.muted, fontSize: 12, fontWeight: "800" },
  inputWrap: {
    marginTop: 5,
    height: 45,
    paddingHorizontal: 9,
    borderRadius: 12,
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.border,
    flexDirection: "row",
    alignItems: "center",
  },
  input: { flex: 1, minWidth: 36, color: colors.ink, fontSize: 13, fontWeight: "900" },
  unit: { color: colors.muted, fontSize: 10 },
  contextLabel: { marginTop: 10, color: colors.muted, fontSize: 12, fontWeight: "800" },
  chips: { marginTop: 7, flexDirection: "row", flexWrap: "wrap", gap: 6 },
  chip: {
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderRadius: 11,
    backgroundColor: colors.cream,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.teal, borderColor: colors.teal },
  chipText: { color: colors.inkSoft, fontSize: 12, fontWeight: "800" },
  chipTextActive: { color: colors.paper },
  formHint: { marginTop: 8, color: colors.muted, fontSize: 12, lineHeight: 17 },
  save: {
    marginTop: 15,
    minHeight: 44,
    borderRadius: 13,
    backgroundColor: colors.teal,
    alignItems: "center",
    justifyContent: "center",
  },
  saveText: { color: colors.paper, fontSize: 14, fontWeight: "900" },
  sectionLabel: {
    marginTop: 22,
    marginBottom: 9,
    color: colors.muted,
    fontSize: 12,
    fontWeight: "900",
    letterSpacing: 1,
  },
  metricCard: { marginBottom: 9 },
  metricTitle: { marginBottom: 7, color: colors.ink, fontSize: 14, fontWeight: "900" },
  metricUnit: { color: colors.muted, fontSize: 12 },
  chart: { height: 128, flexDirection: "row", alignItems: "flex-end", gap: 7 },
  barColumn: { flex: 1, height: 125, alignItems: "center", justifyContent: "flex-end" },
  bar: { width: "75%", minHeight: 12, borderRadius: 8 },
  barValue: { marginBottom: 4, color: colors.inkSoft, fontSize: 10, fontWeight: "800" },
  barDate: { marginTop: 3, color: colors.muted, fontSize: 10 },
  glucoseContext: { marginTop: 3, color: colors.muted, fontSize: 10, fontWeight: "800" },
  latest: { marginTop: 9, color: colors.ink, fontSize: 13, fontWeight: "900" },
  chartHint: { marginTop: 8, color: colors.muted, fontSize: 12, lineHeight: 17 },
  bpLegend: { flexDirection: "row", justifyContent: "center", gap: 16, marginBottom: 7 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 5 },
  legendDot: { width: 8, height: 8, borderRadius: 4 },
  legendText: { color: colors.inkSoft, fontSize: 11, fontWeight: "800" },
  bpColumn: { flex: 1, height: 125, alignItems: "center", justifyContent: "flex-end" },
  bpValue: { color: colors.inkSoft, fontSize: 10, fontWeight: "900", marginBottom: 3 },
  bpBars: { height: 91, flexDirection: "row", alignItems: "flex-end", gap: 2 },
  bpBar: { width: 8, minHeight: 10, borderRadius: 4 },
  bpDate: { marginTop: 3, color: colors.muted, fontSize: 10 },
  row: { marginBottom: 8, flexDirection: "row", alignItems: "flex-start" },
  rowIcon: {
    width: 39,
    height: 39,
    borderRadius: 13,
    backgroundColor: colors.roseSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  rowCopy: { flex: 1, marginLeft: 10 },
  rowDate: { color: colors.ink, fontSize: 13, fontWeight: "900" },
  rowValue: { marginTop: 3, color: colors.muted, fontSize: 12, lineHeight: 17 },
  empty: { color: colors.muted, fontSize: 13 },
});
