// MOVAX GUIDE — Whiteout Stats API serverless proxy.
// All calls to https://api.whiteoutstats.com/v1 go through here so the API key
// never reaches the browser or GitHub. Only explicitly allowed paths are proxied.
// Environment variable required: WHITEOUT_STATS_API_KEY (set in Vercel project settings).

import type { VercelRequest, VercelResponse } from '@vercel/node';

const API_BASE = 'https://api.whiteoutstats.com/v1';

const API_KEY = process.env.WHITEOUT_STATS_API_KEY;

// Allowed resource types (whitelist to prevent open proxy).
const ALLOWED_RESOURCES = new Set(['state', 'player', 'players', 'alliance', 'usage']);

// Allowed sub-paths for state resource.
const ALLOWED_STATE_SUBPATHS = new Set([
  '',
  '/ranks',
  '/events',
  '/svs',
  '/svs/scores',
  '/svs/history',
  '/svs/ranks',
  '/facilities',
]);

// Allowed sub-paths for player resource.
const ALLOWED_PLAYER_SUBPATHS = new Set(['', '/stats']);

function json(res: VercelResponse, status: number, body: unknown) {
  res.status(status).setHeader('Content-Type', 'application/json').end(JSON.stringify(body));
}

function errorResponse(res: VercelResponse, status: number, code: string, message: string, details?: unknown) {
  json(res, status, { ok: false, error: { code, message, details } });
}

function isNumericId(value: string | undefined): value is string {
  return value !== undefined && /^\d+$/.test(value);
}

function isValidAllianceTag(tag: string | undefined): tag is string {
  return tag !== undefined && /^[A-Za-z0-9_-]{1,20}$/.test(tag);
}

async function proxyToWhiteout(
  path: string,
  query: string,
  res: VercelResponse
) {
  if (!API_KEY) {
    return errorResponse(res, 500, 'server_not_configured', 'API key is not configured on the server.');
  }

  const url = `${API_BASE}${path}${query ? '?' + query : ''}`;

  try {
    const response = await fetch(url, {
      headers: {
        Authorization: `Bearer ${API_KEY}`,
      },
      signal: AbortSignal.timeout(30000),
    });

    // Forward relevant rate-limit headers to the client.
    const rateHeaders: Record<string, string> = {};
    for (const [key, value] of response.headers.entries()) {
      if (key.startsWith('x-ratelimit') || key.startsWith('x-free-followup') || key === 'retry-after') {
        rateHeaders[key] = value;
      }
    }

    const contentType = response.headers.get('content-type') ?? 'application/json';
    res.status(response.status).setHeader('Content-Type', contentType);
    for (const [key, value] of Object.entries(rateHeaders)) {
      res.setHeader(key, value);
    }

    if (contentType.includes('application/json')) {
      const data = await response.json();
      res.end(JSON.stringify(data));
    } else {
      const text = await response.text();
      res.end(text);
    }
  } catch (err: unknown) {
    if (err instanceof Error && err.name === 'AbortError') {
      return errorResponse(res, 504, 'upstream_timeout', 'Upstream API request timed out.');
    }
    return errorResponse(res, 502, 'upstream_error', 'Failed to reach upstream API.', err instanceof Error ? err.message : String(err));
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  const { method } = req;

  if (method !== 'GET') {
    return errorResponse(res, 405, 'method_not_allowed', 'Only GET is allowed.');
  }

  const parsedUrl = new URL(req.url ?? '', `https://${req.headers.host}`);
  const params = parsedUrl.searchParams;

  const resource = params.get('resource');
  if (!resource || !ALLOWED_RESOURCES.has(resource)) {
    return errorResponse(res, 400, 'bad_request', 'Missing or invalid resource parameter. Allowed: state, player, players, alliance, usage.');
  }

  let upstreamPath: string | null = null;

  if (resource === 'state') {
    const kid = params.get('kid');
    if (!isNumericId(kid)) {
      return errorResponse(res, 400, 'bad_request', 'State ID (kid) is required and must be numeric.');
    }
    const subpath = params.get('subpath') ?? '';
    if (!ALLOWED_STATE_SUBPATHS.has(subpath)) {
      return errorResponse(res, 403, 'path_not_allowed', `State subpath not allowed: ${subpath}.`);
    }
    upstreamPath = `/states/${kid}${subpath}`;
  } else if (resource === 'player') {
    const id = params.get('id');
    if (!isNumericId(id)) {
      return errorResponse(res, 400, 'bad_request', 'Player ID is required and must be numeric.');
    }
    const subpath = params.get('subpath') ?? '';
    if (!ALLOWED_PLAYER_SUBPATHS.has(subpath)) {
      return errorResponse(res, 403, 'path_not_allowed', `Player subpath not allowed: ${subpath}.`);
    }
    upstreamPath = `/players/${id}${subpath}`;
  } else if (resource === 'players') {
    const ids = params.get('ids');
    if (!ids) {
      return errorResponse(res, 400, 'bad_request', 'ids parameter is required for multiple players (comma-separated, max 50).');
    }
    const idList = ids.split(',').map((s) => s.trim()).filter(Boolean);
    if (idList.length === 0 || idList.length > 50) {
      return errorResponse(res, 400, 'bad_request', 'Provide between 1 and 50 player IDs.');
    }
    if (!idList.every(isNumericId)) {
      return errorResponse(res, 400, 'bad_request', 'All player IDs must be numeric.');
    }
    upstreamPath = '/players';
  } else if (resource === 'alliance') {
    const kid = params.get('kid');
    const tag = params.get('tag');
    if (!isNumericId(kid)) {
      return errorResponse(res, 400, 'bad_request', 'State ID (kid) is required and must be numeric.');
    }
    if (!isValidAllianceTag(tag)) {
      return errorResponse(res, 400, 'bad_request', 'Alliance tag is required (1-20 alphanumeric characters, hyphens, underscores).');
    }
    upstreamPath = `/alliances/${kid}/${tag}`;
  } else if (resource === 'usage') {
    upstreamPath = '/usage';
  }

  // Build upstream query string from relevant params, excluding our routing params.
  const routingParams = new Set(['resource', 'kid', 'subpath', 'id', 'ids', 'tag', 'aid']);
  const upstreamParams: Record<string, string> = {};
  for (const [key, value] of params.entries()) {
    if (!routingParams.has(key)) {
      upstreamParams[key] = value;
    }
  }
  const queryString = Object.entries(upstreamParams)
    .map(([k, v]) => `${encodeURIComponent(k)}=${encodeURIComponent(v)}`)
    .join('&');

  await proxyToWhiteout(upstreamPath!, queryString, res);
}
