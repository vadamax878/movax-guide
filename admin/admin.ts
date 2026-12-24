/* MOVAX GUIDE — Dev-only encyclopedia review dashboard.
   Served by Vite in development at /admin.html; excluded from production build. */

// Block in production (non-localhost). This panel must never be reachable by visitors.
if (typeof window !== 'undefined' && window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
  document.body.innerHTML = '<div style="font-family:sans-serif;padding:2rem;text-align:center;color:#888;">هذه اللوحة مخصصة للتطوير فقط وغير متاحة في موقع الإنتاج.</div>';
  throw new Error('Admin panel blocked in production.');
}

const $ = (sel: string): HTMLElement => document.querySelector(sel) as HTMLElement;

const esc = (v: unknown): string =>
  String(v ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c] as string));

async function loadJson<T>(path: string): Promise<T> {
  const res = await fetch('/' + path);
  if (!res.ok) throw new Error(`تعذر تحميل ${path} (${res.status}). شغّل اللوحة عبر npm run dev ثم افتح /admin.html`);
  return res.json() as Promise<T>;
}

interface Source { id: string; name: string; url: string; kind: string; robotsPolicy: string; lastChecked: string; status: string }
interface NameEntry { uid: string; ar: string | null; en: string | null; status: string; sourceId?: string; sourceUrl?: string | null }
interface Candidate {
  kind: string; uid: string; key: string;
  oldValue: unknown; newValue: unknown;
  enName?: string; sourceId?: string; sourceUrl?: string | null; confidence?: string;
  zipIndex?: number;
}

// Decisions persist in localStorage so a refresh/restart never loses review work.
// Key is stable (kind+uid+key) — never index-based.
const LS_KEY = 'movax-guide.review-decisions.v1';
const decKey = (c: Candidate) => `${c.kind}::${c.uid}::${c.key}`;
const loadDecisions = (): Record<string, string> => {
  try { return JSON.parse(localStorage.getItem(LS_KEY) ?? '{}') as Record<string, string>; }
  catch { return {}; }
};
const saveDecisions = (m: Record<string, string>) => {
  try { localStorage.setItem(LS_KEY, JSON.stringify(m)); } catch { /* storage unavailable */ }
};
// Suspect zip tail: EN=68 vs AR=69 hero cards. Last pairs are visibly misaligned
// (Jordan→إليانور duplicates Eleanor; Aisha→نيكولا). Flag, never auto-trust.
const suspectReason = (c: Candidate): string | null => {
  if (c.zipIndex != null && c.zipIndex >= 63) return 'ذيل قائمة الربط الآلي (zip): احتمال انزياح الاسم التالي — تحقق من صفحة البطل المفصّلة في المصدر قبل أي اعتماد.';
  if (c.uid === 'hero:smith') return 'الاسم المقترح ترجمة معنوية (Smith = الحداد) وليس نقلًا صوتيًا — يحتاج تأكيدًا من داخل اللعبة العربية.';
  return null;
};
interface Entity { uid: string; type: string; slug: string; name: { en: string; ar: string | null; arStatus: string }; imageRefs?: Record<string, string | null> }

const fmtVal = (v: unknown): string => {
  if (v === null || v === undefined) return '—';
  if (Array.isArray(v)) return `[${v.length} عنصر] ${v.slice(0, 3).join('، ')}${v.length > 3 ? '…' : ''}`;
  return String(v);
};

function statusPill(status: string): string {
  const cls = status === 'official' ? 'official' : status === 'verified' ? 'official' : status === 'needs-review' ? 'review' : 'unverified';
  const label = status === 'official' ? 'معتمد رسميًا' : status === 'verified' ? 'موثّق (اعتماد بشري + مصدر)' : status === 'needs-review' ? 'يحتاج مراجعة' : 'غير متحقق بعد';
  return `<span class="pill ${cls}">${label}</span>`;
}

