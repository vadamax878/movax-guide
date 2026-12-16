// MOVAX GUIDE — Account Progress Analyzer page.
// Reads real player data from Whiteout Stats API via our serverless proxy.
// No manual data entry, no fake data, no API key in the frontend.

import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import { useLang } from '../i18n';
import {
  usePlayer,
  usePlayerStats,
  useStateData,
} from '../hooks/useWhiteoutStats';
import { type WsPlayer, type WsPlayerStats } from '../services/whiteout-stats';

const MAX_SNAPSHOTS = 50;

type Lang = 'ar' | 'en';

interface PlayerSearchResult {
  uid: number;
  chief_id: number;
  nick_name: string;
  kid: number;
  power: number;
  furnace_level: number;
  avatar_url?: string;
  alliance?: {
    aid: number;
    abbr: string;
    name: string;
  };
}

const COPY = {
  ar: {
    title: 'محلل تقدم الحساب', titleEn: 'Account Progress Analyzer',
    kicker: 'تحليل تلقائي', subtitle: 'تحليل تقدم حساب اللاعب بناءً على بيانات حقيقية من Whiteout Stats API.',
    searchPlaceholder: 'ابحث باسم اللاعب أو رقم حسابه…',
    searchBtn: 'بحث', searching: 'جارٍ البحث…',
    noResults: 'لا توجد نتائج.', playerNotFound: 'اللاعب غير موجود.',
    selectPlayer: 'اختر لاعبًا لعرض معلومات حسابه.',
    apiKeyMissing: 'مفتاح API غير مُضبط على الخادم. لا يمكن جلب بيانات اللاعبين.',
    apiKeyInvalid: 'مفتاح API غير صالح.',
    networkError: 'تعذر الاتصال بالخادم. يرجى المحاولة لاحقًا.',
    rateLimited: 'تجاوز عدد الطلبات المسموح. يرجى الانتظار والمحاولة لاحقًا.',
    frostyRequired: 'بعض البيانات تحتاج صلاحية Frosty.',
    playerInfo: 'معلومات اللاعب', generalInfo: 'معلومات عامة',
    state: 'المقاطعة', alliance: 'التحالف', power: 'القوة', furnaceLevel: 'مستوى المحرقة',
    vipLevel: 'المستوى الفيروسي', kills: 'القتل', office: 'المنصب',
    lastActive: 'آخر نشاط', lastLogin: 'آخر تسجيل دخول', shield: 'الدرع', burn: 'الحرق',
    notAvailable: 'غير متاح', unknown: 'غير معروف',
    powerBreakdown: 'توزيع القوة', powerAnalysis: 'تحليل القوة',
    troopPower: 'قوة الجنود', buildingPower: 'قوة المباني', researchPower: 'قوة الأبحاث',
    heroPower: 'قوة الأبطال', heroGearPower: 'قوة عتاد الأبطال', chiefGearPower: 'قوة عتاد الحاكم',
    chiefCharmPower: 'قوة التمائم', petPower: 'قوة الحيوانات', expertPower: 'قوة الخبراء',
    noPowerData: 'لا توجد بيانات قوة متاحة لهذا اللاعب.',
    analysis: 'التحليل', accountLevel: 'مستوى تقدم الحساب',
    strengths: 'نقاط القوة', weaknesses: 'الجوانب التي تحتاج تطوير', priorities: 'أولويات التطوير المقترحة',
    comparison: 'مقارنة بالمقاطعة', stateAverage: 'متوسط المقاطعة', yourValue: 'قيمتك',
    noComparisonData: 'لا توجد بيانات مقارنة متاحة.',
    progressTracking: 'تتبع التقدم', snapshotHistory: 'سجل اللقطات',
    takeSnapshot: 'أخذ لقطة الآن', snapshotSaved: 'تم حفظ اللقطة', noSnapshots: 'لا توجد لقطات محفوظة بعد.',
    snapshotNote: 'اللقطات محفوظة على جهازك فقط عبر localStorage. تبدأ من تاريخ تفعيل الميزة.',
    lastSnapshot: 'آخر لقطة', powerChange: 'تغير القوة', furnaceChange: 'تغير المحرقة',
    rankChange: 'تغير الترتيب', viewSnapshot: 'عرض التفاصيل', deleteSnapshot: 'حذف',
    openCalculator: 'فتح حاسبة التطوير', calculatorNote: 'خطط لترقياتك بناءً على مستوى حسابك الحالي.',
    stateRanks: 'ترتيب اللاعبين في المقاطعة', noRanksData: 'لا توجد بيانات ترتيب متاحة.',
    rankLabel: 'الترتيب', rankValue: 'القيمة',
  },
  en: {
    title: 'Account Progress Analyzer', titleEn: 'محلل تقدم الحساب',
    kicker: 'Automatic Analysis', subtitle: 'Analyze player account progress based on real data from Whiteout Stats API.',
    searchPlaceholder: 'Search by player name or account ID…',
    searchBtn: 'Search', searching: 'Searching…',
    noResults: 'No results.', playerNotFound: 'Player not found.',
    selectPlayer: 'Select a player to view their account information.',
    apiKeyMissing: 'API key is not configured on the server. Cannot fetch player data.',
    apiKeyInvalid: 'Invalid API key.',
    networkError: 'Cannot connect to the server. Please try again later.',
    rateLimited: 'Rate limit exceeded. Please wait and try again later.',
    frostyRequired: 'Some data requires Frosty permission.',
    playerInfo: 'Player Information', generalInfo: 'General Information',
    state: 'State', alliance: 'Alliance', power: 'Power', furnaceLevel: 'Furnace Level',
    vipLevel: 'VIP Level', kills: 'Kills', office: 'Office',
    lastActive: 'Last Active', lastLogin: 'Last Login', shield: 'Shield', burn: 'Burn',
    notAvailable: 'Not Available', unknown: 'Unknown',
    powerBreakdown: 'Power Breakdown', powerAnalysis: 'Power Analysis',
    troopPower: 'Troop Power', buildingPower: 'Building Power', researchPower: 'Research Power',
    heroPower: 'Hero Power', heroGearPower: 'Hero Gear Power', chiefGearPower: 'Chief Gear Power',
    chiefCharmPower: 'Chief Charm Power', petPower: 'Pet Power', expertPower: 'Expert Power',
    noPowerData: 'No power data available for this player.',
    analysis: 'Analysis', accountLevel: 'Account Progress Level',
    strengths: 'Strengths', weaknesses: 'Areas for Improvement', priorities: 'Suggested Development Priorities',
    comparison: 'State Comparison', stateAverage: 'State Average', yourValue: 'Your Value',
    noComparisonData: 'No comparison data available.',
    progressTracking: 'Progress Tracking', snapshotHistory: 'Snapshot History',
    takeSnapshot: 'Take Snapshot Now', snapshotSaved: 'Snapshot saved', noSnapshots: 'No snapshots saved yet.',
    snapshotNote: 'Snapshots are stored on your device only via localStorage. They start from when the feature is enabled.',
    lastSnapshot: 'Last Snapshot', powerChange: 'Power Change', furnaceChange: 'Furnace Change',
    rankChange: 'Rank Change', viewSnapshot: 'View Details', deleteSnapshot: 'Delete',
    openCalculator: 'Open Upgrade Calculator', calculatorNote: 'Plan your upgrades based on your current account level.',
    stateRanks: 'State Player Rankings', noRanksData: 'No ranking data available.',
    rankLabel: 'Rank', rankValue: 'Value',
  },
} as const;

