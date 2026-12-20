import { Ionicons } from "@expo/vector-icons";
import { useEffect, useRef, useState } from "react";
import { Image, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { PinPad } from "@/components/pin-pad";
import { login } from "@/src/lib/auth-service";
import { lockoutSeconds } from "@/src/lib/app-lock";
import { useAuth } from "@/src/state/auth-context";
import { useLock } from "@/src/state/lock-context";
import { usePreferences } from "@/src/state/preferences-context";
import { colors } from "@/src/theme/colors";
import { tLock as t } from "@/src/i18n/texts/lock";

const MASCOT = require("../assets/images/mascot.png");

/** Cover shown over everything: in the app switcher (no content visible) and while the app is locked. */
export function LockGate() {
  const lock = useLock();
  const auth = useAuth();
  const { resolvedTheme } = usePreferences();
  const background = resolvedTheme === "dark" ? "#102526" : colors.cream;
  if (!lock.hydrated) return <View style={[styles.cover, { backgroundColor: background }]} />;
  if (lock.locked && lock.config && auth.user) return <LockScreen background={background} />;
  if (lock.covered && lock.config)
    return (
      <View style={[styles.cover, styles.center, { backgroundColor: background }]}>
        <Image source={MASCOT} style={styles.mascot} resizeMode="contain" />
      </View>
    );
  return null;
}

function LockScreen({ background }: { background: string }) {
  const lock = useLock();
  const auth = useAuth();
  const [failed, setFailed] = useState(0);
  const [message, setMessage] = useState("");
  const [resetKey, setResetKey] = useState(0);
  const [waitUntil, setWaitUntil] = useState(0);
  const [now, setNow] = useState(() => Date.now());
  const [forgot, setForgot] = useState(false);
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const asked = useRef(false);

  const waiting = Math.max(0, Math.ceil((waitUntil - now) / 1000));

  useEffect(() => {
    if (waitUntil <= Date.now()) return;
    const timer = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(timer);
  }, [waitUntil]);

  // Offer Face ID / fingerprint straight away, once.
  useEffect(() => {
    if (asked.current || !lock.config?.biometrics || !lock.biometricsAvailable) return;
    asked.current = true;
    void lock.unlockWithBiometrics(t("biometricPrompt"));
  }, [lock]);

  async function submit(pin: string) {
    setBusy(true);
    const ok = await lock.unlockWithPin(pin);
    setBusy(false);
    if (ok) return;
    const attempts = failed + 1;
    setFailed(attempts);
    const pause = lockoutSeconds(attempts);
    if (pause) {
      setWaitUntil(Date.now() + pause * 1000);
      setNow(Date.now());
    }
    setMessage(t("wrongPin"));
    setResetKey((value) => value + 1);
  }

  async function removeCode() {
    if (!auth.user) return;
    setBusy(true);
    try {
      await login(auth.user.email, password);
      await lock.forceUnlockAndDisable();
    } catch {
      setMessage(t("wrongPassword"));
    } finally {
      setBusy(false);
      setPassword("");
    }
  }

  return (
    <View style={[styles.cover, { backgroundColor: background }]}>
      <SafeAreaView style={styles.safe}>
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Image source={MASCOT} style={styles.mascot} resizeMode="contain" />
          <Text accessibilityRole="header" style={styles.title}>
            {t("title")}
          </Text>
          {forgot ? (
            <View style={styles.forgot}>
              <Text style={styles.text}>{t("forgotText")}</Text>
              <TextInput
                accessibilityLabel={t("password")}
                placeholder={t("password")}
                placeholderTextColor={colors.muted}
                secureTextEntry
                autoCapitalize="none"
                value={password}
                onChangeText={setPassword}
                style={styles.input}
              />
              {message ? (
                <Text accessibilityRole="alert" style={styles.error}>
                  {message}
                </Text>
              ) : null}
              <Pressable
                accessibilityRole="button"
                disabled={!password || busy}
                onPress={() => void removeCode()}
                style={[styles.primary, (!password || busy) && styles.disabled]}
              >
                <Text style={styles.primaryText}>{t("confirm")}</Text>
              </Pressable>
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setForgot(false);
                  setMessage("");
                }}
                style={styles.link}
              >
                <Text style={styles.linkText}>{t("cancel")}</Text>
              </Pressable>
            </View>
          ) : (
            <>
              <Text style={styles.text}>{waiting ? t("tooMany", { seconds: waiting }) : t("enterPin")}</Text>
              <PinPad key={resetKey} onComplete={(pin) => void submit(pin)} disabled={busy || waiting > 0} />
              {message && !waiting ? (
                <Text accessibilityRole="alert" style={styles.error}>
                  {message}
                </Text>
              ) : null}
              {lock.config?.biometrics && lock.biometricsAvailable ? (
                <Pressable
                  accessibilityRole="button"
                  onPress={() => void lock.unlockWithBiometrics(t("biometricPrompt"))}
                  style={styles.link}
                >
                  <Ionicons name="finger-print" size={20} color={colors.teal} />
                  <Text style={styles.linkText}>{t("useBiometrics")}</Text>
                </Pressable>
              ) : null}
              <Pressable
                accessibilityRole="button"
                onPress={() => {
                  setForgot(true);
                  setMessage("");
                }}
                style={styles.link}
              >
                <Text style={styles.linkText}>{t("forgot")}</Text>
              </Pressable>
            </>
          )}
        </ScrollView>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { position: "absolute", top: 0, right: 0, bottom: 0, left: 0, zIndex: 200 },
  center: { alignItems: "center", justifyContent: "center" },
  safe: { flex: 1 },
  content: { flexGrow: 1, alignItems: "center", justifyContent: "center", padding: 24 },
  mascot: { width: 120, height: 93 },
  title: { marginTop: 12, color: colors.ink, fontSize: 22, fontWeight: "900", textAlign: "center" },
  text: { marginTop: 8, color: colors.inkSoft, fontSize: 15, lineHeight: 22, textAlign: "center" },
  error: { marginTop: 12, color: colors.danger, fontSize: 14, fontWeight: "700", textAlign: "center" },
  link: { marginTop: 16, flexDirection: "row", alignItems: "center", gap: 8, minHeight: 44 },
  linkText: { color: colors.teal, fontSize: 15, fontWeight: "800" },
  forgot: { width: "100%", maxWidth: 340, marginTop: 8, alignItems: "center" },
  input: {
    width: "100%",
    marginTop: 14,
    minHeight: 48,
    borderRadius: 13,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.paper,
    paddingHorizontal: 12,
    color: colors.ink,
  },
  primary: {
    width: "100%",
    marginTop: 14,
    minHeight: 50,
    borderRadius: 15,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.teal,
  },
  primaryText: { color: colors.paper, fontSize: 16, fontWeight: "900" },
  disabled: { opacity: 0.5 },
});