async function renderSources() {
  const doc = await loadJson<{ sources: Source[] }>('data/registry/sources.json');
  const rows = doc.sources.map((s) => `
    <tr>
      <td><b>${esc(s.name)}</b><br><span class="muted" dir="ltr">${esc(s.id)}</span></td>
      <td>${esc(s.kind)}</td>
      <td class="muted">${esc(s.robotsPolicy)}</td>
      <td class="muted" dir="ltr">${esc(s.lastChecked)}</td>
      <td class="${s.status === 'ok' ? 'ok' : s.status === 'restricted' ? 'warn' : 'err'}">${esc(s.status === 'ok' ? 'سليم' : s.status === 'restricted' ? 'مقيّد (تحقق فقط)' : s.status)}</td>
    </tr>`).join('');
  $('#sources').innerHTML = `<h2>فحص المصادر</h2><table><tr><th>المصدر</th><th>النوع</th><th>سياسة الوصول</th><th>آخر فحص</th><th>الحالة</th></tr>${rows}</table>`;

  try {
    const failures = await loadJson<{ failures: Array<{ ts: string; sourceId: string; message: string }> }>('data/registry/queue/failures.json');
    const last = failures.failures.slice(-8).reverse();
    $('#failures').innerHTML = failures.failures.length
      ? `<h3>سجل أعطال الجمع (الأحدث أولًا)</h3><ul class="tight">${last.map((f) => `<li><span dir="ltr">${esc(f.ts)}</span> — <b>${esc(f.sourceId)}</b>: ${esc(f.message)}</li>`).join('')}</ul>`
      : `<p class="empty">لا أعطال مسجلة.</p>`;
  } catch { /* optional panel */ }
}

async function renderNames() {
  const doc = await loadJson<{ entries: NameEntry[] }>('data/registry/names.ar.json');
  const counts: Record<string, number> = {};
  for (const e of doc.entries) counts[e.status] = (counts[e.status] ?? 0) + 1;
  const pending = doc.entries.filter((e) => e.status !== 'official');
  const shown = pending.slice(0, 120);
  $('#names').innerHTML = `
    <h2>مراجعة الأسماء العربية</h2>
    <p class="muted">معتمد رسميًا: ${counts['official'] ?? 0} · غير متحقق بعد: ${counts['existing-unverified'] ?? 0} · يحتاج مراجعة: ${counts['needs-review'] ?? 0}</p>
    <table><tr><th>المعرّف</th><th>الاسم العربي</th><th>English</th><th>الحالة</th><th>المصدر</th></tr>
    ${shown.map((e) => `<tr><td><span dir="ltr">${esc(e.uid)}</span></td><td><b>${esc(e.ar ?? '—')}</b></td><td dir="ltr">${esc(e.en ?? '—')}</td><td>${statusPill(e.status)}</td><td class="muted">${esc(e.sourceId ?? '—')}</td></tr>`).join('')}
    </table>
    ${pending.length > shown.length ? `<p class="muted">…و ${pending.length - shown.length} إدخال آخر غير معتمد</p>` : ''}`;
}

