import { Image, StyleSheet, Text, View } from "react-native";
import { colors } from "@/src/theme/colors";
import { tComponents as t } from "@/src/i18n/texts/components";

const MASCOT = require("../assets/images/mascot.png");
const LOGO = require("../assets/images/logo.png");

/** Mascot and name, for screen headers. */
export function BrandMark({ compact = false }: { compact?: boolean }) {
  return (
    <View style={styles.row} accessible accessibilityRole="image" accessibilityLabel={t("brandLabel")}>
      <Image source={MASCOT} style={compact ? styles.markCompact : styles.mark} resizeMode="contain" />
      {!compact ? (
        <View>
          <Text style={styles.name}>
            Hawae <Text style={styles.nameBloom}>Bloom</Text>
          </Text>
          <Text style={styles.caption}>{t("brandCaption")}</Text>
        </View>
      ) : null}
    </View>
  );
}

/** The full logo (mascot and lettering), on a light disc so it stays readable in dark mode. */
export function BrandLogo({ size = 190 }: { size?: number }) {
  return (
    <View
      style={[styles.logoDisc, { width: size, height: size, borderRadius: size / 2 }]}
      accessible
      accessibilityRole="image"
      accessibilityLabel={t("brandLabel")}
    >
      <Image source={LOGO} style={{ width: size * 0.78, height: size * 0.87 }} resizeMode="contain" />
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: 8 },
  mark: { width: 54, height: 42 },
  markCompact: { width: 44, height: 34 },
  name: { color: colors.ink, fontSize: 20, fontWeight: "900", letterSpacing: -0.4 },
  nameBloom: { color: colors.teal },
  caption: { color: colors.muted, fontSize: 12, fontWeight: "800", letterSpacing: 1.4 },
  logoDisc: { alignSelf: "center", alignItems: "center", justifyContent: "center", backgroundColor: "#FFFBF7" },
});
