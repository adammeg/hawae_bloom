import { useCallback, useEffect, useState } from "react";
import { api, ApiError, OfflineError } from "@/src/lib/api-client";
import { tBloom as t } from "@/src/i18n/texts/bloom";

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
            ? t("errorOffline")
            : reason instanceof ApiError && reason.status === 404
              ? t("errorNotFound")
              : reason instanceof ApiError && reason.status === 401
                ? t("errorUnauthorized")
                : t("errorLoading"),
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