function formatNumber(n: number | null | undefined): string {
  if (n == null) return '—';
  return n.toLocaleString();
}

function formatDate(ts: number | null | undefined, lang: Lang): string {
  if (!ts) return '—';
  try {
    const d = new Date(ts * 1000);
    return lang === 'ar'
      ? d.toLocaleDateString('ar-SA', { year: 'numeric', month: 'short', day: 'numeric' })
      : d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  } catch {
    return '—';
  }
}

function getPowerBreakdown(stats: WsPlayerStats | null): Array<{ key: string; labelKey: string; value: number | null; rank: number | null }> {
  if (!stats?.stats) return [];
  const s = stats.stats;
  return [
    { key: 'troop_power', labelKey: 'troopPower', value: s.troop_power?.value ?? null, rank: s.troop_power?.rank ?? null },
    { key: 'building_power', labelKey: 'buildingPower', value: s.building_power?.value ?? null, rank: s.building_power?.rank ?? null },
    { key: 'research_power', labelKey: 'researchPower', value: s.research_power?.value ?? null, rank: s.research_power?.rank ?? null },
    { key: 'hero_power', labelKey: 'heroPower', value: s.hero_power?.value ?? null, rank: s.hero_power?.rank ?? null },
    { key: 'hero_gear_power', labelKey: 'heroGearPower', value: s.hero_gear_power?.value ?? null, rank: s.hero_gear_power?.rank ?? null },
    { key: 'chief_gear_power', labelKey: 'chiefGearPower', value: s.chief_gear_power?.value ?? null, rank: s.chief_gear_power?.rank ?? null },
    { key: 'chief_charm_power', labelKey: 'chiefCharmPower', value: s.chief_charm_power?.value ?? null, rank: s.chief_charm_power?.rank ?? null },
    { key: 'pet_power', labelKey: 'petPower', value: s.pet_power?.value ?? null, rank: s.pet_power?.rank ?? null },
    { key: 'expert_power', labelKey: 'expertPower', value: s.expert_power?.value ?? null, rank: s.expert_power?.rank ?? null },
  ].filter((item) => item.value !== null || item.rank !== null);
}

