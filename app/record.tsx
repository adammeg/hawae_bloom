import { Ionicons } from "@expo/vector-icons";
import * as DocumentPicker from "expo-document-picker";
import { Redirect } from "expo-router";
import { useState, type ReactNode } from "react";
import { Alert, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "@/components/content-reader";
import { Check, PrimaryButton } from "@/components/journey-ui";
import { Card, DecorativeBackdrop, LoadingView, Page } from "@/components/ui";
import { DATE_LOCALE, IS_RTL } from "@/src/i18n/core";
import { tRecord as t } from "@/src/i18n/texts/record";
import {
  AttachmentMissingError,
  AttachmentTooLargeError,
  deleteAttachmentFile,
  openAttachment,
  storeAttachment,
} from "@/src/lib/attachments";
import { exportFollowUpPdf } from "@/src/lib/pdf-export";
import {
  addItem,
  BLOOD_TYPES,
  bloodLabel,
  bloodType,
  NONE_KNOWN,
  recordState,
  removeItem,
  type RecordList,
} from "@/src/lib/record";
import { useAuth } from "@/src/state/auth-context";
import { useCycle } from "@/src/state/cycle-context";
import { usePatientData } from "@/src/state/patient-data-context";
import { colors } from "@/src/theme/colors";
import type { PatientAttachment } from "@/src/types/patient";

const LISTS: {
  key: RecordList;
  icon: "alert-circle-outline" | "document-text-outline" | "medkit-outline";
  name: "allergies" | "history" | "treatments";
}[] = [
  { key: "allergies", icon: "alert-circle-outline", name: "allergies" },
  { key: "history", icon: "document-text-outline", name: "history" },
  { key: "currentTreatments", icon: "medkit-outline", name: "treatments" },
];

/** Keeps a line written in Latin letters ("Latex", "O−") on the reading side in derja. */
const SIDE = IS_RTL ? "\u200F" : "";

/** Filled in by the patient, kept in the encrypted store, sent to no one. */
export default function RecordScreen() {
  const auth = useAuth();
  const { settings } = useCycle();
  const { data, hydrated, updateRecord, addAttachment, removeAttachment } = usePatientData();
  const [editing, setEditing] = useState<RecordList | "bloodType" | null>(null);
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);
  if (!auth.hydrated || !hydrated) return <LoadingView />;
  if (!auth.user) return <Redirect href="/auth" />;
  const { record } = data;
  const blood = bloodType(record);

  async function run(action: () => Promise<void>, failure: string) {
    if (busy) return;
    setBusy(true);
    setMessage("");
    try {
      await action();
    } catch (error) {
      setMessage(
        error instanceof AttachmentTooLargeError
          ? t("tooLarge")
          : error instanceof AttachmentMissingError
            ? t("missing")
            : failure,
      );
    } finally {
      setBusy(false);
    }
  }
  const pick = () =>
    run(async () => {
      const result = await DocumentPicker.getDocumentAsync({ copyToCacheDirectory: true, multiple: false });
      const file = result.canceled ? undefined : result.assets[0];
      if (file) addAttachment(await storeAttachment({ name: file.name, uri: file.uri, mimeType: file.mimeType }));
    }, t("addFailed"));
  function confirmDelete(item: PatientAttachment) {
    const remove = () => {
      removeAttachment(item.id);
      void deleteAttachmentFile(item).catch(() => undefined);
    };
    const text = t("deleteText", { name: item.name });
    if (Platform.OS === "web") {
      if (window.confirm(`${t("deleteTitle")}\n${text}`)) remove();
      return;
    }
    Alert.alert(t("deleteTitle"), text, [
      { text: t("cancel"), style: "cancel" },
      { text: t("delete"), style: "destructive", onPress: remove },
    ]);
  }

  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <ScreenHeader
            eyebrow={t("eyebrow")}
            title={t("title")}
            accent={t("accent")}
            right={
              <View style={styles.private}>
                <Ionicons name="lock-closed" size={13} color={colors.teal} />
                <Text style={styles.privateText}>{t("private")}</Text>
              </View>
            }
          />
          <Text style={styles.intro}>{t("intro")}</Text>

          <Section
            icon="water-outline"
            title={t("bloodType")}
            hint={t("bloodHint")}
            open={editing === "bloodType"}
            onToggle={() => setEditing(editing === "bloodType" ? null : "bloodType")}
          >
            {editing === "bloodType" ? (
              <View style={styles.types}>
                {[...BLOOD_TYPES, null].map((type) => {
                  const selected = blood === type;
                  return (
                    <Pressable
                      key={type ?? "unknown"}
                      accessibilityRole="radio"
                      accessibilityState={{ selected }}
                      onPress={() => updateRecord({ bloodType: type ?? "" })}
                      style={[styles.type, selected && styles.typeActive]}
                    >
                      <Text style={[styles.typeText, selected && styles.typeTextActive]}>
                        {type ? bloodLabel(type) : t("unknown")}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            ) : (
              <Text style={blood ? styles.blood : styles.muted}>
                {blood ? `${SIDE}${bloodLabel(blood)}` : t("empty")}
              </Text>
            )}
          </Section>

          {LISTS.map(({ key, icon, name }) => (
            <Section
              key={key}
              icon={icon}
              title={t(name)}
              hint={t(`${name}Hint`)}
              open={editing === key}
              onToggle={() => setEditing(editing === key ? null : key)}
            >
              <ListContent
                values={record[key]}
                editing={editing === key}
                placeholder={t(`${name}Example`)}
                onChange={(values) => updateRecord({ [key]: values })}
              />
            </Section>
          ))}

          <PrimaryButton
            label={t("exportPdf")}
            disabled={busy}
            onPress={() => void run(() => exportFollowUpPdf(settings, data), t("exportFailed"))}
          />
          <Text style={styles.small}>{t("exportText")}</Text>

          <View style={styles.attachHeader}>
            <View style={styles.copy}>
              <Text accessibilityRole="header" style={styles.title}>
                {t("documents")}
              </Text>
              <Text style={styles.hint}>{t("documentsHint")}</Text>
            </View>
            <Pressable accessibilityRole="button" disabled={busy} onPress={() => void pick()} style={styles.add}>
              <Ionicons name="attach" size={18} color={colors.paper} />
              <Text style={styles.addText}>{t("add")}</Text>
            </Pressable>
          </View>
          {message ? (
            <Text accessibilityRole="alert" style={styles.error}>
              {message}
            </Text>
          ) : null}
          {data.attachments.length ? (
            data.attachments.map((item) => (
              <Card key={item.id} style={styles.attachment}>
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void run(() => openAttachment(item), t("openFailed"))}
                  style={styles.open}
                >
                  <View style={[styles.icon, styles.fileIcon]}>
                    <Ionicons name="document-outline" size={21} color={colors.roseDeep} />
                  </View>
                  <View style={styles.copy}>
                    <Text numberOfLines={2} style={styles.item}>
                      {item.name}
                    </Text>
                    <Text style={styles.hint}>
                      {new Intl.DateTimeFormat(DATE_LOCALE).format(new Date(item.addedAt))}
                    </Text>
                  </View>
                </Pressable>
                <RemoveButton label={t("remove", { item: item.name })} onPress={() => confirmDelete(item)} />
              </Card>
            ))
          ) : (
            <Text style={styles.none}>{t("noDocuments")}</Text>
          )}
        </ScrollView>
      </SafeAreaView>
    </Page>
  );
}

function Section({
  icon,
  title,
  hint,
  open,
  onToggle,
  children,
}: {
  icon: "water-outline" | (typeof LISTS)[number]["icon"];
  title: string;
  hint: string;
  open: boolean;
  onToggle: () => void;
  children: ReactNode;
}) {
  return (
    <Card style={styles.section}>
      <View style={styles.sectionHead}>
        <View style={styles.icon}>
          <Ionicons name={icon} size={20} color={colors.teal} />
        </View>
        <Text accessibilityRole="header" style={[styles.title, styles.copy]}>
          {title}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={open ? t("done") : t("editLabel", { section: title })}
          accessibilityState={{ expanded: open }}
          onPress={onToggle}
          style={styles.edit}
        >
          <Text style={styles.editText}>{open ? t("done") : t("edit")}</Text>
        </Pressable>
      </View>
      {open ? <Text style={styles.hint}>{hint}</Text> : null}
      {children}
    </Card>
  );
}

function ListContent({
  values,
  editing,
  placeholder,
  onChange,
}: {
  values: string[];
  editing: boolean;
  placeholder: string;
  onChange: (values: string[]) => void;
}) {
  const [text, setText] = useState("");
  const state = recordState(values);
  const items = state.kind === "items" ? state.items : [];
  const submit = () => {
    if (!text.trim()) return;
    onChange(addItem(values, text));
    setText("");
  };
  return (
    <View style={styles.list}>
      {items.map((item) => (
        <View key={item} style={styles.itemRow}>
          <Text style={[styles.item, styles.copy]}>{`${SIDE}• ${item}`}</Text>
          {editing ? (
            <RemoveButton label={t("remove", { item })} onPress={() => onChange(removeItem(values, item))} />
          ) : null}
        </View>
      ))}
      {!editing && state.kind !== "items" ? (
        <Text style={state.kind === "none" ? styles.item : styles.muted}>
          {state.kind === "none" ? t("noneKnown") : t("empty")}
        </Text>
      ) : null}
      {editing ? (
        <>
          <View style={styles.inputRow}>
            <TextInput
              accessibilityLabel={placeholder}
              value={text}
              onChangeText={setText}
              onSubmitEditing={submit}
              // Words typed but not added are kept when she leaves the field.
              onBlur={submit}
              submitBehavior="submit"
              placeholder={placeholder}
              placeholderTextColor={colors.muted}
              maxLength={200}
              returnKeyType="done"
              style={styles.input}
            />
            <Pressable accessibilityRole="button" accessibilityLabel={t("add")} onPress={submit} style={styles.plus}>
              <Ionicons name="add" size={24} color={colors.paper} />
            </Pressable>
          </View>
          {items.length ? null : (
            <Check
              label={t("noneKnown")}
              value={state.kind === "none"}
              onChange={(checked) => onChange(checked ? [NONE_KNOWN] : [])}
            />
          )}
        </>
      ) : null}
    </View>
  );
}

function RemoveButton({ label, onPress }: { label: string; onPress: () => void }) {
  return (
    <Pressable accessibilityRole="button" accessibilityLabel={label} onPress={onPress} style={styles.remove}>
      <Ionicons name="trash-outline" size={19} color={colors.muted} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { padding: 20, paddingBottom: 40 },
  private: {
    minHeight: 34,
    paddingHorizontal: 11,
    borderRadius: 999,
    backgroundColor: colors.tealMist,
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  privateText: { color: colors.teal, fontSize: 13, fontWeight: "900" },
  intro: { marginTop: 10, marginBottom: 8, color: colors.inkSoft, fontSize: 15, lineHeight: 23 },
  section: { marginTop: 11, shadowOpacity: 0.035 },
  sectionHead: { flexDirection: "row", alignItems: "center", gap: 11 },
  icon: {
    width: 42,
    height: 42,
    borderRadius: 13,
    backgroundColor: colors.tealMist,
    alignItems: "center",
    justifyContent: "center",
  },
  fileIcon: { backgroundColor: colors.roseSoft },
  copy: { flex: 1 },
  title: { color: colors.ink, fontSize: 16, lineHeight: 22, fontWeight: "900" },
  hint: { marginTop: 5, color: colors.muted, fontSize: 14, lineHeight: 20 },
  edit: { minHeight: 44, paddingHorizontal: 6, justifyContent: "center" },
  editText: { color: colors.teal, fontSize: 14, fontWeight: "900" },
  list: { marginTop: 6 },
  itemRow: { minHeight: 34, flexDirection: "row", alignItems: "center", gap: 6 },
  item: { color: colors.ink, fontSize: 15, lineHeight: 22, fontWeight: "700" },
  muted: { marginTop: 6, color: colors.muted, fontSize: 15, lineHeight: 22 },
  blood: { marginTop: 6, color: colors.roseDeep, fontSize: 24, lineHeight: 31, fontWeight: "900" },
  types: { marginTop: 10, flexDirection: "row", flexWrap: "wrap", gap: 8 },
  type: {
    minWidth: 62,
    minHeight: 46,
    paddingHorizontal: 14,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cream,
    alignItems: "center",
    justifyContent: "center",
  },
  typeActive: { backgroundColor: colors.teal, borderColor: colors.teal },
  typeText: { color: colors.ink, fontSize: 16, fontWeight: "900" },
  typeTextActive: { color: colors.paper },
  inputRow: { marginTop: 8, flexDirection: "row", gap: 8 },
  input: {
    flex: 1,
    minHeight: 48,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cream,
    paddingHorizontal: 12,
    color: colors.ink,
    fontSize: 15,
  },
  plus: {
    width: 48,
    height: 48,
    borderRadius: 13,
    backgroundColor: colors.teal,
    alignItems: "center",
    justifyContent: "center",
  },
  remove: { width: 44, height: 44, alignItems: "center", justifyContent: "center" },
  small: { marginTop: 8, textAlign: "center", color: colors.muted, fontSize: 14, lineHeight: 20 },
  attachHeader: { marginTop: 28, marginBottom: 10, flexDirection: "row", alignItems: "center", gap: 12 },
  add: {
    paddingHorizontal: 13,
    minHeight: 46,
    borderRadius: 13,
    backgroundColor: colors.teal,
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
  },
  addText: { color: colors.paper, fontSize: 14, fontWeight: "900" },
  error: { marginBottom: 10, color: colors.danger, fontSize: 14, lineHeight: 21, fontWeight: "800" },
  attachment: { marginBottom: 8, flexDirection: "row", alignItems: "center", shadowOpacity: 0.03 },
  open: { flex: 1, minHeight: 44, flexDirection: "row", alignItems: "center", gap: 11 },
  none: { padding: 18, textAlign: "center", color: colors.muted, fontSize: 14 },
});
