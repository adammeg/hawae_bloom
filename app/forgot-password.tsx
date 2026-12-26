import { Redirect, router, type Href } from "expo-router";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, Text, TextInput } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { ScreenHeader } from "@/components/content-reader";
import { familyStyles as styles } from "@/components/family-styles";
import { PrimaryButton } from "@/components/journey-ui";
import { Card, DecorativeBackdrop, LoadingView, Page } from "@/components/ui";
import { tForgot as t } from "@/src/i18n/texts/forgot-password";
import { ApiError, confirmPasswordReset, OfflineError, requestPasswordReset } from "@/src/lib/api-client";
import { isPhoneAccount } from "@/src/lib/auth-service";
import { useAuth } from "@/src/state/auth-context";
import { colors } from "@/src/theme/colors";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function errorText(reason: unknown): string {
  if (reason instanceof OfflineError) return t("errorOffline");
  if (reason instanceof ApiError && reason.status === 422) return t("errorWrongCode");
  if (reason instanceof ApiError && reason.status === 429) return t("errorTooMany");
  return t("errorUnavailable");
}

/**
 * The code proves that she owns the address. The password of this phone is
 * then replaced too, only if it belongs to the same address: her health data stays.
 */
export default function ForgotPasswordScreen() {
  const auth = useAuth();
  const [step, setStep] = useState<"email" | "code" | "done">("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  if (!auth.hydrated) return <LoadingView />;
  // Also the way out once the new password is saved.
  if (auth.user) return <Redirect href="/" />;

  const address = email.trim().toLowerCase();

  async function run(action: () => Promise<void>) {
    setError("");
    setBusy(true);
    try {
      await action();
    } catch (reason) {
      setError(errorText(reason));
    } finally {
      setBusy(false);
    }
  }

  function send() {
    if (!EMAIL_PATTERN.test(address)) return setError(t("errorEmail"));
    void run(async () => {
      if ((await isPhoneAccount(address)) === false) return setError(t("errorOtherAccount"));
      await requestPasswordReset(address);
      setCode("");
      setStep("code");
    });
  }

  function confirm() {
    const digits = code.replace(/\s/g, "");
    if (!/^\d{8}$/.test(digits)) return setError(t("errorCode"));
    if (password.length < 8) return setError(t("errorPassword"));
    void run(async () => {
      const onThisPhone = await isPhoneAccount(address);
      if (onThisPhone === false) return setError(t("errorOtherAccount"));
      await confirmPasswordReset({ email: address, code: digits, password }, onThisPhone === true);
      if (onThisPhone) await auth.replacePassword(address, password);
      else setStep("done");
    });
  }

  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView style={styles.safe} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
            <ScreenHeader eyebrow={t("eyebrow")} title={t("title")} accent={t("accent")} />
            <Card style={{ marginTop: 18 }}>
              {step === "email" ? (
                <>
                  <Text style={styles.text}>{t("intro")}</Text>
                  {auth.accountExists ? <Text style={styles.small}>{t("keepData")}</Text> : null}
                  <TextInput
                    key="email"
                    accessibilityLabel={t("email")}
                    value={email}
                    onChangeText={setEmail}
                    placeholder={t("email")}
                    placeholderTextColor={colors.muted}
                    autoCapitalize="none"
                    autoCorrect={false}
                    keyboardType="email-address"
                    textContentType="emailAddress"
                    style={styles.input}
                  />
                </>
              ) : step === "code" ? (
                <>
                  <Text style={styles.text}>{t("sent")}</Text>
                  <TextInput
                    key="code"
                    accessibilityLabel={t("code")}
                    value={code}
                    onChangeText={setCode}
                    placeholder={t("code")}
                    placeholderTextColor={colors.muted}
                    keyboardType="number-pad"
                    textContentType="oneTimeCode"
                    autoComplete="one-time-code"
                    maxLength={12}
                    style={styles.input}
                  />
                  <TextInput
                    key="password"
                    accessibilityLabel={t("password")}
                    value={password}
                    onChangeText={setPassword}
                    placeholder={t("password")}
                    placeholderTextColor={colors.muted}
                    secureTextEntry
                    autoCapitalize="none"
                    autoCorrect={false}
                    textContentType="newPassword"
                    maxLength={200}
                    style={styles.input}
                  />
                </>
              ) : (
                <Text style={styles.text}>{t("doneNoAccount")}</Text>
              )}
              {error ? (
                <Text accessibilityRole="alert" style={styles.warn}>
                  {error}
                </Text>
              ) : null}
              {step === "email" ? (
                <PrimaryButton label={t("send")} disabled={busy} onPress={send} />
              ) : step === "code" ? (
                <>
                  <PrimaryButton label={t("confirm")} disabled={busy} onPress={confirm} />
                  <Pressable
                    accessibilityRole="button"
                    disabled={busy}
                    onPress={() => {
                      setError("");
                      setStep("email");
                    }}
                    style={styles.link}
                  >
                    <Text style={styles.chipText}>{t("again")}</Text>
                  </Pressable>
                  <Text style={styles.small}>{t("noCode")}</Text>
                </>
              ) : (
                <PrimaryButton label={t("toRegister")} onPress={() => router.replace("/auth" as Href)} />
              )}
            </Card>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Page>
  );
}
