import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import {
  deleteAccount as deleteAccountWithService,
  getPrivacyConsent,
  hasAccount,
  login as loginWithService,
  logout as logoutWithService,
  register as registerWithService,
  replacePassword as replacePasswordWithService,
  restoreSession,
  savePrivacyConsent,
  type AuthUser,
  type PrivacyConsent,
  type RegisterInput,
} from "@/src/lib/auth-service";
import { PRIVACY_POLICY_VERSION } from "@/src/data/privacy-policy";

type AuthContextValue = {
  user: AuthUser | null;
  hydrated: boolean;
  /** Whether an account already exists on this phone (only one is allowed). */
  accountExists: boolean;
  signIn: (email: string, password: string) => Promise<AuthUser>;
  signUp: (input: RegisterInput) => Promise<void>;
  /** After the code received by e-mail was accepted by the server. */
  replacePassword: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  deleteAccount: () => Promise<void>;
  /** The patient accepted the current version of the privacy policy. */
  privacyAccepted: boolean;
  privacyConsent: PrivacyConsent | null;
  acceptPrivacy: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [hydrated, setHydrated] = useState(false);
  const [accountExists, setAccountExists] = useState(false);
  const [privacyConsent, setPrivacyConsent] = useState<PrivacyConsent | null>(null);

  useEffect(() => {
    let active = true;
    void Promise.all([
      restoreSession().catch(() => null),
      hasAccount().catch(() => true),
      getPrivacyConsent().catch(() => null),
    ])
      .then(([session, exists, consent]) => {
        if (!active) return;
        setUser(session);
        setAccountExists(exists);
        setPrivacyConsent(consent);
      })
      .finally(() => {
        if (active) setHydrated(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    const signedIn = await loginWithService(email, password);
    setUser(signedIn);
    return signedIn;
  }, []);

  const signUp = useCallback(async (input: RegisterInput) => {
    const created = await registerWithService(input);
    setAccountExists(true);
    setUser(created);
  }, []);

  const replacePassword = useCallback(async (email: string, password: string) => {
    setUser(await replacePasswordWithService(email, password));
  }, []);

  const signOut = useCallback(async () => {
    await logoutWithService();
    setUser(null);
  }, []);

  const deleteAccount = useCallback(async () => {
    await deleteAccountWithService();
    setAccountExists(false);
    setPrivacyConsent(null);
    setUser(null);
  }, []);

  const acceptPrivacy = useCallback(async () => {
    setPrivacyConsent(await savePrivacyConsent(PRIVACY_POLICY_VERSION));
  }, []);

  const privacyAccepted = privacyConsent?.version === PRIVACY_POLICY_VERSION;
  const value = useMemo(
    () => ({
      user,
      hydrated,
      accountExists,
      signIn,
      signUp,
      replacePassword,
      signOut,
      deleteAccount,
      privacyAccepted,
      privacyConsent,
      acceptPrivacy,
    }),
    [
      user,
      hydrated,
      accountExists,
      signIn,
      signUp,
      replacePassword,
      signOut,
      deleteAccount,
      privacyAccepted,
      privacyConsent,
      acceptPrivacy,
    ],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) throw new Error("useAuth must be used inside AuthProvider");
  return value;
}
