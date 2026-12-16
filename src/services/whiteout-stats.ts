// MOVAX GUIDE — Whiteout Stats API client layer (frontend).
// All requests go through our Vercel serverless proxy (/api/stats?...),
// so the API key never reaches the browser.

export type Lang = 'ar' | 'en';

export interface WsError {
  code: string;
  message: string;
  details?: unknown;
}

export interface WsResponse<T = unknown> {
  ok: boolean;
  data?: T;
  error?: WsError;
  fresh?: boolean;
  cachedAt?: number;
  ageSeconds?: number;
  refresh?: string;
  retryAfter?: number;
  rateLimit?: {
    limitMinute: number;
    remainingMinute: number;
    resetMinute: number;
    limitDay: number;
    remainingDay: number;
    resetDay: number;
  };
}

// Rate limit info parsed from upstream headers.

const BASE = '/api/stats';

// In-memory cache for the frontend session (not persistent across reloads).
// Key: request URL; Value: { data, timestamp, ttlMs }.
const memoryCache = new Map<string, { data: unknown; timestamp: number; ttlMs: number }>();

function getCache(key: string): unknown | null {
  const entry = memoryCache.get(key);
  if (!entry) return null;
  if (Date.now() - entry.timestamp > entry.ttlMs) {
    memoryCache.delete(key);
    return null;
  }
  return entry.data;
}

function setCache(key: string, data: unknown, ttlMs: number) {
  memoryCache.set(key, { data, timestamp: Date.now(), ttlMs });
}

function clearCache() {
  memoryCache.clear();
}

function parseRateLimit(headers: Headers): { limitMinute: number; remainingMinute: number; resetMinute: number; limitDay: number; remainingDay: number; resetDay: number } | undefined {
  const lm = headers.get('x-ratelimit-limit-minute');
  const rm = headers.get('x-ratelimit-remaining-minute');
  const rsm = headers.get('x-ratelimit-reset-minute');
  const ld = headers.get('x-ratelimit-limit-day');
  const rd = headers.get('x-ratelimit-remaining-day');
  const rsd = headers.get('x-ratelimit-reset-day');

  if (!lm && !rm && !rsm && !ld && !rd && !rsd) return undefined;

  return {
    limitMinute: lm ? parseInt(lm, 10) : 0,
    remainingMinute: rm ? parseInt(rm, 10) : 0,
    resetMinute: rsm ? parseInt(rsm, 10) : 0,
    limitDay: ld ? parseInt(ld, 10) : 0,
    remainingDay: rd ? parseInt(rd, 10) : 0,
    resetDay: rsd ? parseInt(rsd, 10) : 0,
  };
}