function analyzeAccount(player: WsPlayer, stats: WsPlayerStats | null, lang: Lang) {
  const c = COPY[lang] as Record<string, string>;
  const breakdown = getPowerBreakdown(stats);
  const totalPower = player.power || 0;
  const availableStats = breakdown.filter((b) => b.value !== null);

  let level = 'beginner';
  let levelLabel = lang === 'ar' ? 'مبتدئ' : 'Beginner';
  if (totalPower > 500_000_000 || player.furnace_level >= 30) {
    level = 'advanced';
    levelLabel = lang === 'ar' ? 'متقدم' : 'Advanced';
  } else if (totalPower > 100_000_000 || player.furnace_level >= 25) {
    level = 'intermediate';
    levelLabel = lang === 'ar' ? 'متوسط' : 'Intermediate';
  }

  const strengths: string[] = [];
  const weaknesses: string[] = [];
  const priorities: string[] = [];

  for (const b of breakdown) {
    if (b.value && b.value > totalPower * 0.15) {
      strengths.push(c[b.labelKey]);
    }
  }
  if (strengths.length === 0 && availableStats.length > 0) {
    const top = availableStats.reduce((a, b) => (a.value || 0) > (b.value || 0) ? a : b);
    strengths.push(c[top.labelKey]);
  }

  for (const b of breakdown) {
    if (b.value === null || b.value === 0) {
      weaknesses.push(`${c[b.labelKey]} (${c.notAvailable})`);
    }
  }

  if (player.furnace_level < 25) priorities.push(c.furnaceLevel);
  const hasTroop = breakdown.find((b) => b.key === 'troop_power');
  if (!hasTroop || (hasTroop.value && hasTroop.value < totalPower * 0.2)) priorities.push(c.troopPower);
  const hasResearch = breakdown.find((b) => b.key === 'research_power');
  if (!hasResearch || (hasResearch.value && hasResearch.value < totalPower * 0.15)) priorities.push(c.researchPower);
  if (priorities.length === 0) priorities.push(c.calculatorNote);

  return { level, levelLabel, breakdown, strengths, weaknesses, priorities, totalPower };
}

