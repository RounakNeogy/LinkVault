import { useCallback, useEffect, useState } from "react";
import { apiBase } from "../utils/api.js";

const RECENT_RESPONSE_CACHE = new Map();
const INFLIGHT_REQUESTS = new Map();
const CACHE_TTL_MS = 2000;

export default function useContent(publicId, password) {
  const [state, setState] = useState({ status: "loading" });

  const fetchContent = useCallback(async ({ force = false } = {}) => {
    const cacheKey = `${publicId}::${password || ""}`;
    const cached = RECENT_RESPONSE_CACHE.get(cacheKey);
    if (!force && cached && Date.now() - cached.ts < CACHE_TTL_MS) {
      setState(cached.state);
      return;
    }

    // In dev (React StrictMode) effects can run twice; share in-flight calls
    // so one-time links are not consumed by duplicate parallel fetches.
    if (!force && INFLIGHT_REQUESTS.has(cacheKey)) {
      const sharedState = await INFLIGHT_REQUESTS.get(cacheKey);
      setState(sharedState);
      return;
    }

    const requestPromise = (async () => {
      try {
        const response = await fetch(`${apiBase}/v/${publicId}`, {
          headers: password ? { "x-linkvault-password": password } : undefined
        });
        const data = await response.json();
        if (response.status === 202) {
          return { status: "pending", message: data.message };
        }
        if (!response.ok) {
          return { status: "error", message: data.error || "Forbidden" };
        }
        return { status: "ready", data };
      } catch (err) {
        return { status: "error", message: "Network error" };
      }
    })();

    if (!force) {
      INFLIGHT_REQUESTS.set(cacheKey, requestPromise);
    }

    try {
      const nextState = await requestPromise;
      RECENT_RESPONSE_CACHE.set(cacheKey, { ts: Date.now(), state: nextState });
      setState(nextState);
    } finally {
      INFLIGHT_REQUESTS.delete(cacheKey);
    }
  }, [publicId, password]);

  useEffect(() => {
    let active = true;
    async function load() {
      if (!active) return;
      await fetchContent();
    }
    load();
    return () => {
      active = false;
    };
  }, [fetchContent]);

  const refetch = useCallback(() => fetchContent({ force: true }), [fetchContent]);

  return { state, setState, refetch };
}
