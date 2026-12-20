import { CombatPlan, BattleType } from '../types';

export const COMBAT_PLANS: CombatPlan[] = [
  // ---------- Bear Trap / Bear Hunt ----------
  {
    id: 'bear-trap-leader',
    slug: 'bear-trap-leader',
    name: 'Bear Trap — Rally Leader',
    nameAr: 'فخ الدب — قائد الهجوم',
    battleType: 'bear_leader',
    description:
      'Plan for leading a Bear Trap rally. The Bear does not retaliate, so all stats go into damage. Use your three strongest offensive heroes and Marksman-heavy troops.',
    descriptionAr:
      'خطة لقيادة هجوم في حدث فخ الدب. الدب لا يهاجم قواتك مرة أخرى، لذا تُوجه كل الإحصائيات للضرر. استخدم أقوى ثلاثة أبطال هجوميين لديك وقوات غنية بالرماة.',
    recommendedHeroes: ['jeronimo', 'mia', 'hector'],
    troopMix: { infantry: 10, lancer: 10, marksman: 80 },
    tipsAr: [
      'قم بتعزيز فخ الدب إلى المستوى 5 باستخدام رؤوس القنابل المتفجرة قبل الهجوم للحصول على زيادة 25% في الهجوم لجميع المشاركين.',
      'قادة الهجوم يجب أن يكونوا أقرب ما يمكن إلى الفخ لتقليل وقت سفر القوات وزيادة عدد الدورات خلال 30 دقيقة.',
      'لا ترسل أبطالًا التي مهارتها الاستكشافية الأولى لا تفيد الدب، لأن قائد الهجوم يستخدم المهارات التسعة لجميع أبطاله.',
      'اهتم بالضرر والهجوم والفتك فقط؛ الدفاع والصحة والشفاء لا تفيد ضد الدب.',
      'رتب الهجمات المتتالية على التوالي بحيث لا يبقى الدب بدون هجوم لفترة طويلة.',
      'تأكد من أن كل زعيم هجوم يستخدم ثلاثة أبطال بدلاً من إرسال قوات بلا بطل.',
    ],
    formationNotes: 'قائد الهجوم يستخدم 3 أبطال وجميع مهاراتهم الاستكشافية (9 مهارات إجمالية).',
    formationNotesAr: 'قائد الهجوم يستخدم 3 أبطال وجميع مهاراتهم الاستكشافية (9 مهارات إجمالية).',
  },
  {
    id: 'bear-trap-joiner',
    slug: 'bear-trap-joiner',
    name: 'Bear Trap — Rally Joiner',
    nameAr: 'فخ الدب — منضم للهجوم',
    battleType: 'bear_join',
    description:
      'Plan for joining a Bear Trap rally. Only the first Expedition skill of your slot-1 hero counts. Send a damage-dealing joiner or troops with no hero.',
    descriptionAr:
      'خطة للانضمام إلى هجوم في حدث فخ الدب. تُحتسب مهارة الاستكشاف الأولى للبطل في الفتح الأول فقط. أرسل منضم مهاجم يسبب ضرراً أو قوات بدون بطل.',
    recommendedHeroes: ['jessie', 'jasser', 'jeronimo', 'seo-yoon'],
    troopMix: { infantry: 10, lancer: 10, marksman: 80 },
    tipsAr: [
      'ضع Jessie أو Jasser أو Jeronimo أو Seo-yoon في الفتح الأول فقط، لأن مهارة الاستكشاف الأولى هي ما يُحتسب عند الانضمام.',
      'مهارات البطلين الثاني والثالث لا تُحتسب عند الانضمام، فلا تهتم بترتيبها.',
      'يفضل إرسال قوات بدون بطل بدلاً من إرسال بطل الذي مهارته الأولى لا تضيف ضرراً للدب.',
      'تذكر أن 4 مهارات منضمين فقط تُنشط في كل هجوم، والمهارات الأعلى مستوى لها الأولوية.',
      'افتح علامة العلم الأصفر للتحقق من المهارات المنضمّة النشطة قبل إرسال هجومك.',
      'أرسل قواتك إلى أقوى هجوم مفتوح بدلاً من انتظار زعيم محدد.',
    ],
    formationNotes: 'عند الانضمام، تُحتسب مهارة الاستكشاف الأولى للبطل في الفتح الأول فقط. 4 مهارات منضمين كحد أقصى.',
    formationNotesAr: 'عند الانضمام، تُحتسب مهارة الاستكشاف الأولى للبطل في الفتح الأول فقط. 4 مهارات منضمين كحد أقصى.',
  },
  // ---------- Garrison Lead ----------
  {
    id: 'garrison-lead',
    slug: 'garrison-lead',
    name: 'Garrison Lead — City Defense',
    nameAr: 'قيادة الحامية — دفاع المدينة',
    battleType: 'garrison_lead',
    description:
      'Plan for leading a garrison to defend your city. Prioritize defense, health, and damage reduction. Infantry-heavy formation for front-line durability.',
    descriptionAr:
      'خطة لقيادة حامية defend المدينة. ركز على الدفاع والصحة وتقليل الضرر. تشكيل غني بالمشاة لمتانة الصف الأمامي.',
    recommendedHeroes: ['sergey', 'patrick', 'flint'],
    troopMix: { infantry: 50, lancer: 20, marksman: 30 },
    tipsAr: [
      'استخدم أبطالاً ذوي مهارات تقليل الضرر المتلقى مثل Sergey و Patrick لزيادة متانة الحامية.',
      'يحسب الحامية إحصائيات العضو الذي يملك أعلى مكافآت إحصائية، بغض النظر عمن يُحدد كقائد.',
      'يُفضل تشكيل غني بالمشاة لأن المشاة يحتلون الصف الأمامي ويصدون الهجمات.',
      'عزز الحامية بقوات من نفس الأنواع التي فقدتها أثناء الدفاع ليبقى الصف الأمامي ممتلئاً.',
      'أبقِ درع مدينتك مفعّلاً عندما لا تكون في هجوم لتقليل الخسائر.',
    ],
    formationNotes: 'التشكيل الموصى به: مشاة 50%، رماح 20%، رماة 30%.',
    formationNotesAr: 'التشكيل الموصى به: مشاة 50%، رماح 20%، رماة 30%.',
  },
  {
    id: 'garrison-join',
    slug: 'garrison-join',
    name: 'Garrison Join — Reinforce Alliance',
    nameAr: 'الانضمام للحامية — تعزيز التحالف',
    battleType: 'garrison_join',
    description:
      'Plan for joining a garrison to reinforce an ally. Use heroes with damage-reduction or health-boosting Expedition skills.',
    descriptionAr:
      'خطة للانضمام إلى حامية لتعزيز حليف. استخدم أبطالاً ذوي مهارات تقليل الضرر أو زيادة الصحة في مهارات الحملة.',
    recommendedHeroes: ['sergey', 'patrick', 'bahiti'],
    troopMix: { infantry: 50, lancer: 20, marksman: 30 },
    tipsAr: [
      'عند الانضمام إلى حامية، تُحتسب مهارة الاستكشاف الأولى فقط للبطل في الفتح الأول.',
      'أرسل أبطالاً ذات مهارات دفاعية مثل تقليل الضرر المتلقى أو زيادة الصحة.',
      'تواصل مع مالك الحامية لتتعرف على أنواع القوات التي تحتاجها وتُرسل التعزيز المناسب.',
      'لا ترسل قواتك إذا كانت الحامية ممتلئة بالفعل أو إذا كانت مهاراتك غير دفاعية.',
    ],
    formationNotes: 'أنواع القوات المرسلة يجب أن تطلبها قائد الحامية لملء الصفوف الناقصة.',
    formationNotesAr: 'أنواع القوات المرسلة يجب أن تطلبها قائد الحامية لملء الصفوف الناقصة.',
  },
  // ---------- Rally Lead ----------
  {
    id: 'rally-lead',
    slug: 'rally-lead',
    name: 'Rally Lead — Offensive Rally',
    nameAr: 'قيادة الرالي — هجوم هجومي',
    battleType: 'rally_lead',
    description:
      'Plan for leading an offensive rally. Use rally-damage heroes and Marksman-heavy formations against infantry-heavy garrisons.',
    descriptionAr:
      'خطة لقيادة رالي هجومي. استخدم أبطال ضرر الرالي وتشكيلات غنية بالرماة ضد الحاميات الغنية بالمشاة.',
    recommendedHeroes: ['jeronimo', 'flint', 'hector'],
    troopMix: { infantry: 50, lancer: 20, marksman: 30 },
    tipsAr: [
      'ابدأ بمسير الهجوم الأبعد مسافة أولاً حتى تصل جميع الهجمات في وقت متقارب.',
      'استخدم درع المدينة قبل وبعد الهجوم لحماية قواتك من الهجمات المضادة.',
      'رماة السهام يزيدون الضرر ضد المشاة، لذا زيد نسبة الرماة إذا كان الحامي غنياً بالمشاة.',
      'إذا كنت تقود، جميع مهارات الأبطال الثلاثة والتحصينات الحصرية تُحسب، لذا استخدم أقوى تشكيلة لديك.',
      'المنظمون للهجوم يستخدمون المهارة الأولى فقط للبطل في الفتح الأول، لذا رتب المنظمين من أبطال الضرر.',
    ],
    formationNotes: 'التشكيل الأساسي للهجوم: مشاة 50%، رماح 20%، رماة 30%. يمكن التعديل حسب garnison العدو.',
    formationNotesAr: 'التشكيل الأساسي للهجوم: مشاة 50%، رماح 20%، رماة 30%. يمكن التعديل حسب garnison العدو.',
  },
  {
    id: 'rally-join',
    slug: 'rally-join',
    name: 'Rally Join — Support Joiner',
    nameAr: 'الانضمام للرالي — داعم',
    battleType: 'rally_join',
    description:
      'Plan for joining an offensive rally. Only your slot-1 hero\'s first Expedition skill contributes. Send Jessie or Jasser for +25% damage dealt.',
    descriptionAr:
      'خطة للانضمام إلى رالي هجومي. مهارة الاستكشاف الأولى للبطل في الفتح الأول فقط هي التي تُحتسب. أرسل Jessie أو Jasser للحصول على +25% ضرر موجه.',
    recommendedHeroes: ['jessie', 'jasser', 'jeronimo', 'seo-yoon'],
    troopMix: { infantry: 10, lancer: 20, marksman: 70 },
    tipsAr: [
      'أرسل Jessie أو Jasser في الفتح الأول للحصول على +25% ضرر موجه لجميع القوات في الرالي.',
      'لا تهتم بمهارات البطلين الثاني والثالث عند الانضمام لأنها لا تُحسب.',
      'تأكد من أن مهارتك في المستوى العالي لتكون ضمن أفضل 4 مهارات منضمين تُفعّل في الرالي.',
      'لا ترسل أبطالًا ذات مهارات غير قتالية إلى الرالي.',
    ],
    formationNotes: 'الانضمام يُحسب منه مهارة واحدة فقط للبطل في الفتح الأول.',
    formationNotesAr: 'الانضمام يُحسب منه مهارة واحدة فقط للبطل في الفتح الأول.',
  },
  // ---------- Field March ----------
  {
    id: 'field-march',
    slug: 'field-march',
    name: 'Field March — Open Map Attack',
    nameAr: 'مسير الميدان — هجوم على الخريطة',
    battleType: 'field_march',
    description:
      'Plan for field marches against cities and marches on the world map. Balanced formation with Marksman bias for damage.',
    descriptionAr:
      'خطة للمسيرات الميدانية ضد المدن والمسيرات على الخريطة العالمية. تشكيل متوازن مع ميل للرماة للضرر.',
    recommendedHeroes: ['jeronimo', 'zinman', 'molly'],
    troopMix: { infantry: 50, lancer: 20, marksman: 30 },
    tipsAr: [
      'التشكيل الأساسي للمسيرة الميدانية: مشاة 50%، رماح 20%، رماة 30%.',
      'استخدم أبطالاً ذوي مهارات ضرر موجه عالي مثل Jeronimo و Zinman.',
      'المسيرة الميدانية لا تستخدم جميع مهارات الأبطال مثل الهجوم الجماعي، لذا ركز على البطل القائد ومهارته الأولى.',
      'عدل نسبة القوات حسب تشكيلة garnison العدو: المزيد من الرماة ضد الأعداء الغنيين بالمشاة.',
    ],
    formationNotes: 'تعديل نسبة القوات حسب garnison العدو: المزيد من الرماة ضد الأعداء الغنيين بالمشاة.',
    formationNotesAr: 'تعديل نسبة القوات حسب garnison العدو: المزيد من الرماة ضد الأعداء الغنيين بالمشاة.',
  },
  // ---------- Arena Attack ----------
  {
    id: 'arena-attack',
    slug: 'arena-attack',
    name: 'Arena Attack — Hero Battle',
    nameAr: 'الساحة — هجوم الأبطال',
    battleType: 'arena_attack',
    description:
      'Plan for arena attacks. Personal hero stats and skills matter most. Use burst damage and control heroes.',
    descriptionAr:
      'خطة لهجمات الساحة. إحصائيات البطل الشخصية هي التي تهم، وليس إحصائيات القوات.',
    recommendedHeroes: ['jeronimo', 'natalia', 'alonso'],
    troopMix: { infantry: 40, lancer: 30, marksman: 30 },
    tipsAr: [
      'في الساحة، إحصائيات البطل الشخصية (الهجوم، الدفاع، الصحة) هي التي تهم، وليس إحصائيات القوات.',
      'استخدم أبطالاً ذوي مهارات ضرر منطقة مثل Alonso لتأثير على أعداء متعددين.',
      'الأبطال ذوو مهارات التحكم (التعليق، الصدمة) مفيدة لإيقاف أبطال العدو.',
      'ضع أبطال الدعم في الخلف وأبرز المهاجمين في المقدمة.',
    ],
    formationNotes: 'الساحة تعتمد على إحصائيات البطل الشخصي، وليس على القوات.',
    formationNotesAr: 'الساحة تعتمد على إحصائيات البطل الشخصي، وليس على القوات.',
  },
  // ---------- Arena Defend ----------
  {
    id: 'arena-defend',
    slug: 'arena-defend',
    name: 'Arena Defend — Hero Defense',
    nameAr: 'الساحة — دفاع الأبطال',
    battleType: 'arena_defend',
    description:
      'Plan for arena defense. Set a defensive hero team that is hard to kill and deals steady damage.',
    descriptionAr:
      'خطة لدفاع الساحة. ضع فريق أبطال دفاعي صعب القتل ويسبب ضرراً ثابتاً.',
    recommendedHeroes: ['natalia', 'molly', 'sergey'],
    troopMix: { infantry: 50, lancer: 30, marksman: 20 },
    tipsAr: [
      'اختر أبطالاً ذوي صحة عالية ومهارات تقليل الضرر لدفاع الساحة.',
      'ناتاليا و Molly يوفران متانة جيدة في الصف الأمامي.',
      'Sergey يضيف تقليل ضرر لجميع القوات.',
      'دفاع الساحة لا يعتمد على القوات، فقط على أبطال الدفاع.',
    ],
    formationNotes: 'اختر تشكيلة دفاعية متوازنة بين المتانة والضرر.',
    formationNotesAr: 'اختر تشكيلة دفاعية متوازنة بين المتانة والضرر.',
  },
  // ---------- Exploration ----------
  {
    id: 'exploration',
    slug: 'exploration',
    name: 'Exploration — PvE Stages',
    nameAr: 'الاستكشاف — مراحل PvE',
    battleType: 'exploration',
    description:
      'Plan for Exploration PvE stages. Use heroes with area damage, sustain, and positioning matters (spots 1-5).',
    descriptionAr:
      'خطة لمراحل الاستكشاف PvE. استخدم أبطالاً ذوي ضرر منطقة واستدامة، والموقع مهم (الأماكن 1-5).',
    recommendedHeroes: ['jeronimo', 'natalia', 'molly', 'zinman', 'cloris', 'ling-xue', 'lumak-bokan', 'charlie'],
    troopMix: { infantry: 50, lancer: 20, marksman: 30 },
    tipsAr: [
      'في الاستكشاف، موقع البطل في التشكيلة (الصف الأمامي 1-2، الصف الخلفي 3-5) يؤثر على بقائه وضرره.',
      'الأبطال في الأماكن 1 و 2 يتلقون ضرراً أكثر، بينما الأماكن 3 و 4 و 5 في الخلف.',
      'استخدم أبطالاً ذوي ضرر منطقة مثل Jeronimo و Molly لتطهير الأعداء المتجمعين.',
      'Charlie و Cloris فعّالون في المراحل المبكرة بسبب ضررهم المنطقة.',
      'Ling Xue و Lumak Bokan يقدمون دعم قيم عبر تقليل هجوم العدو وزيادة هجوم الحلفاء.',
    ],
    formationNotes: 'الأماكن 1-2 الصف الأمامي، الأماكن 3-5 الصف الخلفي.',
    formationNotesAr: 'الأماكن 1-2 الصف الأمامي، الأماكن 3-5 الصف الخلفي.',
  },
];

export const COMBAT_PLAN_BY_ID = new Map(COMBAT_PLANS.map(p => [p.id, p]));
export const COMBAT_PLANS_BY_BATTLE_TYPE = new Map(
  COMBAT_PLANS.reduce((acc, p) => {
    const list = acc.get(p.battleType) || [];
    list.push(p);
    acc.set(p.battleType, list);
    return acc;
  }, new Map<BattleType, CombatPlan[]>())
);