export default function AccountProgressAnalyzer() {
  const { lang, t } = useLang();
  const ar = lang === 'ar';
  const c = COPY[lang] as Record<string, string>;
  const [searchParams] = useSearchParams();
  const initialQuery = searchParams.get('q') ?? '';

  const [query, setQuery] = useState(initialQuery);
  const [searchResults, setSearchResults] = useState<PlayerSearchResult[]>([]);
  const [selectedPlayer, setSelectedPlayer] = useState<WsPlayer | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isSearching, setIsSearching] = useState(false);
  const [snapshots, setSnapshots] = useState<Array<{ id: string; timestamp: number; player: WsPlayer; stats: WsPlayerStats | null }>>([]);

  const defaultStateId = ((import.meta as { env?: { WHITEOUT_STATS_STATE_ID?: string } }).env?.WHITEOUT_STATS_STATE_ID ?? '4701');
  useStateData(defaultStateId, { cacheTtlMs: 300_000 });

  const { data: playerData } = usePlayer(
    selectedPlayer?.chief_id?.toString() ?? '',
    { include: 'base,heroes,ranks,chief_gear,troops' }
  );
  const { data: statsData } = usePlayerStats(
    selectedPlayer?.chief_id?.toString() ?? '',
    { wait: 10 }
  );

  useEffect(() => {
    try {
      const stored = localStorage.getItem('movax-snapshots');
      if (stored) {
        const parsed = JSON.parse(stored);
        setSnapshots(Array.isArray(parsed) ? parsed : []);
      }
    } catch { /* ignore */ }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem('movax-snapshots', JSON.stringify(snapshots));
    } catch { /* ignore */ }
  }, [snapshots]);

  const handleSearch = useCallback(async () => {
    const q = query.trim();
    if (!q) return;
    setIsSearching(true);
    setSearchError(null);
    setSearchResults([]);
    setSelectedPlayer(null);

    try {
      if (/^\d+$/.test(q)) {
        const response = await fetch(`/api/stats?resource=player&id=${q}&include=base`);
        if (!response.ok) {
          setSearchError(c.networkError);
          setIsSearching(false);
          return;
        }
        const data = await response.json();
        if (data.ok && data.player) {
          const p = data.player as PlayerSearchResult;
          setSearchResults([{
            uid: p.uid, chief_id: p.chief_id, nick_name: p.nick_name,
            kid: p.kid, power: p.power, furnace_level: p.furnace_level,
            avatar_url: p.avatar_url, alliance: p.alliance,
          }]);
        } else {
          setSearchError(c.playerNotFound);
        }
      } else {
        const stateRes = await fetch(`/api/stats?resource=state&kid=${defaultStateId}&subpath=/ranks&limit=100`);
        if (!stateRes.ok) {
          setSearchError(c.networkError);
          setIsSearching(false);
          return;
        }
        const stateData = await stateRes.json();
        if (stateData.ok && stateData.rankings) {
          const matches = (stateData.rankings as Array<{ nick_name: string; uid: number; chief_id: number; power: number; furnace_level: number }>)
            .filter((p) => p.nick_name.toLowerCase().includes(q.toLowerCase()))
            .slice(0, 10)
            .map((p) => ({
              uid: p.uid, chief_id: p.chief_id, nick_name: p.nick_name,
              kid: Number(defaultStateId), power: p.power, furnace_level: p.furnace_level,
            }));
          setSearchResults(matches);
          if (matches.length === 0) setSearchError(c.noResults);
        } else {
          setSearchError(c.noResults);
        }
      }
    } catch {
      setSearchError(c.networkError);
    } finally {
      setIsSearching(false);
    }
  }, [query, c, defaultStateId]);

  useEffect(() => {
    const debounce = setTimeout(handleSearch, 500);
    return () => clearTimeout(debounce);
  }, [query, handleSearch]);

  const player = playerData ?? selectedPlayer ?? null;
  const stats = statsData ?? null;
  const analysis = player ? analyzeAccount(player, stats, lang) : null;

  const handleSelectPlayer = (result: PlayerSearchResult) => {
    setSearchResults([]);
    setQuery(result.nick_name);
    setSelectedPlayer({
      uid: result.uid, chief_id: result.chief_id, fid: result.uid, nick_name: result.nick_name,
      kid: result.kid, power: result.power, furnace_level: result.furnace_level,
    });
  };

  const handleTakeSnapshot = useCallback(() => {
    if (!player) return;
    const snapshot = {
      id: `${Date.now()}`,
      timestamp: Date.now(),
      player,
      stats,
    };
    const next = [snapshot, ...snapshots].slice(0, MAX_SNAPSHOTS);
    setSnapshots(next);
  }, [player, stats, snapshots]);

  const handleDeleteSnapshot = (id: string) => {
    setSnapshots(snapshots.filter((s) => s.id !== id));
  };

  return (
    <Layout>
      <nav className="container mx-auto px-4 md:px-8 mb-4 flex items-center gap-1 text-white/40 text-xs sm:text-sm">
        <Link to="/" className="hover:text-white transition-colors">{t('home')}</Link>
        <span aria-hidden>/</span>
        <span className="text-amber-500 font-medium">{c.title}</span>
      </nav>

      <section className="glass-3d p-6 md:p-10 rounded-[24px] mb-8">
        <div className="flex flex-col md:flex-row items-start md:items-center gap-4 mb-6">
          <div>
            <span className="text-[#7FB0BE] text-xs font-bold uppercase tracking-wider mb-1 block">{c.kicker}</span>
            <h1 className="font-heading font-bold text-2xl md:text-3xl text-white">{c.title}</h1>
            <p className="text-[#929EAD] text-sm mt-1">{c.subtitle}</p>
          </div>
          <div className="ml-auto md:ml-0 w-full md:w-auto flex flex-col sm:flex-row gap-2">
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={c.searchPlaceholder}
              className="w-full ps-8 pe-3 py-2.5 bg-[#101722] border border-white/10 rounded-xl text-sm text-white placeholder:text-[#68788c] focus:outline-none focus:border-[#D6AE63]/70"
            />
            <button
              type="button"
              onClick={handleSearch}
              disabled={isSearching}
              className="px-5 py-2.5 bg-[#D6AE63] text-black font-bold rounded-xl hover:bg-[#EAD9A8] transition-colors disabled:opacity-50"
            >
              {isSearching ? c.searching : c.searchBtn}
            </button>
          </div>
        </div>

        {searchError && (
          <div className="mb-4 p-3 rounded-xl bg-[#5B2A2A]/30 border border-[#8B3A3A]/50 text-[#F4A3A3] text-sm">
            {searchError}
          </div>
        )}

        {isSearching && <p className="text-[#929EAD] text-sm mb-4">{c.searching}</p>}

        {searchResults.length > 0 && (
          <div className="mb-6">
            <h3 className="font-bold text-white text-sm mb-3">{c.selectPlayer}</h3>
            <div className="space-y-2">
              {searchResults.map((r) => (
                <button
                  key={r.chief_id}
                  onClick={() => handleSelectPlayer(r)}
                  className="w-full flex items-center justify-between gap-3 bg-[#101722] border border-white/5 rounded-xl px-4 py-3 hover:border-[#D6AE63]/40 transition-colors text-left"
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white truncate">{r.nick_name}</span>
                      <span className="text-[10px] text-[#7FB0BE] bg-white/10 px-2 py-0.5 rounded">ID {r.chief_id}</span>
                    </div>
                    <div className="text-[11px] text-[#929EAD] mt-0.5">
                      {formatNumber(r.power)} {c.power} · Furnace {r.furnace_level}
                    </div>
                  </div>
                  <span className="text-[11px] text-[#D6AE63] font-semibold">
                    {ar ? 'اختيار' : 'Select'}
                  </span>
                </button>
              ))}
            </div>
          </div>
        )}

        {player && (
          <>
            <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-4 mb-6">
              <div className="col-span-1 md:col-span-2 lg:col-span-3 bg-[#101722] border border-white/5 rounded-2xl p-5">
                <h3 className="font-bold text-white text-lg mb-4">{c.playerInfo}</h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 rounded-full bg-[#151F2D] border border-white/10 flex items-center justify-center text-2xl">
                      {player.base?.avatar_url ? <img src={player.base?.avatar_url} alt="" className="w-full h-full rounded-full object-cover" /> : '👤'}
                    </div>
                    <div>
                      <div className="font-bold text-white">{player.nick_name}</div>
                      <div className="text-[11px] text-[#929EAD]">Chief ID: {player.chief_id} · State {player.kid}</div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 md:grid-cols-4 gap-3 pt-4">
                    <div className="bg-[#151F2D]/50 rounded-xl p-3">
                      <div className="text-[10px] text-[#7FB0BE] uppercase tracking-wider">{c.power}</div>
                      <div className="font-bold text-white">{formatNumber(player.power)}</div>
                    </div>
                    <div className="bg-[#151F2D]/50 rounded-xl p-3">
                      <div className="text-[10px] text-[#7FB0BE] uppercase tracking-wider">{c.furnaceLevel}</div>
                      <div className="font-bold text-white">{player.furnace_level}</div>
                    </div>
                    <div className="bg-[#151F2D]/50 rounded-xl p-3">
                      <div className="text-[10px] text-[#7FB0BE] uppercase tracking-wider">{c.vipLevel}</div>
                      <div className="font-bold text-white">{player.base?.vip ?? renderMissing(c.notAvailable)}</div>
                    </div>
                    <div className="bg-[#151F2D]/50 rounded-xl p-3">
                      <div className="text-[10px] text-[#7FB0BE] uppercase tracking-wider">{c.state}</div>
                      <div className="font-bold text-white">#{player.kid}</div>
                    </div>
                  </div>
                  {player.base?.alliance && (
                    <div className="mt-4 pt-4 border-t border-white/5">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-[#7FB0BE] uppercase tracking-wider">{c.alliance}</span>
                        <span className="font-bold text-white">{player.base?.alliance.name}</span>
                        <span className="text-[11px] text-[#929EAD]">({player.base?.alliance.abbr})</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="bg-[#101722] border border-white/5 rounded-2xl p-5">
                <h3 className="font-bold text-white text-lg mb-4">{c.analysis}</h3>
                {analysis ? (
                  <div className="space-y-4">
                    <div className="bg-[#151F2D]/50 rounded-xl p-3 border-l-2 border-[#D6AE63]">
                      <div className="text-[10px] text-[#7FB0BE] uppercase tracking-wider">{c.accountLevel}</div>
                      <div className="font-bold text-white">{analysis.levelLabel}</div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#7FB0BE] uppercase tracking-wider mb-2">{c.strengths}</div>
                      <div className="text-sm text-[#4ADE80] space-y-1">
                        {analysis.strengths.map((s, i) => (
                          <div key={i} className="flex items-center gap-1">
                            <span className="text-[#4ADE80]">✓</span>{s}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#7FB0BE] uppercase tracking-wider mb-2">{c.weaknesses}</div>
                      <div className="text-sm text-[#F4A3A3] space-y-1">
                        {analysis.weaknesses.map((s, i) => (
                          <div key={i} className="flex items-center gap-1">
                            <span className="text-[#F4A3A3]">⚠</span>{s}
                          </div>
                        ))}
                      </div>
                    </div>
                    <div>
                      <div className="text-[10px] text-[#7FB0BE] uppercase tracking-wider mb-2">{c.priorities}</div>
                      <div className="text-sm text-[#EAD9A8] space-y-1">
                        {analysis.priorities.map((s, i) => (
                          <div key={i} className="flex items-center gap-1">
                            <span className="text-[#EAD9A8]">▸</span>{s}
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  <p className="text-[#929EAD] text-sm">{c.selectPlayer}</p>
                )}
              </div>
            </div>

            {analysis && analysis.breakdown.length > 0 && (
              <div className="mb-6">
                <h3 className="font-bold text-white text-lg mb-3">{c.powerBreakdown}</h3>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
                  {analysis.breakdown.map((b) => (
                    <div key={b.key} className="bg-[#151F2D]/50 border border-white/5 rounded-xl p-3">
                      <div className="text-[10px] text-[#7FB0BE] uppercase tracking-wider mb-1">{c[b.labelKey]}</div>
                      <div className="font-bold text-white">{formatNumber(b.value)}</div>
                      {b.rank !== null && (
                        <div className="text-[10px] text-[#929EAD] mt-0.5">#{b.rank}</div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="mb-6">
              <h3 className="font-bold text-white text-lg mb-3">{c.progressTracking}</h3>
              <div className="flex items-center justify-between gap-3 mb-3">
                <button
                  type="button"
                  onClick={handleTakeSnapshot}
                  disabled={!player}
                  className="px-4 py-2 bg-[#101722] border border-white/10 rounded-xl text-sm text-white hover:border-[#D6AE63]/50 transition-colors disabled:opacity-50"
                >
                  {c.takeSnapshot}
                </button>
                <p className="text-[11px] text-[#68788c]">{c.snapshotNote}</p>
              </div>
              {snapshots.length === 0 ? (
                <p className="text-[#929EAD] text-sm">{c.noSnapshots}</p>
              ) : (
                <div className="space-y-2">
                  {snapshots.map((s) => (
                    <div key={s.id} className="bg-[#151F2D]/50 border border-white/5 rounded-xl p-3">
                      <div className="flex items-center justify-between mb-2">
                        <div className="font-bold text-white text-sm">{formatDate(s.timestamp, lang)}</div>
                        <button
                          type="button"
                          onClick={() => handleDeleteSnapshot(s.id)}
                          className="text-[10px] text-[#F4A3A3] hover:underline"
                        >
                          {c.deleteSnapshot}
                        </button>
                      </div>
                      <div className="text-sm text-[#B9C4D1] space-y-1">
                        <div className="flex justify-between">
                          <span>{c.power}</span>
                          <span className="text-[#929EAD]">{formatNumber(s.player.power)}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>{c.furnaceLevel}</span>
                          <span className="text-[#929EAD]">{s.player.furnace_level}</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="bg-[#151F2D]/50 border border-white/5 rounded-2xl p-4 mb-6">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🧮</span>
                <div>
                  <div className="font-bold text-white">{c.openCalculator}</div>
                  <div className="text-[11px] text-[#929EAD]">{c.calculatorNote}</div>
                </div>
                <div className="ml-auto">
                  <Link to="/calculator" className="px-4 py-2 bg-[#D6AE63] text-black font-bold rounded-xl hover:bg-[#EAD9A8] transition-colors">
                    {c.openCalculator}
                  </Link>
                </div>
              </div>
            </div>
          </>
        )}

        {!player && !searchResults.length && !searchError && (
          <div className="text-center py-12">
            <p className="text-[#929EAD] text-lg">{c.selectPlayer}</p>
          </div>
        )}
      </section>
    </Layout>
  );
}

function renderMissing(label: string) {
  return <span className="text-[#68788c] text-xs">{label}</span>;
}
