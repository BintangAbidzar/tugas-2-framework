import { useEffect, useState } from "react";
import { apiFetch, ApiError } from "../lib/api";

export function useResource<T>(url: string) {
  const [attempt, setAttempt] = useState(0);
  const [entry, setEntry] = useState<{
    key: string;
    data?: T;
    error?: Error;
  }>();
  const key = attempt + " " + url;
  useEffect(() => {
    const controller = new AbortController();
    apiFetch<T>(url, { signal: controller.signal })
      .then((data) => {
        if (!controller.signal.aborted) setEntry({ key, data });
      })
      .catch((error: Error) => {
        if (!controller.signal.aborted) setEntry({ key, error });
      });
    return () => controller.abort();
  }, [key, url]);
  const result = entry?.key === key ? entry : undefined;
  return {
    data: result?.data,
    loading: !result,
    error: result?.error,
    missing: result?.error instanceof ApiError && result.error.status === 404,
    retry: () => setAttempt((value) => value + 1),
  };
}
