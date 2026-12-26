import { Ionicons } from "@expo/vector-icons";
import { StyleSheet, Text, View } from "react-native";
import { DATE_LOCALE, formatNumber } from "@/src/i18n/core";
import { tWearable as t } from "@/src/i18n/texts/wearable";
import { addDays, formatShortDate, fromIsoDate, toIsoDate } from "@/src/lib/dates";
import { WINDOW_DAYS, type DayValue } from "@/src/lib/wearables";
import { colors } from "@/src/theme/colors";

/** Seven bars, one per day, the last one being today. */
export function WeekBars({
  days,
  color,
  format,
}: {
  days: { day: string; value: number | null }[];
  color: string;
  format: (value: number) => string;
}) {
  const highest = Math.max(1, ...days.map(({ value }) => value ?? 0));
  return (
    <View
      accessible
      accessibilityRole="image"
      accessibilityLabel={days
        .map(({ day, value }) => `${formatShortDate(day)} : ${value === null ? t("noValue") : format(value)}`)
        .join(", ")}
      style={styles.week}
    >
      {days.map(({ day, value }, index) => (
        <View key={day} style={styles.weekDay}>
          <View style={styles.track}>
            {value === null ? (
              <View style={styles.missing} />
            ) : (
              <View
                style={[
                  styles.bar,
                  { height: `${Math.max(6, (value / highest) * 100)}%`, backgroundColor: color },
                  index < 6 && styles.past,
                ]}
              />
            )}
          </View>
          <Text style={styles.dayName} maxFontSizeMultiplier={1.4}>
            {new Intl.DateTimeFormat(DATE_LOCALE, { weekday: "narrow" }).format(fromIsoDate(day))}
          </Text>
        </View>
      ))}
    </View>
  );
}

/** A signed number stays in order inside Arabic text. */
const signed = (value: number) =>
  `\u2066${formatNumber(value, { minimumFractionDigits: 1, maximumFractionDigits: 1, signDisplay: "exceptZero" })}\u2069`;

/** Each night above or below her usual temperature, with the period starts she recorded. */
export function TemperatureChart({ nights, periods, today }: { nights: DayValue[]; periods: string[]; today: string }) {
  const values = nights.map(({ value }) => value);
  const range = Math.max(0.4, ...values.map(Math.abs));
  const byDay = new Map(nights.map(({ day, value }) => [day, value]));
  const days = Array.from({ length: WINDOW_DAYS }, (_, index) => toIsoDate(addDays(today, index - WINDOW_DAYS + 1)));
  return (
    <View>
      <View style={styles.scale}>
        <Text style={styles.axisText}>{`${signed(range)} °C`}</Text>
      </View>
      <View
        accessible
        accessibilityRole="image"
        accessibilityLabel={t("temperatureLabel", {
          nights: nights.length,
          low: signed(Math.min(...values)),
          high: signed(Math.max(...values)),
        })}
        style={styles.chart}
      >
        <View style={styles.usualLine} />
        {days.map((day) => {
          const value = byDay.get(day);
          const size = value === undefined ? 0 : (Math.abs(value) / range) * 50;
          const above = (value ?? 0) >= 0;
          return (
            <View key={day} style={styles.night}>
              {value === undefined ? null : (
                <View
                  style={[
                    styles.nightBar,
                    { height: `${Math.max(3, size)}%`, backgroundColor: above ? colors.rose : colors.teal },
                    above ? styles.above : styles.below,
                  ]}
                />
              )}
            </View>
          );
        })}
      </View>
      <View style={[styles.scale, styles.scaleBottom]}>
        <Text style={styles.axisText}>{`${signed(-range)} °C`}</Text>
      </View>
      <View style={styles.marks}>
        {days.map((day) => (
          <View key={day} style={styles.mark}>
            {periods.includes(day) ? <Ionicons name="water" size={13} color={colors.roseDeep} /> : null}
          </View>
        ))}
      </View>
      <View style={styles.axis}>
        <Text style={styles.axisText}>{formatShortDate(days[0]!)}</Text>
        <Text style={styles.axisText}>{t("today")}</Text>
      </View>
      <View style={styles.legend}>
        <Text style={styles.axisText}>{`— ${t("usual")}`}</Text>
        <View style={styles.legendItem}>
          <Ionicons name="water" size={13} color={colors.roseDeep} />
          <Text style={styles.axisText}>{t("periodMark")}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  week: { marginTop: 14, flexDirection: "row", gap: 8 },
  weekDay: { flex: 1, alignItems: "center", gap: 6 },
  track: { height: 72, width: "100%", maxWidth: 30, justifyContent: "flex-end" },
  bar: { width: "100%", borderRadius: 8 },
  past: { opacity: 0.55 },
  missing: { height: 4, borderRadius: 2, backgroundColor: colors.border },
  dayName: { color: colors.muted, fontSize: 13, fontWeight: "800" },
  chart: { marginTop: 2, height: 110, flexDirection: "row", gap: 2 },
  usualLine: { position: "absolute", start: 0, end: 0, top: "50%", height: 1, backgroundColor: colors.muted },
  scale: { marginTop: 12, alignItems: "flex-start" },
  scaleBottom: { marginTop: 2 },
  night: { flex: 1 },
  nightBar: { position: "absolute", start: 0, end: 0, borderRadius: 4 },
  above: { bottom: "50%" },
  below: { top: "50%" },
  marks: { marginTop: 4, minHeight: 15, flexDirection: "row", gap: 2 },
  mark: { flex: 1, alignItems: "center", overflow: "visible" },
  axis: { marginTop: 2, flexDirection: "row", justifyContent: "space-between", gap: 8 },
  axisText: { color: colors.muted, fontSize: 13, lineHeight: 18 },
  legend: { marginTop: 8, flexDirection: "row", flexWrap: "wrap", gap: 16 },
  legendItem: { flexDirection: "row", alignItems: "center", gap: 4 },
});
