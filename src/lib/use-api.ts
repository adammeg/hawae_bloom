import { useCallback, useEffect, useState } from "react";
import { api, ApiError, OfflineError } from "@/src/lib/api-client";

/** Loads an API resource with loading / error states (French messages). */
export function useApiResource<T>(path: string | null) {
  const [data, setData] = useState<T | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(Boolean(path));
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!path) return;
    let active = true;
    api<T>(path)
      .then((value) => {
        if (!active) return;
        setData(value);
        setError(null);
      })
      .catch((reason: unknown) => {
        if (!active) return;
        setError(
          reason instanceof OfflineError
            ? "Hors connexion : réessayez quand le réseau sera revenu."
            : reason instanceof ApiError && reason.status === 404
              ? "Ce contenu n'est pas disponible."
              : reason instanceof ApiError && reason.status === 401
                ? "Activez votre jardin Bloom pour accéder à ce contenu."
                : "Chargement impossible. Réessayez.",
        );
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [path, attempt]);

  const retry = useCallback(() => {
    setLoading(true);
    setAttempt((value) => value + 1);
  }, []);

  return { data, error, loading, retry };
}
