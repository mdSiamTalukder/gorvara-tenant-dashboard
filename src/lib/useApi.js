import { useCallback, useEffect, useRef, useState } from "react";
import { apiRequest } from "./api.js";

/**
 * Load JSON data from a backend path with loading / error state.
 *
 * Usage:
 *   const { data, loading, error, reload } = useApi("/api/tenant/invoices");
 *
 * - `data` is null until the first successful response.
 * - `loading` covers the first load; `reload()` triggers `refreshing`.
 * - On 401 the global unauthorized event fires and the app redirects to
 *   /login; callers do not need to handle it.
 */
export function useApi(path, options = {}) {
  const { enabled = true, deps = [] } = options;
  const active = Boolean(enabled && path);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(active);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState(null);
  const [nonce, setNonce] = useState(0);
  const hasDataRef = useRef(false);

  const reload = useCallback(() => setNonce((n) => n + 1), []);

  useEffect(() => {
    if (!active) return undefined;
    let cancelled = false;
    (async () => {
      if (hasDataRef.current) setRefreshing(true);
      else setLoading(true);
      try {
        const result = await apiRequest(path);
        if (cancelled) return;
        hasDataRef.current = true;
        setData(result);
        setError(null);
      } catch (err) {
        if (!cancelled) setError(err);
      } finally {
        if (!cancelled) {
          setLoading(false);
          setRefreshing(false);
        }
      }
    })();
    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [path, active, nonce, ...deps]);

  return {
    data,
    loading: active ? loading : false,
    refreshing,
    error,
    reload,
  };
}
