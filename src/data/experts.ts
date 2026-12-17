export type ExpertSpecialty =
  | 'field_march'
  | 'rally_lead'
  | 'rally_join'
  | 'garrison_lead'
  | 'garrison_join'
  | 'exploration'
  | 'arena_attack'
  | 'arena_defend'
  | 'bear_leader'
  | 'bear_join'
  | 'economy'
  | 'development'
  | 'war';

export interface Expert {
  id: string;
  slug: string;
  name: string;
  nameAr: string;
  title: string;
  titleAr: string;
  description: string;
  descriptionAr: string;
  specialties: ExpertSpecialty[];
  recommendedHeroes: string[];
  generationFocus: number[];
  tips: string[];
  tipsAr: string[];
  image?: string;
}

export const EXPERTS: Expert[] = [
  {
    id: 'jeronimo-expert',
    slug: 'jeronimo-expert',
    name: 'Jeronimo Expert',
    nameAr: 'خبير جيرونيمو',
    title: 'Field March & Rally Master',
    titleAr: 'خبير المسيرات الميدانية والهجمات الجماعية',
    description:
      'Specialist in Jeronimo and top Generation 1 mythic heroes. Deep knowledge of field march, rally lead, garrison lead, and bear leader strategies. Best for early-to-mid game power building.',
    descriptionAr:
      'خبير متخصص في جيرونيمو وأفضل أبطال generation 1 الأسطوريين المطلقة. معرفة عميقة باستراتيجيات المسيرات الميدانية، قيادة الهجمات الجماعية، قيادة الحامية، وقيادة صيد الدببة. الأنسب لبناء القوة في المراحل المبكرة والمتوسطة.',
    specialties: ['field_march', 'rally_lead', 'garrison_lead', 'bear_leader'],
    recommendedHeroes: ['jeronimo', 'molly', 'zinman', 'natalia'],
    generationFocus: [1, 2, 3],
    tips: [
      'Jeronimo is #1 in field march and arena attack — build him first.',
      'Pair Jeronimo with Molly and Zinman for the strongest Gen 1 march.',
      'Use Jeronimo as bear leader for maximum damage in Bear Trap events.',
      'Rally lead with Jeronimo gives 100% score — don\'t waste him on rally join.',
    ],
    tipsAr: [
      'جيرونيمو هو #1 في المسيرات الميدانية وهجوم الساحة — قم ببناءه أولاً.',
      'أزواج جيرونيمو مع مولي وزينمان لأقوى مسيرة من الجيل 1.',
      'استخدم جيرونيمو كقائد صيد دببة لتحقيق أقصى ضرر في أحداث صيد الدببة.',
      'قيادة الهجمات الجماعية مع جيرونيمو تعطي نتيجة 100% — لا تهدره في الانضمام للهجمات الجماعية.',
    ],
  },
  {
    id: 'natalia-expert',
    slug: 'natalia-expert',
    name: 'Natalia Expert',
    nameAr: 'خبير ناتاليا',
    title: 'Exploration & Bear Specialist',
    titleAr: 'خبير الاستكشاف وصيد الدببة',
    description:
      'Natalia-focused expert covering exploration, bear leader, and garrison lead. Ideal for players who want a strong early-game infantry mythic with excellent exploration damage.',
    descriptionAr:
      'خبير متخصص في ناتاليا يغطي الاستكشاف، قيادة صيد الدببة، وقيادة الحامية. مثالي للاعبين الذين يريدون بطلة مشاة أسطورية مطلقة قوية في المراحل المبكرة مع ضرر استكشاف ممتاز.',
    specialties: ['exploration', 'bear_leader', 'garrison_lead', 'field_march'],
    recommendedHeroes: ['natalia', 'molly', 'jeronimo', 'zinman'],
    generationFocus: [1],
    tips: [
      'Natalia scores 99 in exploration — one of the best Gen 1 explorers.',
      'Use Natalia as bear leader with 95 score for consistent bear damage.',
      'Gale Force gear is essential — prioritize it from First Purchase or VIP 1-6.',
      'Natalia + Molly + Zinman is the classic Gen 1 garrison march.',
    ],
    tipsAr: [
      'ناتاليا تسجل 99 في الاستكشاف — واحدة من أفضل مستكشفي الجيل 1.',
      'استخدم ناتاليا كقائدة صيد دببة بتسجيل 95 لتحقيق ضرر ثابت ضد الدب.',
      'العتاد Gale Force ضروري — احصل عليه من الشراء الأول أو VIP 1-6.',
      'ناتاليا + مولي + زينمان هي المسيرة الكلاسيكية للحامية من الجيل 1.',
    ],
  },
  {
    id: 'molly-expert',
    slug: 'molly-expert',
    name: 'Molly Expert',
    nameAr: 'خبير مولي',
    title: 'Free Lancer Powerhouse',
    titleAr: 'قوة الرماح المجانية',
    description:
      'Molly is the best free Lancers mythic in Generation 1. Expert in field march, garrison lead, and bear leader. Essential for F2P players building their first strong march.',
    descriptionAr:
      'مولي هي أفضل بطلة رماح أسطورية مطلقة مجانية من الجيل 1. خبيرة في المسيرات الميدانية، قيادة الحامية، وقيادة صيد الدببة. ضرورية للاعبين المجانيين لبناء أول مسيرة قوية.',
    specialties: ['field_march', 'garrison_lead', 'bear_leader', 'exploration'],
    recommendedHeroes: ['molly', 'jeronimo', 'zinman', 'natalia'],
    generationFocus: [1],
    tips: [
      'Molly is free from 7-Day Sign-in — no need to spend diamonds.',
      'Super Snowball freezes enemies — great for crowd control in field march.',
      'Molly + Jeronimo + Zinman is the strongest free Gen 1 field march.',
      'Frost Ambush gives Molly excellent passive damage under 50% health.',
    ],
    tipsAr: [
      'مولي مجانية من هدايا تسجيل الدخول لمدة 7 أيام — لا حاجة لإنفاق الماسات.',
      'كرة الثلج العملاقة تجمد الأعداء — ممتازة للتحكم في الحشود في المسيرات الميدانية.',
      'مولي + جيرونيمو + زينمان هي أقوى مسيرة ميدانية مجانية من الجيل 1.',
      'كمين الصقيع يعطي مولي ضررًا سلبيًا ممتازًا تحت 50% من الصحة.',
    ],
  },
  {
    id: 'zinman-expert',
    slug: 'zinman-expert',
    name: 'Zinman Expert',
    nameAr: 'خبير زينمان',
    title: 'Field March & Rally Lead',
    titleAr: 'خبير المسيرات الميدانية وقيادة الهجمات الجماعية',
    description:
      'Zinman expert focusing on field march and rally lead strategies. Best paired with Jeronimo and Molly for Generation 1 dominance.',
    descriptionAr:
      'خبير متخصص في زينمان يركز على استراتيجيات المسيرات الميدانية وقيادة الهجمات الجماعية. الأفضل الاقتران مع جيرونيمو ومولي للهيمنة على الجيل 1.',
    specialties: ['field_march', 'rally_lead', 'garrison_lead'],
    recommendedHeroes: ['zinman', 'jeronimo', 'molly', 'natalia'],
    generationFocus: [1],
    tips: [
      'Zinman is one of the strongest Gen 1 mythics for field march.',
      'Pair Zinman with Jeronimo for 100% field march score.',
      'Use Zinman as rally leader for strong rally damage.',
      'Zinman shard is available from VIP Packs and Hall of Chiefs.',
    ],
    tipsAr: [
      'زينمان هو واحد من أقوى أبطال الجيل 1 الأسطوريين المطلقة في المسيرات الميدانية.',
      'أزواج زينمان مع جيرونيمو للحصول على نتيجة 100% في المسيرات الميدانية.',
      'استخدم زينمان كقائد لهجمات جماعية لضرر قوي.',
      'شظايا زينمان متوفرة من حزم VIP وقاعة الرؤساء.',
    ],
  },
  {
    id: 'mia-expert',
    slug: 'mia-expert',
    name: 'Mia Expert',
    nameAr: 'خبير ميا',
    title: 'Exploration & Garrison',
    titleAr: 'خبير الاستكشاف والحامية',
    description:
      'Mia expert covering exploration and garrison lead. Marksman mythic from Generation 3 with strong exploration damage and garrison utility.',
    descriptionAr:
      'خبير متخصص في ميا يغطي الاستكشاف وقيادة الحامية. بطلة رماة أسطورية مطلقة من الجيل 3 مع ضرر استكشاف قوي وفائدة للحامية.',
    specialties: ['exploration', 'garrison_lead', 'field_march'],
    recommendedHeroes: ['mia', 'logan', 'greg', 'jeronimo'],
    generationFocus: [1, 2, 3],
    tips: [
      'Mia is a strong exploration marksman from Generation 3.',
      'Pair Mia with Logan and Greg for Generation 3 exploration dominance.',
      'Mia works well as garrison lead with high damage taken reduction.',
      'Unlock Mia from Generation 3 hero recruitment and events.',
    ],
    tipsAr: [
      'ميا هي بطلة رماة قوية في الاستكشاف من الجيل 3.',
      'أزواج ميا مع لوغان وجريج للهيمنة على الاستكشاف من الجيل 3.',
      'ميا تعمل بشكل جيد كقائدة حامية مع تقليل عالي للضرر المتلقى.',
      'افتح ميا من تجنيد أبطال الجيل 3 والأحداث.',
    ],
  },
  {
    id: 'hector-expert',
    slug: 'hector-expert',
    name: 'Hector Expert',
    nameAr: 'خبير هكتور',
    title: 'Exploration & Bear Leader',
    titleAr: 'خبير الاستكشاف وقائد صيد الدببة',
    description:
      'Hector expert focusing on exploration and bear leader strategies. Generation 5 infantry mythic with excellent bear damage and exploration utility.',
    descriptionAr:
      'خبير متخصص في هكتور يركز على استراتيجيات الاستكشاف وقيادة صيد الدببة. بطلة مشاة أسطورية مطلقة من الجيل 5 مع ضرر دب ممتاز وفائدة استكشافية.',
    specialties: ['exploration', 'bear_leader', 'rally_lead'],
    recommendedHeroes: ['hector', 'gwen', 'norah', 'jeronimo'],
    generationFocus: [4, 5],
    tips: [
      'Hector is an excellent bear leader from Generation 5.',
      'Pair Hector with Gwen and Norah for Generation 5 strength.',
      'Hector provides strong exploration damage for infantry-focused accounts.',
      'Unlock Hector from Generation 5 events and recruitment.',
    ],
    tipsAr: [
      'هكتور هو قائد دببة ممتاز من الجيل 5.',
      'أزواج هكتور مع غوين ونorah لقوة الجيل 5.',
      'هكتور يوفر ضررًا استكشافيًا قويًا للحسابات التي تركز على المشاة.',
      'افتح هكتور من أحداث الجيل 5 وتجنيد الأبطال.',
    ],
  },
  {
    id: 'gwen-expert',
    slug: 'gwen-expert',
    name: 'Gwen Expert',
    nameAr: 'خبير غوين',
    title: 'Exploration & Rally Lead',
    titleAr: 'خبير الاستكشاف وقيادة الهجمات الجماعية',
    description:
      'Gwen expert covering exploration and rally lead. Generation 5 marksman mythic with strong exploration and rally utility.',
    descriptionAr:
      'خبير متخصص في غوين يغطي الاستكشاف وقيادة الهجمات الجماعية. بطلة رماة أسطورية مطلقة من الجيل 5 مع استكشاف قوي وفائدة للهجمات الجماعية.',
    specialties: ['exploration', 'rally_lead', 'bear_leader'],
    recommendedHeroes: ['gwen', 'hector', 'norah', 'jeronimo'],
    generationFocus: [5],
    tips: [
      'Gwen is a top exploration marksman from Generation 5.',
      'Pair Gwen with Hector for strong Generation 5 exploration.',
      'Gwen works well as rally leader with good rally damage.',
      'Unlock Gwen from Generation 5 hero recruitment.',
    ],
    tipsAr: [
      'غوين هي أفضل بطلة رماة في الاستكشاف من الجيل 5.',
      'أزواج غوين مع هكتور لاستكشاف قوي من الجيل 5.',
      'غوين تعمل بشكل جيد كقائدة لهجمات جماعية مع ضرر Rally جيد.',
      'افتح غوين من تجنيد أبطال الجيل 5.',
    ],
  },
  {
    id: 'logan-expert',
    slug: 'logan-expert',
    name: 'Logan Expert',
    nameAr: 'خبير لوغان',
    title: 'Generation 3 All-Rounder',
    titleAr: 'خبير متعدد المهارات من الجيل 3',
    description:
      'Logan expert covering all major battle types. Generation 3 infantry mythic that is #1 or tied #1 in exploration, field march, rally lead, and garrison lead.',
    descriptionAr:
      'خبير متخصص في لوغان يغطي جميع أنواع المعارك الرئيسية. بطلة مشاة أسطورية مطلقة من الجيل 3 التي هي #1 أو متساوية #1 في الاستكشاف، المسيرات الميدانية، قيادة الهجمات الجماعية، وقيادة الحامية.',
    specialties: ['exploration', 'field_march', 'rally_lead', 'garrison_lead'],
    recommendedHeroes: ['logan', 'mia', 'greg', 'jeronimo'],
    generationFocus: [3],
    tips: [
      'Logan is #1 or tied #1 in four battle types — incredible versatility.',
      'Logan + Mia + Greg is the classic Generation 3 march.',
      'Use Logan as rally lead for strong Generation 3 rally damage.',
      'Logan shard is available from Generation 3 events.',
    ],
    tipsAr: [
      'لوغان هو #1 أو متساوي #1 في أربعة أنواع معارك — تنوع مذهل.',
      'لوغان + ميا + جريج هي المسيرة الكلاسيكية من الجيل 3.',
      'استخدم لوغان كقائد لهجمات جماعية لضرر Rally قوي من الجيل 3.',
      'شظايا لوغان متوفرة من أحداث الجيل 3.',
    ],
  },
  {
    id: 'flint-expert',
    slug: 'flint-expert',
    name: 'Flint Expert',
    nameAr: 'خبير فلينت',
    title: 'Field March & Garrison Lead',
    titleAr: 'خبير المسيرات الميدانية وقيادة الحامية',
    description:
      'Flint expert focusing on field march and garrison lead. Generation 2 lancer mythic with strong field march damage and rally lead capability.',
    descriptionAr:
      'خبير متخصص في فلينت يركز على المسيرات الميدانية وقيادة الحامية. بطلة رماح أسطورية مطلقة من الجيل 2 مع ضرر ميداني قوي وقدرة على قيادة الهجمات الجماعية.',
    specialties: ['field_march', 'rally_lead', 'garrison_lead'],
    recommendedHeroes: ['flint', 'alonso', 'philly', 'jeronimo'],
    generationFocus: [2],
    tips: [
      'Flint is #1 or tied #1 in field march, rally lead, and garrison lead.',
      'Pair Flint with Alonso and Philly for Generation 2 dominance.',
      'Flint is an excellent choice for early Generation 2 accounts.',
      'Unlock Flint from Generation 2 hero recruitment.',
    ],
    tipsAr: [
      'فلينت هو #1 أو متساوي #1 في المسيرات الميدانية، قيادة الهجمات الجماعية، وقيادة الحامية.',
      'أزواج فلينت مع ألونسو وفيلي للهيمنة على الجيل 2.',
      'فلينت هو خيار ممتاز للحسابات في المراحل المبكرة من الجيل 2.',
      'افتح فلينت من تجنيد أبطال الجيل 2.',
    ],
  },
  {
    id: 'alonso-expert',
    slug: 'alonso-expert',
    name: 'Alonso Expert',
    nameAr: 'خبير ألونسو',
    title: 'Generation 2 Lancer',
    titleAr: 'خبير الرماح من الجيل 2',
    description:
      'Alonso expert covering field march and rally lead. Generation 2 lancer mythic that pairs well with Flint and Philly.',
    descriptionAr:
      'خبير متخصص في ألونسو يغطي المسيرات الميدانية وقيادة الهجمات الجماعية. بطلة رماح أسطورية مطلقة من الجيل 2 التي تتوافق جيدًا مع فلينت وفيلي.',
    specialties: ['field_march', 'rally_lead', 'garrison_lead'],
    recommendedHeroes: ['alonso', 'flint', 'philly', 'jeronimo'],
    generationFocus: [2],
    tips: [
      'Alonso is a strong Generation 2 lancer for field march.',
      'Pair Alonso with Flint for strong Generation 2 lancer synergy.',
      'Alonso works well as rally lead with good rally damage.',
      'Unlock Alonso from Generation 2 hero recruitment.',
    ],
    tipsAr: [
      'ألونسو هو بطلة رماح قوية من الجيل 2 للمسيرات الميدانية.',
      'أزواج ألونسو مع فلينت لتناغم قوي للرماح من الجيل 2.',
      'ألونسو تعمل بشكل جيد كقائدة لهجمات جماعية مع ضرر Rally جيد.',
      'افتح ألونسو من تجنيد أبطال الجيل 2.',
    ],
  },
  {
    id: 'philly-expert',
    slug: 'philly-expert',
    name: 'Philly Expert',
    nameAr: 'خبير فيلي',
    title: 'Generation 2 Lancer Support',
    titleAr: 'خبير دعم الرماح من الجيل 2',
    description:
      'Philly expert focusing on field march and rally lead. Generation 2 lancer mythic that complements Flint and Alonso.',
    descriptionAr:
      'خبير متخصص في فيلي يركز على المسيرات الميدانية وقيادة الهجمات الجماعية. بطلة رماح أسطورية مطلقة من الجيل 2 التي تكمل فلينت وألونسو.',
    specialties: ['field_march', 'rally_lead', 'garrison_lead'],
    recommendedHeroes: ['philly', 'flint', 'alonso', 'jeronimo'],
    generationFocus: [2],
    tips: [
      'Philly is a solid Generation 2 lancer for field march.',
      'Pair Philly with Flint and Alonso for complete Generation 2 lancer coverage.',
      'Philly works well as rally lead or rally join.',
      'Unlock Philly from Generation 2 hero recruitment.',
    ],
    tipsAr: [
      'فيلي هي بطلة رماح قوية من الجيل 2 للمسيرات الميدانية.',
      'أزواج فيلي مع فلينت وألونسو لتغطية كاملة للرماح من الجيل 2.',
      'فيلي تعمل بشكل جيد كقائدة لهجمات جماعية أو منضم للهجمات الجماعية.',
      'افتح فيلي من تجنيد أبطال الجيل 2.',
    ],
  },
  {
    id: 'eugene-expert',
    slug: 'eugene-expert',
    name: 'Eugene Expert',
    nameAr: 'خبير يوجين',
    title: 'Exploration & Rally Lead',
    titleAr: 'خبير الاستكشاف وقيادة الهجمات الجماعية',
    description:
      'Eugene expert covering exploration and rally lead. Generation 1 infantry mythic with strong exploration utility.',
    descriptionAr:
      'خبير متخصص في يوجين يغطي الاستكشاف وقيادة الهجمات الجماعية. بطلة مشاة أسطورية مطلقة من الجيل 1 مع فائدة استكشافية قوية.',
    specialties: ['exploration', 'rally_lead', 'field_march'],
    recommendedHeroes: ['eugene', 'jeronimo', 'molly', 'zinman'],
    generationFocus: [1],
    tips: [
      'Eugene is a solid Generation 1 explorer with good damage.',
      'Pair Eugene with Jeronimo for strong Generation 1 exploration.',
      'Eugene works well as rally lead for early game rallies.',
      'Unlock Eugene from Generation 1 events and VIP Packs.',
    ],
    tipsAr: [
      'يوجين هو مستكشف قوي من الجيل 1 مع ضرر جيد.',
      'أزواج يوجين مع جيرونيمو لاستكشاف قوي من الجيل 1.',
      'يوجين تعمل بشكل جيد كقائدة لهجمات جماعية في المراحل المبكرة.',
      'افتح يوجين من أحداث الجيل 1 وحزم VIP.',
    ],
  },
  {
    id: 'gina-expert',
    slug: 'gina-expert',
    name: 'Gina Expert',
    nameAr: 'خبير جينا',
    title: 'Marksman & Economy',
    titleAr: 'خبير الرماة والاقتصاد',
    description:
      'Gina expert focusing on marksman strategies and economy. Rare marksman from Generation 1 with energy recovery and movement speed benefits.',
    descriptionAr:
      'خبير متخصص في جينا يركز على استراتيجيات الرماة والاقتصاد. بطلة رماة نادرة من الجيل 1 مع استعادة الطاقة وفوائد سرعة الحركة.',
    specialties: ['economy', 'bear_join'],
    recommendedHeroes: ['gina', 'jesie', 'jasser', 'seo-yoon'],
    generationFocus: [1],
    tips: [
      'Gina is a rare marksman from Generation 1 focused on economy.',
      'Gina reduces energy consumption — useful for Polar Terror events.',
      'Use Gina as bear joiner for exploration skill bonuses.',
      'Gina shard is available from Gina\'s Revenge event.',
    ],
    tipsAr: [
      'جينا هي بطلة رماة نادرة من الجيل 1 تركز على الاقتصاد.',
      'جينا تقلل استهلاك الطاقة — مفيدة لأحداث الوحوش القطبية.',
      'استخدم جينا كمنضم لصيد الدببة للحصول على مكافآت مهارات الاستكشاف.',
      'شظايا جينا متوفرة من حدث انتقام جينا.',
    ],
  },
  {
    id: 'jasser-expert',
    slug: 'jasser-expert',
    name: 'Jasser Expert',
    nameAr: 'خبير جاسر',
    title: 'Bear Joiner & Field March',
    titleAr: 'خبير الانضمام لصيد الدببة والمسيرات الميدانية',
    description:
      'Jasser expert focusing on bear join and field march. Generation 1 infantry with +25% damage for all troops when joining bear rallies.',
    descriptionAr:
      'خبير متخصص في جاسر يركز على الانضمام لصيد الدببة والمسيرات الميدانية. بطلة مشاة من الجيل 1 مع +25% ضرر لجميع القوات عند الانضمام لهجمات الدب الجماعية.',
    specialties: ['bear_join', 'field_march', 'rally_join'],
    recommendedHeroes: ['jasser', 'jessie', 'jeronimo', 'seo-yoon'],
    generationFocus: [1],
    tips: [
      'Jasser gives +25% damage for all troops when joining bear rallies.',
      'Pair Jasser with Jessie for maximum bear join damage.',
      'Jasser is one of the best free bear joiners from Generation 1.',
      'Unlock Jasser from Generation 1 hero recruitment.',
    ],
    tipsAr: [
      'جاسر يعطي +25% ضرر لجميع القوات عند الانضمام لهجمات الدب الجماعية.',
      'أزواج جاسر مع جيسي لتحقيق أقصى ضرر عند الانضمام لصيد الدببة.',
      'جاسر هو واحد من أفضل منضمين صيد الدببة المجانيين من الجيل 1.',
      'افتح جاسر من تجنيد أبطال الجيل 1.',
    ],
  },
  {
    id: 'seo-yoon-expert',
    slug: 'seo-yoon-expert',
    name: 'Seo-yoon Expert',
    nameAr: 'خبير سيو-يون',
    title: 'Bear Joiner & Exploration',
    titleAr: 'خبير الانضمام لصيد الدببة والاستكشاف',
    description:
      'Seo-yoon expert focusing on bear join and exploration. Generation 1 infantry with strong exploration damage and bear join utility.',
    descriptionAr:
      'خبير متخصص في سيو-يون يركز على الانضمام لصيد الدببة والاستكشاف. بطلة مشاة من الجيل 1 مع ضرر استكشاف قوي وفائدة للانضمام لصيد الدببة.',
    specialties: ['bear_join', 'exploration', 'rally_join'],
    recommendedHeroes: ['seo-yoon', 'jasser', 'jessie', 'jeronimo'],
    generationFocus: [1],
    tips: [
      'Seo-yoon gives +25% damage for all troops when joining bear rallies.',
      'Pair Seo-yoon with Jasser for maximum bear join synergy.',
      'Seo-yoon has strong exploration damage for Generation 1.',
      'Unlock Seo-yoon from Generation 1 hero recruitment.',
    ],
    tipsAr: [
      'سيو-يون يعطي +25% ضرر لجميع القوات عند الانضمام لهجمات الدب الجماعية.',
      'أزواج سيو-يون مع جاسر لتحقيق أقصى تناغم عند الانضمام لصيد الدببة.',
      'سيو-يون لديها ضرر استكشاف قوي من الجيل 1.',
      'افتح سيو-يون من تجنيد أبطال الجيل 1.',
    ],
  },
];

