import { Ionicons } from "@expo/vector-icons";
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { PIN_LENGTH } from "@/src/lib/app-lock";
import { IS_RTL } from "@/src/i18n/core";
import { colors } from "@/src/theme/colors";
import { tLock as t } from "@/src/i18n/texts/lock";

const KEYS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "erase"] as const;

/**
 * Numeric keypad with dots. Calls onComplete once the code has PIN_LENGTH
 * digits. To clear it (wrong code, next step), give it a new `key`.
 */
export function PinPad({ onComplete, disabled = false }: { onComplete: (pin: string) => void; disabled?: boolean }) {
  const [pin, setPin] = useState("");

  function press(key: (typeof KEYS)[number]) {
    if (disabled) return;
    if (key === "erase") return setPin((current) => current.slice(0, -1));
    if (!key || pin.length >= PIN_LENGTH) return;
    const next = pin + key;
    setPin(next);
    if (next.length === PIN_LENGTH) onComplete(next);
  }

  return (
    <View style={styles.wrap}>
      <View style={styles.dots} accessibilityLabel={`${pin.length}/${PIN_LENGTH}`}>
        {Array.from({ length: PIN_LENGTH }, (_, index) => (
          <View key={index} style={[styles.dot, index < pin.length && styles.dotFilled]} />
        ))}
      </View>
      <View style={styles.grid}>
        {KEYS.map((key, index) =>
          key === "" ? (
            <View key={`blank-${index}`} style={styles.key} />
          ) : (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={key === "erase" ? t("erase") : t("digit", { digit: key })}
              disabled={disabled}
              onPress={() => press(key)}
              style={({ pressed }) => [
                styles.key,
                styles.keyButton,
                pressed && styles.pressed,
                disabled && styles.disabled,
              ]}
            >
              {key === "erase" ? (
                <Ionicons name="backspace-outline" size={24} color={colors.ink} />
              ) : (
                <Text style={styles.keyText}>{key}</Text>
              )}
            </Pressable>
          ),
        )}
      </View>
    </View>
  );
}

/** A keypad always reads 1-2-3 from left to right, in Arabic too. */
const LEFT_TO_RIGHT = IS_RTL ? "row-reverse" : "row";

const styles = StyleSheet.create({
  wrap: { alignItems: "center" },
  dots: { flexDirection: LEFT_TO_RIGHT, gap: 16, marginVertical: 18 },
  dot: { width: 16, height: 16, borderRadius: 8, borderWidth: 2, borderColor: colors.teal },
  dotFilled: { backgroundColor: colors.teal },
  grid: { width: 270, flexDirection: LEFT_TO_RIGHT, flexWrap: "wrap", justifyContent: "space-between", rowGap: 12 },
  key: { width: 78, height: 64, alignItems: "center", justifyContent: "center" },
  keyButton: { borderRadius: 32, backgroundColor: colors.tealMist },
  keyText: { color: colors.ink, fontSize: 26, fontWeight: "700" },
  pressed: { opacity: 0.6 },
  disabled: { opacity: 0.4 },
});