async function fetchWs<T = unknown>(
  path: string,
  options: { cacheTtlMs?: number; skipCache?: boolean } = {}
): Promise<WsResponse<T>> {
  const { cacheTtlMs = 60_000, skipCache = false } = options;
  const cacheKey = path;
  if (!skipCache) {
    const cached = getCache(cacheKey);
    if (cached !== null) {
      return { ok: true, data: cached as T, fresh: true, cachedAt: Date.now() };
    }
  }

  try {
    const response = await fetch(path, {
      headers: { Accept: 'application/json' },
      signal: AbortSignal.timeout(35000),
    });

    const rateLimit = parseRateLimit(response.headers);
    const bodyText = await response.text();

    if (!response.ok) {
      let parsed: { error?: { code?: string; message?: string } } = {};
      try { parsed = JSON.parse(bodyText); } catch { /* ignore */ }
      return {
        ok: false,
        error: {
          code: parsed.error?.code || `http_${response.status}`,
          message: parsed.error?.message || `HTTP ${response.status}`,
          details: response.status === 429 ? { retryAfter: response.headers.get('retry-after') } : undefined,
        },
        rateLimit: rateLimit
          ? {
              limitMinute: rateLimit.limitMinute ?? 0,
              remainingMinute: rateLimit.remainingMinute ?? 0,
              resetMinute: rateLimit.resetMinute ?? 0,
              limitDay: rateLimit.limitDay ?? 0,
              remainingDay: rateLimit.remainingDay ?? 0,
              resetDay: rateLimit.resetDay ?? 0,
            }
          : undefined,
      };
    }

    let parsed: unknown;
    try {
      parsed = JSON.parse(bodyText);
    } catch {
      return { ok: false, error: { code: 'invalid_response', message: 'Invalid JSON from server.' }, rateLimit };
    }

    const wrapper = parsed as {
      ok?: boolean;
      fresh?: boolean;
      cached_at?: number;
      age_seconds?: number;
      refresh?: string;
      retry_after?: number;
      [key: string]: unknown;
    };

    const data = wrapper.ok !== false ? parsed : undefined;

    if (!skipCache && cacheTtlMs > 0) {
      setCache(cacheKey, parsed, cacheTtlMs);
    }

    return {
      ok: true,
      data: data as T,
      fresh: wrapper.fresh,
      cachedAt: wrapper.cached_at ? wrapper.cached_at * 1000 : undefined,
      ageSeconds: wrapper.age_seconds,
      refresh: wrapper.refresh,
      retryAfter: wrapper.retry_after,
      rateLimit: rateLimit
        ? {
            limitMinute: rateLimit.limitMinute ?? 0,
            remainingMinute: rateLimit.remainingMinute ?? 0,
            resetMinute: rateLimit.resetMinute ?? 0,
            limitDay: rateLimit.limitDay ?? 0,
            remainingDay: rateLimit.remainingDay ?? 0,
            resetDay: rateLimit.resetDay ?? 0,
          }
        : undefined,
    };
  } catch (err: unknown) {
    return {
      ok: false,
      error: {
        code: 'network_error',
        message: err instanceof Error ? err.message : 'Network request failed.',
      },
    };
  }
}

// Build query string for /api/stats.
function buildQuery(resource: string, extra: Record<string, string | undefined>): string {
  const search = new URLSearchParams({ resource, ...extra });
  return search.toString();
}

// --- State endpoints ---

export interface WsState {
  kid: number;
  name: string;
  banner_url?: string;
  player_count?: number;
  located?: number;
  active_players?: number;
  active_7d?: number;
  active_14d?: number;
  active_30d?: number;
  alliance_count?: number;
  age_days?: number;
  opened_on?: string;
  power?: number;
  avg_power?: number;
  power_rank?: number;
  activity_rank?: number;
  health?: number;
  power_gain_7d?: number;
  tc_pushers_7d?: number;
  gov_power?: number;
  alliance_power?: number;
  alliance_kills?: number;
  kills?: number;
  hero_power?: number;
  hero_total?: number;
  troop_power?: number;
  building_power?: number;
  research_power?: number;
  science_power?: number;
  hero_no_equip?: number;
  hero_equip?: number;
  chief_gear_power?: number;
  lord_equip?: number;
  chief_charm_power?: number;
  lord_gem?: number;
  pet_power?: number;
  island_prosperity?: number;
  migrant_score?: number;
  labyrinth?: number;
  master_power?: number;
  board_totals?: Array<{ type: string; key: string; label: string; total: number }>;
}

export function fetchState(kid: number | string, options?: { cacheTtlMs?: number }) {
  return fetchWs<WsState>(
    `${BASE}?${buildQuery('state', { kid: String(kid), subpath: '' })}`,
    options
  );
}

export function fetchStateRanks(
  kid: number | string,
  options?: { board?: string; limit?: number; cacheTtlMs?: number }
) {
  return fetchWs(
    `${BASE}?${buildQuery('state', {
      kid: String(kid),
      subpath: '/ranks',
      board: options?.board,
      limit: options?.limit ? String(options.limit) : undefined,
    })}`,
    options
  );
}

export function fetchStateEvents(kid: number | string, options?: { cacheTtlMs?: number }) {
  return fetchWs(
    `${BASE}?${buildQuery('state', { kid: String(kid), subpath: '/events' })}`,
    options
  );
}

export function fetchStateSvS(kid: number | string, options?: { cacheTtlMs?: number }) {
  return fetchWs(
    `${BASE}?${buildQuery('state', { kid: String(kid), subpath: '/svs' })}`,
    options
  );
}