async function renderCandidates() {
  const index = await loadJson<{ files: string[] }>('data/registry/queue/candidates-index.json').catch(() => ({ files: [] as string[] }));
  const all: Candidate[] = [];
  for (const f of index.files) {
    try {
      const doc = await loadJson<{ candidates: Candidate[] }>(`data/registry/queue/${f}`);
      all.push(...doc.candidates);
    } catch { /* skip unreadable */ }
  }
  const box = $('#candidates');
  if (!all.length) {
    box.querySelector('.empty')!.textContent = 'لا مرشحين في الطابور. شغّل الجامعين أولًا (الأوامر أعلاه).';
    return;
  }
  const byKind = new Map<string, Candidate[]>();
  for (const c of all) { const a = byKind.get(c.kind) ?? []; a.push(c); byKind.set(c.kind, a); }

  const stored = loadDecisions();
  const cards = [...byKind.entries()].map(([kind, list]) => `
    <h3>${esc(kind)} (${list.length})</h3>
    ${list.map((c) => {
      const dk = decKey(c);
      const warn = suspectReason(c);
      const checked = stored[dk] ?? '';
      return `
      <div class="cand" data-dk="${esc(dk)}" data-kind="${esc(c.kind)}" data-uid="${esc(c.uid)}" data-key="${esc(c.key)}" data-new='${esc(JSON.stringify(c.newValue))}'>
        <div class="head">
          <span class="uid">${esc(c.uid)}</span>
          <span class="muted">${esc(c.enName ?? '')} · مفتاح: <span dir="ltr">${esc(c.key)}</span> · ثقة: ${esc(c.confidence ?? '—')}</span>
        </div>
        <div class="diff"><span class="old">${c.oldValue === null || c.oldValue === undefined ? '— (لا قيمة حالية)' : esc(fmtVal(c.oldValue))}</span><span class="arrow">←</span><span class="new">${esc(fmtVal(c.newValue))}</span></div>
        <div class="src">المصدر: ${esc(c.sourceId ?? '—')} ${c.sourceUrl ? `— <a href="${esc(c.sourceUrl)}" target="_blank" rel="noopener">رابط الأصل</a>` : ''}</div>
        ${warn ? `<div class="warn" style="margin-top:6px">⚠ ${esc(warn)}</div>` : ''}
        <div class="acts">
          <label><input type="radio" name="dec-${esc(dk)}" value="approve" ${checked === 'approve' ? 'checked' : ''}> اعتماد</label>
          <label><input type="radio" name="dec-${esc(dk)}" value="reject" ${checked === 'reject' ? 'checked' : ''}> رفض</label>
          <label><input type="radio" name="dec-${esc(dk)}" value="" ${checked === '' ? 'checked' : ''}> بلا قرار</label>
        </div>
      </div>`;
    }).join('')}`).join('');

  box.innerHTML = `<h2>المعلومات الجديدة (طابور المراجعة) — ${all.length} مرشحًا</h2>
    <p class="muted">القديم أحمر مشطوب ← الجديد أخضر. كل بطاقة مستقلة القرار. القرارات تُحفظ تلقائيًا في المتصفح (localStorage) ولا تضيع بالتحديث أو إغلاق الصفحة. <span id="decCount"></span></p>
    ${cards}
    <div style="margin-top:16px; display:flex; gap:10px; flex-wrap:wrap; align-items:center">
      <button class="export" id="exportBtn">تصدير قرارات المراجعة (decisions.json)</button>
      <button class="export" id="backupBtn" style="background:var(--cyan)">نسخة احتياطية كاملة (JSON)</button>
      <label style="cursor:pointer">استيراد قرارات: <input type="file" id="importFile" accept=".json,application/json"></label>
      <button id="clearBtn">مسح كل القرارات المحفوظة</button>
      <span class="muted" id="exportHint"></span>
    </div>`;

  const hint = () => document.getElementById('exportHint');
  const refreshCount = () => {
    const m = loadDecisions();
    const n = Object.values(m).filter((v) => v === 'approve' || v === 'reject').length;
    const el = document.getElementById('decCount');
    if (el) el.textContent = `قرارات محفوظة الآن: ${n} من ${all.length}.`;
    if (hint()) hint()!.textContent = `تم حفظ ${n} قرارًا تلقائيًا في المتصفح.`;
  };
  // Persist every decision immediately (independent per candidate).
  box.querySelectorAll<HTMLElement>('.cand').forEach((el) => {
    el.querySelectorAll<HTMLInputElement>('input[type=radio]').forEach((r) => {
      r.addEventListener('change', () => {
        const m = loadDecisions();
        const dk = el.dataset.dk ?? '';
        if (r.value) m[dk] = r.value; else delete m[dk];
        saveDecisions(m);
        refreshCount();
      });
    });
  });

  const download = (name: string, data: unknown) => {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    a.click();
    URL.revokeObjectURL(a.href);
  };
  const collectDecisions = () => {
    const m = loadDecisions();
    const out: Array<Record<string, unknown>> = [];
    box.querySelectorAll<HTMLElement>('.cand').forEach((el) => {
      const action = m[el.dataset.dk ?? ''];
      if (!action) return;
      out.push({
        uid: el.dataset.uid, kind: el.dataset.kind, key: el.dataset.key,
        newValue: JSON.parse(el.dataset.new ?? 'null'), action,
      });
    });
    return out;
  };

  $('#exportBtn').addEventListener('click', () => {
    const decisions = collectDecisions();
    download('decisions.json', { version: '1.0.0', exportedAt: new Date().toISOString(), decisions });
    if (hint()) hint()!.textContent = `تم تصدير ${decisions.length} قرارًا. ضع الملف في data/registry/queue/decisions.json ثم نفّذ npm run apply:candidates`;
  });
  $('#backupBtn')?.addEventListener('click', () => {
    download(`movax-decisions-backup-${new Date().toISOString().replace(/[:.]/g, '-')}.json`, {
      version: '1.0.0', exportedAt: new Date().toISOString(), decisions: collectDecisions(),
    });
    if (hint()) hint()!.textContent = 'تم تنزيل النسخة الاحتياطية الكاملة.';
  });
  $('#clearBtn')?.addEventListener('click', () => {
    if (!confirm('مسح كل القرارات المحفوظة في المتصفح؟ لا يمكن التراجع.')) return;
    saveDecisions({});
    void renderCandidates();
  });
  $('#importFile')?.addEventListener('change', async (ev) => {
    const input = ev.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;
    try {
      const doc = JSON.parse(await file.text()) as { decisions?: Array<{ kind: string; uid: string; key: string; action?: string }> };
      const m = loadDecisions();
      let n = 0;
      for (const d of doc.decisions ?? []) {
        if (d.action !== 'approve' && d.action !== 'reject') continue;
        m[`${d.kind}::${d.uid}::${d.key}`] = d.action;
        n++;
      }
      saveDecisions(m);
      if (hint()) hint()!.textContent = `تم استيراد ${n} قرارًا.`;
      void renderCandidates();
    } catch {
      if (hint()) hint()!.textContent = 'ملف غير صالح — لم يتغير شيء.';
    }
  });
  refreshCount();
}

