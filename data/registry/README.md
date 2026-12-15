# MOVAX GUIDE — Encyclopedia Registry

Central, versioned data layer for the encyclopedia. **Additive only**: existing
site data in `src/data/*.ts` is untouched by this layer; the registry seeds from
it read-only and grows via reviewed candidates.

## Files

| File | Purpose |
|---|---|
| `entities.json` | Stable identities (`uid`) for every entity. Sections: heroes, events, generations, pets, buildings, research, troops, chiefGear, chiefCharms, heroGear, experts, items, shops, formations (later sections start empty but schema-ready). |
| `names.ar.json` | **Single source of truth for Arabic names.** Every entity links by `uid`; English name is a separate field. Statuses: `official` (verified vs official Arabic source) · `existing-unverified` (already used on site, pending verification) · `needs-review` · `rejected`. **Never invent names.** |
| `facts.json` | Numeric/structural facts only, each with provenance. Opinions/strategies are never stored here. |
| `sources.json` | Source registry: access mode, robots policy, last check, status. |
| `changelog.jsonl` | Append-only audit log (one JSON object per line). |
| `queue/candidates-*.json` | Collector output awaiting review (never auto-applied). |
| `queue/decisions.json` | Review decisions exported from the admin dashboard. |
| `queue/failures.json` | Collection failures (source down, parse error). A failure never touches approved data. |
| `backups/` | Timestamped registry snapshots taken before every merge (local, git-ignored; git history is the permanent rollback). |
| `cache/` | Collector caches (git-ignored). |

## Provenance model (per fact / per name)

```json
{ "sourceId": "wsd | official-wiki | wsco | wostools | movax-existing",
  "sourceUrl": "https://…",
  "retrievedAt": "ISO", "sourceUpdatedAt": "ISO|null",
  "confidence": "high|medium|low",
  "status": "confirmed|needs-review|conflicting" }
```

Conflicting claims are stored in parallel — never auto-resolved, never
published as confirmed fact.

## Workflow

```bash
npm run collect            # JSON collector (+ wiki collector) -> queue candidates
npm run admin              # dev-only review dashboard -> export decisions.json
npm run apply:candidates   # backup -> merge approved decisions -> changelog
npm run verify:encyclopedia# integrity checks (uids, names, images, links)
```

## Guarantees

- No collector overwrites approved (`official`/`confirmed`) data.
- Every merge backs up the registry first and appends to `changelog.jsonl`.
- Any version can be restored from git history or `backups/`.
- Absence of a fact means "not yet collected", never "does not exist".