export function fetchStateSvSScores(kid: number | string, options?: { cacheTtlMs?: number }) {
  return fetchWs(
    `${BASE}?${buildQuery('state', { kid: String(kid), subpath: '/svs/scores' })}`,
    options
  );
}

export function fetchStateSvSHistory(kid: number | string, options?: { cacheTtlMs?: number }) {
  return fetchWs(
    `${BASE}?${buildQuery('state', { kid: String(kid), subpath: '/svs/history' })}`,
    options
  );
}

export function fetchStateSvSRanks(
  kid: number | string,
  options?: { type?: string; phase?: string; scope?: string; limit?: number; cacheTtlMs?: number }
) {
  return fetchWs(
    `${BASE}?${buildQuery('state', {
      kid: String(kid),
      subpath: '/svs/ranks',
      type: options?.type,
      phase: options?.phase,
      scope: options?.scope,
      limit: options?.limit ? String(options.limit) : undefined,
    })}`,
    options
  );
}

export function fetchStateFacilities(
  kid: number | string,
  options?: { vulnerable?: boolean; level?: number; cacheTtlMs?: number }
) {
  return fetchWs(
    `${BASE}?${buildQuery('state', {
      kid: String(kid),
      subpath: '/facilities',
      vulnerable: options?.vulnerable !== undefined ? String(options.vulnerable) : undefined,
      level: options?.level ? String(options.level) : undefined,
    })}`,
    options
  );
}

// --- Player endpoints ---

export interface WsPlayerBase {
  uid: number;
  chief_id: number;
  fid: number;
  nick_name: string;
  kid: number;
  power: number;
  furnace_level: number;
  vip: number;
  x?: number;
  y?: number;
  kills?: number;
  office?: string;
  avatar_url?: string;
  language?: string;
  shield_endtime?: number;
  burn_endtime?: number;
  alliance?: {
    aid: number;
    abbr: string;
    name: string;
    rank: number;
    rank_label: string;
    power: number;
    count: number;
    flag_url?: string;
    leader_name: string;
  };
}

export interface WsHero {
  id: string;
  name: string;
  level: number;
  star: number;
  stars: number;
  star_label: string;
  quality: string;
  power: number;
  icon: string;
  position: number;
  skill_levels: Array<{ id: string; level: number }>;
  exclusive_gear_level?: number;
  exclusive_gear: {
    id: string;
    name: string;
    level: number;
    slot: string;
    atk_ratio: number;
    hp_ratio: number;
    def_ratio: number;
    power_ratio: number;
    slg_skill_id?: string;
    pve_skill_id?: string;
    slg_attr: Array<{ id: string; value: number; label: string }>;
  } | null;
  gear: Array<{
    eid: string;
    sid: string;
    slot: string;
    name: string;
    enhancement_level: number;
    refine_level: number;
    gear_level: number;
    quality: string;
    quality_key: string;
    quality_label: string;
    red: boolean;
    troop: string;
    troop_label: string;
  }>;
}

export interface WsPlayerRanks {
  power: number;
  power_rank: number;
  kills: number;
  kills_rank: number;
  furnace_level: number;
  furnace_rank: number;
  migrant_score: number;
  migrant_rank: number;
  labyrinth: number;
  labyrinth_rank: number;
  leaderboards: Array<{ name: string; value: number; state_rank: number }>;
}

export interface WsChiefGear {
  hidden: boolean;
  message?: string;
  items: Array<{
    slot: string;
    name: string;
    equipid: string;
    quality: string;
    tier: string;
    star: number;
    strength_level: number;
    score: number;
    combat: number;
    icon: string;
    gems: Array<{ slot: string; id: string }>;
  }>;
}

export interface WsTroop {
  type: string;
  tier: number;
  fire_crystal_level: number;
  troop_id: string;
  icon: string;
}

export interface WsPlayer {
  uid: number;
  chief_id: number;
  fid: number;
  nick_name: string;
  kid: number;
  power: number;
  furnace_level: number;
  base?: WsPlayerBase;
  heroes?: WsHero[];
  ranks?: WsPlayerRanks;
  chief_gear?: WsChiefGear;
  troops?: WsTroop[];
}

