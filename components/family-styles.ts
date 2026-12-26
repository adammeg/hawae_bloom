import { StyleSheet } from "react-native";
import { colors } from "@/src/theme/colors";

/** Styles shared by the baby book, pill and sharing screens. */
export const familyStyles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  text: { marginTop: 6, color: colors.inkSoft, fontSize: 14, lineHeight: 21 },
  subtitle: { marginTop: 10, color: colors.ink, fontSize: 15, fontWeight: "900" },
  warn: { marginTop: 10, color: colors.danger, fontSize: 14, fontWeight: "800", lineHeight: 21 },
  small: { marginTop: 8, color: colors.muted, fontSize: 13, lineHeight: 18 },
  big: { color: colors.ink, fontSize: 17, fontWeight: "900" },
  input: {
    marginTop: 8,
    minHeight: 48,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cream,
    paddingHorizontal: 12,
    color: colors.ink,
    fontSize: 15,
  },
  row: { flexDirection: "row", flexWrap: "wrap", gap: 8, marginTop: 10 },
  chip: {
    minHeight: 48,
    paddingHorizontal: 14,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.teal,
    justifyContent: "center",
  },
  chipText: { color: colors.teal, fontSize: 14, fontWeight: "900" },
  link: { marginTop: 8, minHeight: 44, alignItems: "center", justifyContent: "center" },
  card: { marginBottom: 10 },
});
