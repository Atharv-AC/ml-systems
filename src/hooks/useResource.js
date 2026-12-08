import { useCallback, useEffect, useState } from "react";

const cache = new Map();
const pending = new Map();
export function invalidateHistory() {
  cache.delete("history");
}
export function useResource(key, loader) {
  const [version, setVersion] = useState(0);
  const [state, setState] = useState(() => ({
    data: cache.get(key),
    loading: !cache.has(key),
    error: null,
  }));
  useEffect(() => {
    let active = true;
    if (cache.has(key)) {
      setState({ data: cache.get(key), loading: false, error: null });
      return;
    }
    setState({ data: undefined, loading: true, error: null });
    if (!pending.has(key))
      pending.set(
        key,
        loader()
          .then((data) => {
            cache.set(key, data);
            return data;
          })
          .finally(() => pending.delete(key)),
      );
    pending.get(key).then(
      (data) => active && setState({ data, loading: false, error: null }),
      (error) =>
        active &&
        setState({ data: undefined, loading: false, error: error.message }),
    );
    return () => {
      active = false;
    };
  }, [key, loader, version]);
  const retry = useCallback(() => {
    cache.delete(key);
    setVersion((v) => v + 1);
  }, [key]);
  return { ...state, retry };
}