async function renderMissing() {
  const doc = await loadJson<{ entities: Record<string, Entity[]> }>('data/registry/entities.json');
  const heroes = doc.entities.heroes ?? [];
  const events = doc.entities.events ?? [];
  const heroesNoImg = heroes.filter((h) => !h.imageRefs?.portrait);
  const eventsNoImg = events.filter((e) => !Object.values(e.imageRefs ?? {}).some(Boolean));
  const sectionCounts = Object.entries(doc.entities)
    .filter(([, list]) => Array.isArray(list) && list.length)
    .map(([name, list]) => {
      const arr = list as Entity[];
      const noAr = arr.filter((e) => e.name.arStatus === 'needs-review' || !e.name.ar).length;
      return `<li>${esc(name)}: <b>${arr.length}</b> كيانًا — بلا اسم عربي معتمد: <b>${noAr}</b></li>`;
    }).join('');
  $('#missing').innerHTML = `
    <h2>المعلومات الناقصة</h2>
    <ul class="tight">
      <li>أبطال بلا صورة مربوطة في registry: <b>${heroesNoImg.length}</b> ${heroesNoImg.length ? '— ' + heroesNoImg.map((h) => esc(h.slug)).join('، ') : ''}</li>
      <li>فعاليات بلا صورة مربوطة في registry: <b>${eventsNoImg.length}</b></li>
      ${sectionCounts}
    </ul>
    <p class="muted">غياب المعلومة هنا يعني «لم تُجمع/تُتحقق بعد» وليس «غير موجودة». حقائق الأقسام الجديدة أحادية المصدر (wsd) وحالتها needs-review حتى التقاطع.</p>`;
}

async function renderChangelog() {
  const res = await fetch('/data/registry/changelog.jsonl');
  if (!res.ok) throw new Error('changelog');
  const text = await res.text();
  const lines = text.trim().split('\n').filter(Boolean).slice(-15).reverse();
  $('#changelog').innerHTML = `<h2>سجل آخر التحديثات</h2><ul class="tight">${lines.map((l) => {
    try { const o = JSON.parse(l); return `<li><span dir="ltr">${esc(o.ts)}</span> — <b>${esc(o.action)}</b> ${esc(o.uid ?? '')} ${esc(o.detail ?? '')}</li>`; }
    catch { return `<li>${esc(l)}</li>`; }
  }).join('')}</ul>`;
}

(async () => {
  for (const [name, fn] of [['sources', renderSources], ['names', renderNames], ['candidates', renderCandidates], ['missing', renderMissing], ['changelog', renderChangelog]] as Array<[string, () => Promise<void>]>) {
    try { await fn(); }
    catch (err) {
      const el = document.getElementById(name);
      if (el) el.innerHTML = `<h2>${esc(name)}</h2><p class="err">${esc(err instanceof Error ? err.message : String(err))}</p>`;
    }
  }
})();
