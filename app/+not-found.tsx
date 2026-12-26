import { Link } from "expo-router";
import { StyleSheet, Text, View } from "react-native";
import { colors } from "@/src/theme/colors";
import { tComponents as t } from "@/src/i18n/texts/components";

export default function NotFound() {
  return (
    <View style={styles.page}>
      <Text style={styles.title}>{t("notFound")}</Text>
      <Link href="/" style={styles.link}>
        {t("backHome")}
      </Link>
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.cream, gap: 12 },
  title: { color: colors.ink, fontSize: 20, fontWeight: "900" },
  link: { color: colors.teal, fontWeight: "800" },
});
