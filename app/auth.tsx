import { Ionicons } from "@expo/vector-icons";
import { Redirect, router, type Href } from "expo-router";
import { useState, type ComponentProps } from "react";
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { BrandMark } from "@/components/brand";
import { DecorativeBackdrop, LoadingView, Page } from "@/components/ui";
import { useAuth } from "@/src/state/auth-context";
import { PRIVACY_POLICY_VERSION } from "@/src/data/privacy-policy";
import { linkServerAccount } from "@/src/lib/api-client";
import { useCycle } from "@/src/state/cycle-context";
import { useWipeDevice } from "@/src/state/use-wipe-device";
import { colors, shadows } from "@/src/theme/colors";

type Mode = "login" | "register";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function AuthScreen() {
  const auth = useAuth();
  const { settings, updateSettings } = useCycle();
  const wipeDevice = useWipeDevice();
  const [chosenMode, setMode] = useState<Mode | null>(null);
  // Only one account can exist per phone: it owns the health data stored here.
  const mode: Mode = chosenMode ?? (auth.accountExists ? "login" : "register");
  const registrationBlocked = mode === "register" && auth.accountExists;
  const [firstName, setFirstName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [privacyChecked, setPrivacyChecked] = useState(false);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (!auth.hydrated) return <LoadingView />;
  if (auth.user) {
    const destination = (
      !auth.privacyAccepted ? "/privacy" : settings.onboardingComplete ? "/(tabs)" : "/welcome"
    ) as Href;
    return <Redirect href={destination} />;
  }

  function changeMode(nextMode: Mode) {
    setMode(nextMode);
    setError("");
    setPassword("");
  }

  function confirmWipe() {
    const message =
      "Le compte et toutes les données de santé enregistrées sur ce téléphone (cycle, grossesse, PMA, symptômes, mesures, rappels, pièces jointes) seront définitivement supprimés. Cette action est irréversible.";
    const run = () => {
      void wipeDevice()
        .then(() => {
          setMode("register");
          setPassword("");
          setError("");
        })
        .catch(() => setError("L’effacement a échoué. Réessayez."));
    };
    if (Platform.OS === "web") {
      if (typeof window !== "undefined" && window.confirm(message)) run();
      return;
    }
    Alert.alert("Effacer ce téléphone ?", message, [
      { text: "Annuler", style: "cancel" },
      { text: "Tout effacer", style: "destructive", onPress: run },
    ]);
  }

  async function submit() {
    if (registrationBlocked) return;
    const normalizedEmail = email.trim().toLowerCase();
    setError("");

    if (mode === "register" && firstName.trim().length < 2) {
      setError("Indiquez votre prénom.");
      return;
    }
    if (!EMAIL_PATTERN.test(normalizedEmail)) {
      setError("Saisissez une adresse e-mail valide.");
      return;
    }
    if (password.length < 8) {
      setError("Le mot de passe doit contenir au moins 8 caractères.");
      return;
    }
    if (mode === "register" && !privacyChecked) {
      setError("Acceptez la politique de confidentialité pour créer votre espace.");
      return;
    }

    setSubmitting(true);
    try {
      if (mode === "register") {
        const name = firstName.trim();
        // Consent first: signing up immediately redirects to the onboarding.
        await auth.acceptPrivacy();
        await auth.signUp({ firstName: name, email: normalizedEmail, password });
        // Same identity on the Bloom server (garden, missions). Never blocks: offline, it can be linked later from the garden.
        void linkServerAccount({
          email: normalizedEmail,
          password,
          firstName: name,
          privacyPolicyVersion: PRIVACY_POLICY_VERSION,
        }).catch(() => undefined);
        updateSettings({ firstName: name });
        router.replace("/welcome" as Href);
      } else {
        const signedIn = await auth.signIn(normalizedEmail, password);
        void linkServerAccount({
          email: normalizedEmail,
          password,
          firstName: signedIn.firstName,
          privacyPolicyVersion: PRIVACY_POLICY_VERSION,
        }).catch(() => undefined);
        router.replace((settings.onboardingComplete ? "/(tabs)" : "/welcome") as Href);
      }
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Une erreur est survenue. Réessayez.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Page>
      <DecorativeBackdrop />
      <SafeAreaView style={styles.safe}>
        <KeyboardAvoidingView style={styles.safe} behavior={Platform.OS === "ios" ? "padding" : undefined}>
          <ScrollView
            contentContainerStyle={styles.content}
            keyboardShouldPersistTaps="handled"
            showsVerticalScrollIndicator={false}
          >
            <View style={styles.brandRow}>
              <BrandMark />
              <View style={styles.secureBadge}>
                <Ionicons name="shield-checkmark" size={14} color={colors.teal} />
                <Text style={styles.secureText}>ESPACE PRIVÉ</Text>
              </View>
            </View>

            <View style={styles.heroIcon}>
              <Ionicons name="heart" size={31} color={colors.roseDeep} />
            </View>

            <View style={styles.panel}>
              <Text style={styles.eyebrow}>HAWAEMD PATIENTE</Text>
              <Text style={styles.title}>
                {mode === "login" ? "Heureuse de vous\nretrouver." : "Créons votre espace\nbien-être."}
              </Text>
              <Text style={styles.subtitle}>
                {mode === "login"
                  ? "Connectez-vous pour retrouver votre calendrier et vos conseils."
                  : "Un espace personnel, féminin et confidentiel pour prendre soin de vous."}
              </Text>

              <View style={styles.switcher}>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: Boolean(mode === "login") }}
                  onPress={() => changeMode("login")}
                  style={[styles.switchButton, mode === "login" && styles.switchButtonActive]}
                >
                  <Text style={[styles.switchText, mode === "login" && styles.switchTextActive]}>Connexion</Text>
                </Pressable>
                <Pressable
                  accessibilityRole="button"
                  accessibilityState={{ selected: Boolean(mode === "register") }}
                  onPress={() => changeMode("register")}
                  style={[styles.switchButton, mode === "register" && styles.switchButtonActive]}
                >
                  <Text style={[styles.switchText, mode === "register" && styles.switchTextActive]}>
                    Créer un compte
                  </Text>
                </Pressable>
              </View>

              {registrationBlocked ? (
                <View style={styles.blockedBox}>
                  <Ionicons name="information-circle-outline" size={20} color={colors.teal} />
                  <Text style={styles.blockedText}>
                    Un compte existe déjà sur ce téléphone et protège les données qui y sont enregistrées.
                    Connectez-vous avec ce compte. Pour créer un nouveau compte, il faut d’abord effacer toutes les
                    données de ce téléphone.
                  </Text>
                </View>
              ) : (
                <>
                  {mode === "register" ? (
                    <AuthField
                      icon="person-outline"
                      label="PRÉNOM"
                      value={firstName}
                      onChangeText={setFirstName}
                      placeholder="Votre prénom"
                      autoCapitalize="words"
                      textContentType="givenName"
                    />
                  ) : null}

                  <AuthField
                    icon="mail-outline"
                    label="ADRESSE E-MAIL"
                    value={email}
                    onChangeText={setEmail}
                    placeholder="vous@exemple.com"
                    autoCapitalize="none"
                    keyboardType="email-address"
                    textContentType="emailAddress"
                  />

                  <View style={styles.fieldBlock}>
                    <Text style={styles.label}>MOT DE PASSE</Text>
                    <View style={[styles.inputWrap, error ? styles.inputWrapError : null]}>
                      <Ionicons name="lock-closed-outline" size={19} color={colors.teal} />
                      <TextInput
                        value={password}
                        onChangeText={setPassword}
                        placeholder="8 caractères minimum"
                        placeholderTextColor={colors.muted}
                        secureTextEntry={!showPassword}
                        autoCapitalize="none"
                        autoCorrect={false}
                        textContentType={mode === "register" ? "newPassword" : "password"}
                        returnKeyType="done"
                        onSubmitEditing={() => void submit()}
                        style={styles.input}
                      />
                      <Pressable
                        accessibilityRole="button"
                        accessibilityLabel={showPassword ? "Masquer le mot de passe" : "Afficher le mot de passe"}
                        onPress={() => setShowPassword((value) => !value)}
                        hitSlop={10}
                      >
                        <Ionicons
                          name={showPassword ? "eye-off-outline" : "eye-outline"}
                          size={20}
                          color={colors.muted}
                        />
                      </Pressable>
                    </View>
                  </View>

                  {mode === "register" ? (
                    <View style={styles.consentRow}>
                      <Pressable
                        accessibilityRole="checkbox"
                        accessibilityState={{ checked: privacyChecked }}
                        accessibilityLabel="J’accepte la politique de confidentialité et le traitement de mes données de santé sur ce téléphone"
                        onPress={() => setPrivacyChecked((value) => !value)}
                        hitSlop={6}
                        style={[styles.checkbox, privacyChecked && styles.checkboxChecked]}
                      >
                        {privacyChecked ? <Ionicons name="checkmark" size={16} color={colors.paper} /> : null}
                      </Pressable>
                      <Text style={styles.consentText}>
                        J’accepte la{" "}
                        <Text
                          accessibilityRole="link"
                          onPress={() => router.push("/privacy" as Href)}
                          style={styles.consentLink}
                        >
                          politique de confidentialité
                        </Text>{" "}
                        et le traitement de mes données de santé sur ce téléphone.
                      </Text>
                    </View>
                  ) : null}

                  {error ? (
                    <View style={styles.errorBox}>
                      <Ionicons name="alert-circle-outline" size={17} color={colors.danger} />
                      <Text style={styles.errorText}>{error}</Text>
                    </View>
                  ) : null}

                  <Pressable
                    accessibilityRole="button"
                    disabled={submitting}
                    onPress={() => void submit()}
                    style={({ pressed }) => [styles.submit, (pressed || submitting) && styles.submitPressed]}
                  >
                    {submitting ? (
                      <ActivityIndicator color={colors.paper} />
                    ) : (
                      <>
                        <Text style={styles.submitText}>{mode === "login" ? "Me connecter" : "Créer mon espace"}</Text>
                        <Ionicons
                          name={mode === "login" ? "arrow-forward" : "sparkles-outline"}
                          size={18}
                          color={colors.paper}
                        />
                      </>
                    )}
                  </Pressable>
                </>
              )}
            </View>

            {auth.accountExists ? (
              <Pressable accessibilityRole="button" onPress={confirmWipe} style={styles.wipeLink}>
                <Text style={styles.wipeText}>
                  {mode === "login"
                    ? "Mot de passe oublié ? Effacer ce téléphone"
                    : "Effacer ce téléphone et créer un nouveau compte"}
                </Text>
              </Pressable>
            ) : null}

            <View style={styles.privacyRow}>
              <Ionicons name="lock-closed-outline" size={15} color={colors.teal} />
              <Text accessibilityRole="link" onPress={() => router.push("/privacy" as Href)} style={styles.privacyText}>
                Vos données restent chiffrées sur ce téléphone · Confidentialité
              </Text>
            </View>
          </ScrollView>
        </KeyboardAvoidingView>
      </SafeAreaView>
    </Page>
  );
}