export function fetchPlayer(
  id: number | string,
  options?: { include?: string; wait?: number; maxAge?: number; cacheTtlMs?: number }
) {
  const extra: Record<string, string | undefined> = {
    id: String(id),
    include: options?.include,
    wait: options?.wait !== undefined ? String(options.wait) : undefined,
    max_age: options?.maxAge !== undefined ? String(options.maxAge) : undefined,
  };
  return fetchWs<WsPlayer>(
    `${BASE}?${buildQuery('player', extra)}`,
    options
  );
}

export function fetchPlayers(
  ids: (number | string)[],
  options?: { include?: string; cacheTtlMs?: number }
) {
  if (ids.length === 0 || ids.length > 50) {
    return Promise.resolve({
      ok: false,
      error: { code: 'bad_request', message: 'Provide between 1 and 50 player IDs.' },
    } as WsResponse<unknown>);
  }
  return fetchWs(
    `${BASE}?${buildQuery('players', { ids: ids.join(','), include: options?.include })}`,
    options
  );
}

// --- Player power stats ---

export interface WsPowerStat {
  value: number;
  rank: number;
}

export interface WsPlayerStats {
  ok: boolean;
  id_type: string;
  uid: number;
  chief_id: number;
  nick_name: string;
  kid: number;
  fresh: boolean;
  cached_at: number;
  age_seconds: number;
  refresh: string;
  stats: {
    troop_power?: WsPowerStat;
    building_power?: WsPowerStat;
    research_power?: WsPowerStat;
    hero_power?: WsPowerStat;
    hero_gear_power?: WsPowerStat;
    hero_total_power?: WsPowerStat;
    chief_gear_power?: WsPowerStat;
    chief_charm_power?: WsPowerStat;
    pet_power?: WsPowerStat;
    expert_power?: WsPowerStat | null;
  } | null;
}

export function fetchPlayerStats(
  id: number | string,
  options?: { wait?: number; maxAge?: number; cacheTtlMs?: number }
) {
  return fetchWs<WsPlayerStats>(
    `${BASE}?${buildQuery('player', {
      id: String(id),
      subpath: '/stats',
      wait: options?.wait !== undefined ? String(options.wait) : undefined,
      max_age: options?.maxAge !== undefined ? String(options.maxAge) : undefined,
    })}`,
    options
  );
}

// --- Alliance endpoints ---

export interface WsAlliance {
  aid: number;
  name: string;
  abbr: string;
  kid: number;
  power: number;
  count: number;
  leader_name: string;
  leader_uid: number;
  leader_chief_id: number;
  flag_url?: string;
  power_rank: number;
}

export interface WsAllianceMember {
  uid: number;
  chief_id: number;
  fid: number;
  nick_name: string;
  power: number;
  furnace_level: number;
  kills: number;
  alliance_rank: number;
  alliance_rank_label: string;
  kid: number;
  avatar_url?: string;
  last_active_at?: number;
  online?: boolean;
}

export interface WsAllianceDetail {
  alliance: WsAlliance;
  members?: WsAllianceMember[];
}

export function fetchAlliance(
  kid: number | string,
  tag: string,
  options?: { include?: string; wait?: number; cacheTtlMs?: number }
) {
  return fetchWs<WsAllianceDetail>(
    `${BASE}?${buildQuery('alliance', {
      kid: String(kid),
      tag,
      include: options?.include,
      wait: options?.wait !== undefined ? String(options.wait) : undefined,
    })}`,
    options
  );
}

// --- Usage / rate limit ---

export interface WsUsage {
  ok: boolean;
  frosty: boolean;
  minute: { limit: number; used: number; remaining: number; resets_at: string };
  daily: { limit: number; used: number; remaining: number; resets_at: string };
}

export function fetchUsage(options?: { cacheTtlMs?: number }) {
  return fetchWs<WsUsage>(`${BASE}?${buildQuery('usage', {})}`, options);
}

// --- Cache management ---

export { clearCache, getCache, setCache };

export function invalidateCacheFor(keyPrefix: string) {
  for (const key of memoryCache.keys()) {
    if (key.startsWith(keyPrefix)) memoryCache.delete(key);
  }
}
