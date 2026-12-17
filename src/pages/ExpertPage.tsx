import { useParams } from 'react-router-dom';
import { useState } from 'react';
import { EXPERTS } from '../data/experts';
import { EXPERT_UNLOCK_NOTE_AR, EXPERT_UNLOCK_NOTE_EN } from '../data/experts';
import Layout from '../components/layout/Layout';
import GameImage from '../components/ui/GameImage';
import { useLang } from '../i18n';

export default function ExpertPage() {
  const { lang } = useLang();
  const ar = lang === 'ar';
  const { slug } = useParams<{ slug: string }>();
  const expert = EXPERTS.find((e) => e.slug === slug);
  const [tab, setTab] = useState<'overview' | 'skills' | 'costs' | 'f2p'>('overview');

  if (!expert) {
    return (
      <Layout>
        <div className="glass-3d p-16 rounded-[24px] text-center border border-white/5">
          <h1 className="text-white font-bold text-xl mb-2">{ar ? 'غير موجود' : 'Not Found'}</h1>
          <p className="text-white/50">{ar ? 'لم يتم العثور على الخبير المطلوب.' : 'Expert not found.'}</p>
        </div>
      </Layout>
    );
  }

  const baseBonus = expert.baseBonuses.map((b) => (
    <div key={b.statKey} className="flex justify-between text-sm text-white/80 border-b border-white/5 pb-1">
      <span>{ar ? b.stat : b.stat}</span>
      <span className="text-amber-400 font-mono">{b.value}%</span>
    </div>
  ));

  const milestoneLevels = expert.affinityLevels.filter((l) => l.level % 10 === 0 || l.level === 1);

  const tabLabel = (key: string, arLabel: string, enLabel: string) => (
    <button
      onClick={() => setTab(key as any)}
      className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
        tab === key
          ? 'bg-amber-400/10 text-amber-400 border border-amber-400/20'
          : 'text-white/50 hover:text-white'
      }`}
    >
      {ar ? arLabel : enLabel}
    </button>
  );

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="font-heading font-bold text-3xl md:text-4xl text-white mb-1 tracking-tight">
          {ar ? expert.nameAr : expert.name}
        </h1>
        <p className="text-amber-400 text-sm font-medium mb-1" dir="ltr">{expert.title}</p>
        <p className="text-[#7FB0BE] text-xs mb-2" dir="ltr">{ar ? expert.titleAr : expert.specialty}</p>
        <div className="flex items-center gap-3 text-xs text-white/50 mb-1">
          <span>Gen {expert.generation}</span>
          <span>•</span>
          <span>{ar ? `اليوم ${expert.unlockDay}` : `Day ${expert.unlockDay}`}</span>
          <span>•</span>
          <span>{expert.totalSigilsTo100} Sigils to 100</span>
        </div>
        <p className="text-white/60 text-sm font-arabic mb-4">{ar ? expert.f2pNoteAr : expert.f2pNote}</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Expert Image */}
          <div className="glass-3d p-6 rounded-[24px] border border-white/5">
            <div className="aspect-video w-full rounded-xl overflow-hidden mb-4 relative">
              <GameImage src={expert.image} alt={expert.name} className="w-full h-full object-cover" />
            </div>
            <div className="space-y-2">
              <h2 className="text-xl font-bold text-white">{ar ? 'المكافآت الأساسية' : 'Base Bonuses (Affinity 100)'}</h2>
              <div className="grid grid-cols-2 gap-3">{baseBonus}</div>
            </div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 mb-4 border-b border-white/5 pb-2">
            {tabLabel('overview', 'نظرة عامة', 'Overview')}
            {tabLabel('skills', 'المهارات والموهبة', 'Skills & Talent')}
            {tabLabel('costs', 'تكاليف التطوير', 'Costs')}
            {tabLabel('f2p', 'نصائح F2P', 'F2P Tips')}
          </div>

          {/* Overview Tab */}
          {tab === 'overview' && (
            <div className="glass-3d p-6 rounded-[24px] border border-white/5">
              <h2 className="text-lg font-bold text-white mb-4">{ar ? 'عن الخبير' : 'About'}</h2>
              <p className="text-white/70 text-sm font-arabic leading-relaxed">
                {ar
                  ? `خبير من طراز "${expert.title}" متخصص في ${expert.specialtyAr}. يظهر في الجيل ${expert.generation} عند اليوم ${expert.unlockDay} من عمر المقاطعة. يحتاج إلى ${expert.totalSigilsTo100} سيغيل للوصول إلى علاقة حميمة (المستوى 100) وحوالي ${expert.totalAffinityTo100.toLocaleString()} نقطة ألفة.`
                  : `The "${expert.title}" expert specializes in ${expert.specialty}. Available in Generation ${expert.generation} at state day ${expert.unlockDay}. Requires ${expert.totalSigilsTo100} sigils to reach Intimate (level 100) and approximately ${expert.totalAffinityTo100.toLocaleString()} affinity points.`}
              </p>
              <div className="mt-4 p-4 rounded-xl bg-amber-400/5 border border-amber-400/10">
                <p className="text-amber-300 text-xs md:text-sm font-arabic">
                  {ar ? EXPERT_UNLOCK_NOTE_AR : EXPERT_UNLOCK_NOTE_EN}
                </p>
              </div>
            </div>
          )}

          {/* Skills Tab */}
          {tab === 'skills' && (
            <div className="glass-3d p-6 rounded-[24px] border border-white/5 space-y-6">
              <h2 className="text-lg font-bold text-white mb-2">{ar ? 'الموهبة' : 'Talent'}</h2>
              <div className="bg-white/5 p-4 rounded-xl mb-4">
                <h3 className="text-amber-400 font-bold text-sm mb-1">{expert.talent.name}</h3>
                <p className="text-white/70 text-sm font-arabic mb-2">{ar ? expert.talent.descriptionAr : expert.talent.description}</p>
                <div className="flex gap-4 text-xs text-white/50">
                  {expert.talent.progressions.map((p, i) => (
                    <div key={i} className="text-center">
                      <div className="text-white text-xs font-bold mb-1">{p.label}</div>
                      <div className="text-[#7FB0BE]">{p.values[p.values.length - 1]}</div>
                    </div>
                  ))}
                </div>
              </div>

              <h2 className="text-lg font-bold text-white mb-2">{ar ? 'المهارات المكتسبة' : 'Learned Skills'}</h2>
              {expert.skills.map((s) => (
                <div key={s.id} className="bg-white/5 p-4 rounded-xl border border-white/5">
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="text-amber-400 font-bold text-sm">{s.name}</h3>
                      <p className="text-[10px] text-white/50">{ar ? `يُفتح عند الألفة ${s.unlockAffinityLevel}` : `Unlocks at affinity ${s.unlockAffinityLevel}`}</p>
                    </div>
                    <span className="text-xs font-bold text-amber-400">Lv {s.maxLevel}</span>
                  </div>
                  <p className="text-white/70 text-sm font-arabic mb-3">{ar ? s.descriptionAr : s.description}</p>
                  <div className="flex gap-4 text-xs text-white/50">
                    {s.progressions.map((p, i) => (
                      <div key={i} className="text-center">
                        <div className="text-white text-xs font-bold mb-1">{p.label}</div>
                        <div className="text-[#7FB0BE]">{p.values[p.values.length - 1]}</div>
                      </div>
                    ))}
                  </div>
                  <div className="mt-2 pt-2 border-t border-white/10">
                    <span className="text-[10px] text-white/40">
                      {ar ? `كتب إلى المستوى الأقصى: ${s.costs[s.costs.length - 1].books}` : `Books to max: ${s.costs[s.costs.length - 1].books}`}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Costs Tab */}
          {tab === 'costs' && (
            <div className="glass-3d p-6 rounded-[24px] border border-white/5">
              <h2 className="text-lg font-bold text-white mb-4">{ar ? 'تكاليف علاقة الألفة' : 'Affinity Relationship Costs'}</h2>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm border-collapse">
                  <thead>
                    <tr className="border-b border-white/10">
                      <th className="pb-2 text-left text-white/50 font-medium text-[10px] uppercase">{ar ? 'المستوى' : 'Level'}</th>
                      <th className="pb-2 text-left text-white/50 font-medium text-[10px] uppercase">{ar ? 'الألفة المطلوبة' : 'Affinity Req'}</th>
                      <th className="pb-2 text-left text-white/50 font-medium text-[10px] uppercase">{ar ? 'تكلفة الترقي' : 'Advancement Cost'}</th>
                      <th className="pb-2 text-left text-white/50 font-medium text-[10px] uppercase">{ar ? 'مكافأة الإحصائية' : 'Stat Bonus'}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {milestoneLevels.map((l) => (
                      <tr key={l.level} className="border-b border-white/5">
                        <td className="py-2 text-white/80 font-mono">{l.level}</td>
                        <td className="py-2 text-white/60 font-mono dir-ltr">{l.affinityRequired.toLocaleString()}</td>
                        <td className="py-2 text-white/60 font-mono dir-ltr">{l.advancementCost ?? '—'}</td>
                        <td className="py-2 text-amber-400 font-mono dir-ltr">+{l.statBonus}%</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <div className="mt-4 p-3 rounded-xl bg-amber-400/5 border border-amber-400/10">
                <p className="text-amber-300 text-xs font-arabic mb-1">
                  {ar ? `إجمالي السيغيل إلى المستوى 100: ${expert.totalSigilsTo100}` : `Total Sigils to Level 100: ${expert.totalSigilsTo100}`}
                </p>
                <p className="text-amber-300 text-xs font-arabic">
                  {ar ? `إجمالي نقاط الألفة إلى المستوى 100: ${expert.totalAffinityTo100.toLocaleString()}` : `Total Affinity to Level 100: ${expert.totalAffinityTo100.toLocaleString()}`}
                </p>
              </div>
            </div>
          )}

          {/* F2P Tab */}
          {tab === 'f2p' && (
            <div className="glass-3d p-6 rounded-[24px] border border-white/5 space-y-4">
              <h2 className="text-lg font-bold text-white mb-2">{ar ? 'نصائح اللاعب المجاني' : 'F2P Recommendation'}</h2>
              <div className="bg-amber-400/5 p-4 rounded-xl border border-amber-400/10">
                <p className="text-white/80 text-sm font-arabic">{ar ? expert.f2pNoteAr : expert.f2pNote}</p>
              </div>
              <h3 className="text-amber-400 font-bold text-sm mb-2">{ar ? 'ترتيب التطوير المقترح' : 'Suggested Development Order'}</h3>
              <p className="text-white/60 text-sm font-arabic">
                {ar
                  ? 'أولوية التطوير: ابدأ بالخبراء ذوي التكلفة المنخفضة والعائد اليومي (أغنيس، سيريل، Baldur). احفظ السيغيل للخبراء باهظي الثمن مثل Romulus و Gareth حتى يصبح دخلك مريحًا.'
                  : 'Development priority: Start with low-cost, high-daily-return experts (Agnes, Cyrille, Baldur). Save sigils for expensive experts like Romulus and Gareth until your income is comfortable.'}
              </p>
            </div>
          )}
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-1 space-y-4">
          <div className="glass-3d p-4 rounded-[24px] border border-white/5">
            <h3 className="text-amber-400 font-bold text-sm mb-3">{ar ? 'معلومات سريعة' : 'Quick Info'}</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-white/70 border-b border-white/5 pb-1">
                <span>{ar ? 'الاسم' : 'Name'}</span>
                <span className="font-mono text-white">{expert.name}</span>
              </div>
              <div className="flex justify-between text-sm text-white/70 border-b border-white/5 pb-1">
                <span>{ar ? 'اللقب' : 'Title'}</span>
                <span className="font-mono text-amber-400">{expert.title}</span>
              </div>
              <div className="flex justify-between text-sm text-white/70 border-b border-white/5 pb-1">
                <span>{ar ? 'التخصص' : 'Specialty'}</span>
                <span className="font-mono text-[#7FB0BE]">{ar ? expert.specialtyAr : expert.specialty}</span>
              </div>
              <div className="flex justify-between text-sm text-white/70 border-b border-white/5 pb-1">
                <span>{ar ? 'الجيل' : 'Generation'}</span>
                <span className="font-mono text-white">Gen {expert.generation}</span>
              </div>
              <div className="flex justify-between text-sm text-white/70 border-b border-white/5 pb-1">
                <span>{ar ? 'يوم الفتح' : 'Unlock Day'}</span>
                <span className="font-mono text-white dir-ltr">{expert.unlockDay}</span>
              </div>
              <div className="flex justify-between text-sm text-white/70 border-b border-white/5 pb-1">
                <span>{ar ? 'السيغيل إلى 100' : 'Sigils to 100'}</span>
                <span className="font-mono text-amber-400 dir-ltr">{expert.totalSigilsTo100}</span>
              </div>
            </div>
          </div>
          <div className="glass-3d p-4 rounded-[24px] border border-white/5">
            <h3 className="text-amber-400 font-bold text-sm mb-3">{ar ? 'المهارات' : 'Skills'}</h3>
            <div className="space-y-2">
              <div className="flex justify-between text-sm text-white/70">
                <span className="text-[10px]">{ar ? 'الموهبة' : 'Talent'}</span>
                <span className="text-amber-400 font-mono text-[10px]">{expert.talent.name}</span>
              </div>
              {expert.skills.map((s) => (
                <div key={s.id} className="flex justify-between text-sm text-white/70">
                  <span className="text-[10px]">{s.name}</span>
                  <span className="text-[#7FB0BE] font-mono text-[10px]">Lv {s.maxLevel}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
}
