// MOVAX GUIDE — React hook for Whiteout Stats API.
// Provides data fetching with loading/error states and optional polling.

import { useCallback, useEffect, useRef, useState } from 'react';
import {
  fetchState,
  fetchStateEvents,
  fetchStateRanks,
  fetchStateSvS,
  fetchStateSvSScores,
  fetchStateSvSHistory,
  fetchStateSvSRanks,
  fetchPlayer,
  fetchPlayerStats,
  fetchAlliance,
  fetchUsage,
  clearCache,
  type WsResponse,
  type WsState,
  type WsPlayer,
  type WsPlayerStats,
  type WsAllianceDetail,
} from '../services/whiteout-stats';

interface UseWsOptions {
  enabled?: boolean;
  cacheTtlMs?: number;
  pollIntervalMs?: number;
  onError?: (error: string) => void;
}

interface UseWsState<T> {
  data: T | null;
  loading: boolean;
  error: string | null;
  refresh: string | null;
  retryAfter: number | null;
  rateLimit: WsResponse<T>['rateLimit'] | null;
  refetch: (options?: { skipCache?: boolean }) => Promise<void>;
}

function useWs<T = unknown>(
  fetcher: (opts?: { skipCache?: boolean }) => Promise<WsResponse<T>>,
  options: UseWsOptions = {}
): UseWsState<T> {
  const { enabled = true, pollIntervalMs, onError } = options;
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refresh, setRefresh] = useState<string | null>(null);
  const [retryAfter, setRetryAfter] = useState<number | null>(null);
  const [rateLimit, setRateLimit] = useState<WsResponse<T>['rateLimit'] | null>(null);

  const mounted = useRef(true);
  const pollTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const fetchData = useCallback(
    async (opts?: { skipCache?: boolean }) => {
      if (!enabled || !mounted.current) return;
      setLoading(true);
      setError(null);
      try {
        const response = await fetcher(opts);
        if (!mounted.current) return;
        if (!response.ok) {
          setError(response.error?.message || 'Request failed.');
          setData(null);
          setRefresh(response.refresh ?? null);
          setRetryAfter(response.retryAfter ?? null);
          setRateLimit(response.rateLimit ?? null);
          if (onError) onError(response.error?.message || 'Request failed.');
          return;
        }
        setData(response.data ?? null);
        setError(null);
        setRefresh(response.refresh ?? null);
        setRetryAfter(response.retryAfter ?? null);
        setRateLimit(response.rateLimit ?? null);
      } catch (err: unknown) {
        if (!mounted.current) return;
        const message = err instanceof Error ? err.message : 'Unexpected error.';
        setError(message);
        setData(null);
        if (onError) onError(message);
      } finally {
        if (mounted.current) setLoading(false);
      }
    },
    [fetcher, enabled, onError]
  );

  // Initial fetch.
  useEffect(() => {
    mounted.current = true;
    fetchData();
    return () => {
      mounted.current = false;
      if (pollTimer.current) clearTimeout(pollTimer.current);
    };
  }, [fetchData]);

  // Polling.
  useEffect(() => {
    if (!enabled || !pollIntervalMs || pollIntervalMs < 10000) return;
    pollTimer.current = setTimeout(() => {
      fetchData({ skipCache: true });
    }, pollIntervalMs);
    return () => {
      if (pollTimer.current) clearTimeout(pollTimer.current);
    };
  }, [fetchData, enabled, pollIntervalMs]);

  return {
    data,
    loading,
    error,
    refresh,
    retryAfter,
    rateLimit,
    refetch: fetchData,
  };
}

// --- Typed hooks ---

export function useStateData(kid: number | string, options?: UseWsOptions & { cacheTtlMs?: number }) {
  return useWs<WsState>(
    () => fetchState(kid, { cacheTtlMs: options?.cacheTtlMs }),
    { ...options, enabled: options?.enabled !== false && !!kid }
  );
}

export function useStateRanks(
  kid: number | string,
  options?: UseWsOptions & { board?: string; limit?: number; cacheTtlMs?: number }
) {
  return useWs(
    () => fetchStateRanks(kid, { board: options?.board, limit: options?.limit, cacheTtlMs: options?.cacheTtlMs }),
    { ...options, enabled: options?.enabled !== false && !!kid }
  );
}

export function useStateEvents(kid: number | string, options?: UseWsOptions & { cacheTtlMs?: number }) {
  return useWs(
    () => fetchStateEvents(kid, { cacheTtlMs: options?.cacheTtlMs }),
    { ...options, enabled: options?.enabled !== false && !!kid }
  );
}

export function useSvS(kid: number | string, options?: UseWsOptions & { cacheTtlMs?: number }) {
  return useWs(
    () => fetchStateSvS(kid, { cacheTtlMs: options?.cacheTtlMs }),
    { ...options, enabled: options?.enabled !== false && !!kid }
  );
}

export function useSvSScores(kid: number | string, options?: UseWsOptions & { cacheTtlMs?: number }) {
  return useWs(
    () => fetchStateSvSScores(kid, { cacheTtlMs: options?.cacheTtlMs }),
    { ...options, enabled: options?.enabled !== false && !!kid }
  );
}

export function useSvSHistory(kid: number | string, options?: UseWsOptions & { cacheTtlMs?: number }) {
  return useWs(
    () => fetchStateSvSHistory(kid, { cacheTtlMs: options?.cacheTtlMs }),
    { ...options, enabled: options?.enabled !== false && !!kid }
  );
}

export function useSvSRanks(
  kid: number | string,
  options?: UseWsOptions & { type?: string; phase?: string; scope?: string; limit?: number; cacheTtlMs?: number }
) {
  return useWs(
    () =>
      fetchStateSvSRanks(kid, {
        type: options?.type,
        phase: options?.phase,
        scope: options?.scope,
        limit: options?.limit,
        cacheTtlMs: options?.cacheTtlMs,
      }),
    { ...options, enabled: options?.enabled !== false && !!kid }
  );
}

export function usePlayer(
  id: number | string,
  options?: UseWsOptions & { include?: string; wait?: number; maxAge?: number; cacheTtlMs?: number }
) {
  return useWs<WsPlayer>(
    () => fetchPlayer(id, { include: options?.include, wait: options?.wait, maxAge: options?.maxAge, cacheTtlMs: options?.cacheTtlMs }),
    { ...options, enabled: options?.enabled !== false && !!id }
  );
}

export function usePlayerStats(
  id: number | string,
  options?: UseWsOptions & { wait?: number; maxAge?: number; cacheTtlMs?: number }
) {
  return useWs<WsPlayerStats>(
    () =>
      fetchPlayerStats(id, { wait: options?.wait, maxAge: options?.maxAge, cacheTtlMs: options?.cacheTtlMs }),
    { ...options, enabled: options?.enabled !== false && !!id }
  );
}

export function useAlliance(
  kid: number | string,
  tag: string,
  options?: UseWsOptions & { include?: string; wait?: number; cacheTtlMs?: number }
) {
  return useWs<WsAllianceDetail>(
    () => fetchAlliance(kid, tag, { include: options?.include, wait: options?.wait, cacheTtlMs: options?.cacheTtlMs }),
    { ...options, enabled: options?.enabled !== false && !!kid && !!tag }
  );
}

export function useUsage(options?: UseWsOptions & { cacheTtlMs?: number }) {
  return useWs(
    () => fetchUsage({ cacheTtlMs: options?.cacheTtlMs }),
    options
  );
}

export { clearCache };