function AuthField({
  icon,
  label,
  ...inputProps
}: ComponentProps<typeof TextInput> & {
  icon: ComponentProps<typeof Ionicons>["name"];
  label: string;
}) {
  return (
    <View style={styles.fieldBlock}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.inputWrap}>
        <Ionicons name={icon} size={19} color={colors.teal} />
        <TextInput {...inputProps} placeholderTextColor={colors.muted} style={styles.input} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  safe: { flex: 1 },
  content: { flexGrow: 1, padding: 20, paddingBottom: 30 },
  brandRow: { flexDirection: "row", alignItems: "center", justifyContent: "space-between" },
  secureBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 5,
    borderRadius: 999,
    backgroundColor: colors.tealMist,
    borderWidth: 1,
    borderColor: colors.tealSoft,
    paddingHorizontal: 9,
    paddingVertical: 6,
  },
  secureText: { color: colors.teal, fontSize: 12, fontWeight: "900", letterSpacing: 0.7 },
  heroIcon: {
    alignSelf: "center",
    width: 76,
    height: 76,
    marginTop: 27,
    marginBottom: -27,
    borderRadius: 38,
    zIndex: 2,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.roseSoft,
    borderWidth: 7,
    borderColor: "rgba(255,255,255,0.75)",
  },
  panel: {
    paddingTop: 44,
    paddingHorizontal: 20,
    paddingBottom: 20,
    borderRadius: 28,
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
  },
  eyebrow: { textAlign: "center", color: colors.roseDeep, fontSize: 12, fontWeight: "900", letterSpacing: 1.2 },
  title: {
    marginTop: 8,
    textAlign: "center",
    color: colors.ink,
    fontSize: 27,
    lineHeight: 32,
    fontWeight: "900",
    letterSpacing: -0.8,
  },
  subtitle: {
    marginTop: 9,
    marginHorizontal: 8,
    textAlign: "center",
    color: colors.inkSoft,
    fontSize: 14,
    lineHeight: 20,
  },
  switcher: {
    flexDirection: "row",
    marginTop: 20,
    marginBottom: 5,
    padding: 4,
    borderRadius: 14,
    backgroundColor: colors.cream,
  },
  switchButton: { flex: 1, minHeight: 38, borderRadius: 11, alignItems: "center", justifyContent: "center" },
  switchButtonActive: {
    backgroundColor: colors.paper,
    borderWidth: 1,
    borderColor: colors.border,
    ...shadows.card,
    shadowOpacity: 0.04,
  },
  switchText: { color: colors.muted, fontSize: 14, fontWeight: "800" },
  switchTextActive: { color: colors.teal },
  fieldBlock: { marginTop: 14 },
  label: { marginBottom: 6, color: colors.ink, fontSize: 12, fontWeight: "900", letterSpacing: 0.8 },
  inputWrap: {
    height: 51,
    borderRadius: 15,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.cream,
    paddingHorizontal: 13,
    flexDirection: "row",
    alignItems: "center",
    gap: 9,
  },
  inputWrapError: { borderColor: "#E5A9B6" },
  input: { flex: 1, color: colors.ink, fontSize: 14, fontWeight: "700" },
  errorBox: {
    marginTop: 12,
    flexDirection: "row",
    alignItems: "center",
    gap: 7,
    paddingHorizontal: 11,
    paddingVertical: 9,
    borderRadius: 12,
    backgroundColor: colors.dangerSoft,
  },
  errorText: { flex: 1, color: colors.danger, fontSize: 13, lineHeight: 19, fontWeight: "700" },
  submit: {
    minHeight: 50,
    marginTop: 16,
    borderRadius: 15,
    backgroundColor: colors.teal,
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    gap: 9,
  },
  submitPressed: { opacity: 0.76 },
  submitText: { color: colors.paper, fontSize: 14, fontWeight: "900" },
  blockedBox: {
    marginTop: 16,
    padding: 13,
    borderRadius: 14,
    backgroundColor: colors.tealMist,
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 9,
  },
  blockedText: { flex: 1, color: colors.ink, fontSize: 13, lineHeight: 19 },
  wipeLink: { marginTop: 16, alignSelf: "center", paddingVertical: 8, paddingHorizontal: 12 },
  wipeText: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: "800",
    textAlign: "center",
    textDecorationLine: "underline",
  },
  consentRow: { marginTop: 16, flexDirection: "row", alignItems: "flex-start", gap: 10 },
  checkbox: {
    width: 24,
    height: 24,
    marginTop: 1,
    borderRadius: 7,
    borderWidth: 1.5,
    borderColor: colors.teal,
    alignItems: "center",
    justifyContent: "center",
  },
  checkboxChecked: { backgroundColor: colors.teal },
  consentText: { flex: 1, color: colors.ink, fontSize: 13, lineHeight: 19 },
  consentLink: { color: colors.teal, fontWeight: "900", textDecorationLine: "underline" },
  privacyRow: { marginTop: 18, flexDirection: "row", alignItems: "center", justifyContent: "center", gap: 6 },
  privacyText: { color: colors.muted, fontSize: 12, fontWeight: "700" },
});
