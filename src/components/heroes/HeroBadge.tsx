import { Hero } from '../../types';

const HERO_COLORS: Record<string, string> = {
  jeronimo: 'from-amber-400 to-amber-700',
  natalia: 'from-emerald-400 to-emerald-700',
  molly: 'from-cyan-400 to-cyan-700',
  zinman: 'from-indigo-400 to-indigo-700',
  jasser: 'from-rose-400 to-rose-700',
  'seo-yoon': 'from-orange-400 to-orange-700',
  bahiti: 'from-violet-400 to-violet-700',
  eugene: 'from-green-400 to-green-700',
  gina: 'from-blue-400 to-blue-700',
  jessie: 'from-fuchsia-400 to-fuchsia-700',
  patrick: 'from-pink-400 to-pink-700',
  sergey: 'from-slate-400 to-slate-700',
  smith: 'from-stone-400 to-stone-700',
  cloris: 'from-lime-400 to-lime-700',
  'ling-xue': 'from-cyan-400 to-cyan-700',
  'lumak-bokan': 'from-green-400 to-green-700',
  charlie: 'from-gray-400 to-gray-700',
  flint: 'from-amber-400 to-amber-700',
  alonso: 'from-rose-400 to-rose-700',
  philly: 'from-emerald-400 to-emerald-700',
  logan: 'from-amber-400 to-amber-700',
  mia: 'from-indigo-400 to-indigo-700',
  greg: 'from-violet-400 to-violet-700',
  aurora: 'from-fuchsia-400 to-fuchsia-700',
  balor: 'from-rose-400 to-rose-700',
  luca: 'from-orange-400 to-orange-700',
  jordan: 'from-indigo-400 to-indigo-700',
  aisha: 'from-emerald-400 to-emerald-700',
  nikola: 'from-slate-400 to-slate-700',
  eleanor: 'from-pink-400 to-pink-700',
  aiden: 'from-blue-400 to-blue-700',
  bertha: 'from-stone-400 to-stone-700',
  aisling: 'from-violet-400 to-violet-700',
  ursar: 'from-emerald-400 to-emerald-700',
  seigel: 'from-slate-400 to-slate-700',
  hank: 'from-orange-400 to-orange-700',
  viveca: 'from-pink-400 to-pink-700',
  estrella: 'from-fuchsia-400 to-fuchsia-700',
  cara: 'from-indigo-400 to-indigo-700',
  dominic: 'from-slate-400 to-slate-700',
  elif: 'from-emerald-400 to-emerald-700',
  vulcanus: 'from-amber-400 to-amber-700',
  gisela: 'from-rose-400 to-rose-700',
  flora: 'from-green-400 to-green-700',
  ligeia: 'from-indigo-400 to-indigo-700',
  hervor: 'from-pink-400 to-pink-700',
  karol: 'from-stone-400 to-stone-700',
  rufus: 'from-orange-400 to-orange-700',
  eleonora: 'from-fuchsia-400 to-fuchsia-700',
  lloyd: 'from-blue-400 to-blue-700',
  blanchette: 'from-cyan-400 to-cyan-700',
  gregory: 'from-violet-400 to-violet-700',
  freya: 'from-emerald-400 to-emerald-700',
  xura: 'from-fuchsia-400 to-fuchsia-700',
  magnus: 'from-indigo-400 to-indigo-700',
  fred: 'from-orange-400 to-orange-700',
  hendrik: 'from-amber-400 to-amber-700',
  gatot: 'from-emerald-400 to-emerald-700',
  sonya: 'from-rose-400 to-rose-700',
  bradley: 'from-blue-400 to-blue-700',
  edith: 'from-pink-400 to-pink-700',
  gordon: 'from-stone-400 to-stone-700',
  wayne: 'from-indigo-400 to-indigo-700',
  renee: 'from-emerald-400 to-emerald-700',
  'wu-ming': 'from-violet-400 to-violet-700',
  gwen: 'from-pink-400 to-pink-700',
  hector: 'from-amber-400 to-amber-700',
  norah: 'from-cyan-400 to-cyan-700',
  ahmose: 'from-orange-400 to-orange-700',
  lynn: 'from-emerald-400 to-emerald-700',
  reina: 'from-pink-400 to-pink-700',
};

const HERO_INITIALS: Record<string, string> = {
  jeronimo: 'ج', natalia: 'ن', molly: 'م', zinman: 'ز',
  jasser: 'ج', 'seo-yoon': 'س', bahiti: 'ب', eugene: 'ي',
  gina: 'ج', jessie: 'ج', patrick: 'ب', sergey: 'س', smith: 'س',
  cloris: 'ك', 'ling-xue': 'ل', 'lumak-bokan': 'ل', charlie: 'ت',
  flint: 'ف', alonso: 'أ', philly: 'ف',
  logan: 'ل', mia: 'م', greg: 'ج',
  aurora: 'أ', balor: 'ب', luca: 'ل',
  jordan: 'ج', aisha: 'ع', nikola: 'ن',
  eleanor: 'إ', aiden: 'أ', bertha: 'ب',
  aisling: 'أ', ursar: 'أ', seigel: 'س',
  hank: 'ه', viveca: 'ف', estrella: 'إ',
  cara: 'ك', dominic: 'د', elif: 'إ',
  vulcanus: 'ف', gisela: 'ج', flora: 'ف',
  ligeia: 'ل', hervor: 'ه', karol: 'ك',
  rufus: 'ر', eleonora: 'إ', lloyd: 'ل',
  blanchette: 'ب', gregory: 'ج', freya: 'ف',
  xura: 'كس', magnus: 'م', fred: 'ف',
  hendrik: 'ه', gatot: 'غ', sonya: 'س',
  bradley: 'ب', edith: 'إ', gordon: 'ج',
  wayne: 'و', renee: 'ر', 'wu-ming': 'و',
  gwen: 'غ', hector: 'ه', norah: 'ن',
  ahmose: 'أ', lynn: 'ل', reina: 'ر',
};

export default function HeroBadge({ hero }: { hero: Hero }) {
  const initial = HERO_INITIALS[hero.id] ?? hero.name.charAt(0);
  const gradient = HERO_COLORS[hero.id] ?? 'from-gray-500 to-gray-800';

  return (
    <div className="relative aspect-square w-full rounded-xl overflow-hidden group">
      <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-15`} />
      <div className="relative z-10 flex flex-col items-center justify-center h-full">
        <div className="w-20 h-20 rounded-full bg-white/10 flex items-center justify-center border border-white/20 shadow-lg shadow-black/40">
          <span className="text-[32px] font-bold text-white drop-shadow-md">{initial}</span>
        </div>
        <span className="mt-3 text-[10px] text-white/70 font-medium tracking-tight text-center leading-tight">
          {hero.name}
        </span>
      </div>
    </div>
  );
}
