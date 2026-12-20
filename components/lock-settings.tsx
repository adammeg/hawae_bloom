import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Platform, Pressable, StyleSheet, Switch, Text, View } from "react-native";
import { PinPad } from "@/components/pin-pad";
import { Card } from "@/components/ui";
import { LOCK_DELAYS, type LockDelay } from "@/src/lib/app-lock";
import { useLock } from "@/src/state/lock-context";
import { colors } from "@/src/theme/colors";
import { tLock as t } from "@/src/i18n/texts/lock";

type Step = "idle" | "choose" | "confirm" | "verify-off" | "verify-change";

/** Settings for the app lock: turn on (code twice), biometrics, delay, change, turn off (current code). */
export function LockSettings() {
  const lock = useLock();
  const [step, setStep] = useState<Step>("idle");
  const [firstPin, setFirstPin] = useState("");
  const [message, setMessage] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const enabled = Boolean(lock.config);

  function restart(nextStep: Step, text = "") {
    setStep(nextStep);
    setMessage(text);
    setResetKey((value) => value + 1);
  }

  async function onPin(pin: string) {
    if (step === "choose") {
      setFirstPin(pin);
      return restart("confirm");
    }
    if (step === "confirm") {
      if (pin !== firstPin) return restart("choose", t("mismatch"));
      await lock.enable(pin, {
        biometrics: lock.config?.biometrics ?? lock.biometricsAvailable,
        lockAfterSeconds: lock.config?.lockAfterSeconds ?? 60,
      });
      setFirstPin("");
      return restart("idle", t("lockOn"));
    }
    if (step === "verify-off" || step === "verify-change") {
      if (!(await lock.checkPin(pin))) return restart(step, t("wrongPin"));
      if (step === "verify-off") {
        await lock.disable();
        return restart("idle");
      }
      return restart("choose");
    }
  }

  const prompt =
    step === "choose"
      ? t("chooseCode")
      : step === "confirm"
        ? t("confirmCode")
        : step === "verify-off" || step === "verify-change"
          ? t("currentCode")
          : "";

  return (
    <View>
      <Card style={styles.row}>
        <View style={styles.icon}>
          <Ionicons name="lock-closed-outline" size={21} color={colors.roseDeep} />
        </View>
        <View style={styles.copy}>
          <Text style={styles.title}>{t("lockTitle")}</Text>
          <Text style={styles.text}>{t("lockText")}</Text>
        </View>
        <Switch
          accessibilityLabel={t("lockTitle")}
          value={enabled || step === "choose" || step === "confirm"}
          onValueChange={(on) => restart(on ? "choose" : enabled ? "verify-off" : "idle")}
          trackColor={{ false: colors.border, true: colors.tealSoft }}
          thumbColor={enabled ? colors.teal : colors.muted}
        />
      </Card>

      {step !== "idle" ? (
        <Card style={styles.padCard}>
          <Text style={styles.prompt}>{prompt}</Text>
          <PinPad key={resetKey} onComplete={(pin) => void onPin(pin)} />
          {message ? (
            <Text accessibilityRole="alert" style={styles.error}>
              {message}
            </Text>
          ) : null}
          <Pressable accessibilityRole="button" onPress={() => restart("idle")} style={styles.link}>
            <Text style={styles.linkText}>{t("cancel")}</Text>
          </Pressable>
        </Card>
      ) : null}

      {step === "idle" && message ? <Text style={styles.saved}>{message}</Text> : null}

      {enabled && step === "idle" ? (
        <Card style={styles.options}>
          {lock.biometricsAvailable ? (
            <View style={styles.optionRow}>
              <View style={styles.copy}>
                <Text style={styles.title}>{t("biometricsTitle")}</Text>
                <Text style={styles.text}>{t("biometricsText")}</Text>
              </View>
              <Switch
                accessibilityLabel={t("biometricsTitle")}
                value={Boolean(lock.config?.biometrics)}
                onValueChange={(biometrics) => void lock.update({ biometrics })}
                trackColor={{ false: colors.border, true: colors.tealSoft }}
                thumbColor={lock.config?.biometrics ? colors.teal : colors.muted}
              />
            </View>
          ) : null}
          <Text style={styles.title}>{t("delayTitle")}</Text>
          <View style={styles.chips}>
            {LOCK_DELAYS.map((delay: LockDelay) => {
              const active = lock.config?.lockAfterSeconds === delay;
              return (
                <Pressable
                  key={delay}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: active }}
                  onPress={() => void lock.update({ lockAfterSeconds: delay })}
                  style={[styles.chip, active && styles.chipActive]}
                >
                  <Text style={[styles.chipText, active && styles.chipTextActive]}>
                    {delay === 0 ? t("delayNow") : delay === 60 ? t("delay60") : t("delay300")}
                  </Text>
                </Pressable>
              );
            })}
          </View>
          <Pressable accessibilityRole="button" onPress={() => restart("verify-change")} style={styles.link}>
            <Ionicons name="keypad-outline" size={18} color={colors.teal} />
            <Text style={styles.linkText}>{t("changeCode")}</Text>
          </Pressable>
          {Platform.OS === "web" ? <Text style={styles.text}>{t("webNote")}</Text> : null}
        </Card>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 12 },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 14,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.roseSoft,
  },
  copy: { flex: 1 },
  title: { color: colors.ink, fontSize: 15, fontWeight: "900" },
  text: { marginTop: 4, color: colors.inkSoft, fontSize: 13, lineHeight: 19 },
  padCard: { marginTop: 10, alignItems: "center" },
  prompt: { color: colors.ink, fontSize: 16, fontWeight: "800", textAlign: "center" },
  error: { marginTop: 10, color: colors.danger, fontSize: 14, fontWeight: "700", textAlign: "center" },
  saved: { marginTop: 10, color: colors.teal, fontSize: 14, fontWeight: "800" },
  options: { marginTop: 10, gap: 12 },
  optionRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: {
    minHeight: 44,
    paddingHorizontal: 14,
    justifyContent: "center",
    borderRadius: 999,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: { backgroundColor: colors.tealSoft, borderColor: colors.teal },
  chipText: { color: colors.inkSoft, fontSize: 14, fontWeight: "700" },
  chipTextActive: { color: colors.teal },
  link: { marginTop: 8, flexDirection: "row", alignItems: "center", gap: 8, minHeight: 44 },
  linkText: { color: colors.teal, fontSize: 15, fontWeight: "800" },
});