export const EXPERT_BY_ID = new Map(EXPERTS.map(e => [e.id, e]));
export const EXPERT_BY_SLUG = new Map(EXPERTS.map(e => [e.slug, e]));

export const SPECIALTY_LABELS: Record<ExpertSpecialty, { label: string; labelAr: string; color: string }> = {
  field_march: { label: 'Field March', labelAr: 'مسيرة الميدان', color: 'border-blue-500/30 text-blue-400' },
  rally_lead: { label: 'Rally Lead', labelAr: 'قائد الهجوم الجماعي', color: 'border-purple-500/30 text-purple-400' },
  rally_join: { label: 'Rally Join', labelAr: 'منضم للهجوم الجماعي', color: 'border-indigo-500/30 text-indigo-400' },
  garrison_lead: { label: 'Garrison Lead', labelAr: 'قائد الحامية', color: 'border-green-500/30 text-green-400' },
  garrison_join: { label: 'Garrison Join', labelAr: 'منضم للحامية', color: 'border-emerald-500/30 text-emerald-400' },
  exploration: { label: 'Exploration', labelAr: 'الاستكشاف', color: 'border-cyan-500/30 text-cyan-400' },
  arena_attack: { label: 'Arena Attack', labelAr: 'هجوم الساحة', color: 'border-rose-500/30 text-rose-400' },
  arena_defend: { label: 'Arena Defend', labelAr: 'دفاع الساحة', color: 'border-fuchsia-500/30 text-fuchsia-400' },
  bear_leader: { label: 'Bear Leader', labelAr: 'قائد صيد الدببة', color: 'border-orange-500/30 text-orange-400' },
  bear_join: { label: 'Bear Join', labelAr: 'منضم لصيد الدببة', color: 'border-amber-500/30 text-amber-400' },
  economy: { label: 'Economy', labelAr: 'الاقتصاد', color: 'border-lime-500/30 text-lime-400' },
  development: { label: 'Development', labelAr: 'التطوير', color: 'border-violet-500/30 text-violet-400' },
  war: { label: 'War', labelAr: 'الحرب', color: 'border-red-500/30 text-red-400' },
};
