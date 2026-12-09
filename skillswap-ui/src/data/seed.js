// Deterministic bilingual sample data. Used by the app (store.jsx) and by database/generate_seed.mjs,
// so the UI and the SQL Server seed always contain the same rows.
export const LV = ['Beginner', 'Intermediate', 'Advanced', 'Expert']
export const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const pair = (a) => a.map(([en, ar]) => ({ en, ar }))

export const CATS = [['Programming', 'البرمجة', 'code', 220], ['Design', 'التصميم', 'palette', 330], ['Languages', 'اللغات', 'translate', 150], ['Music', 'الموسيقى', 'music', 265],
  ['Business', 'الأعمال', 'business', 195], ['Cooking', 'الطبخ', 'food', 25], ['Fitness', 'اللياقة', 'fitness', 5], ['Photography', 'التصوير', 'camera', 45]]
  .map(([en, ar, icon, h], id) => ({ id, en, ar, icon, h, slug: en.toLowerCase() }))

export const SK = [
  ['React', 'تطوير الواجهات بـ React', 0, 'Build modern web interfaces with components and hooks.', 'ابنِ واجهات ويب حديثة باستخدام المكوّنات والخطافات.'],
  ['Python', 'بايثون', 0, 'Automation, scripting and data analysis from scratch.', 'الأتمتة وكتابة السكربتات وتحليل البيانات من الصفر.'],
  ['SQL and databases', 'قواعد البيانات وSQL', 0, 'Schema design, joins and query optimisation.', 'تصميم الجداول والربط وتحسين الاستعلامات.'],
  ['Machine learning', 'تعلّم الآلة', 0, 'Train, evaluate and ship your first models.', 'درّب نماذجك الأولى وقيّمها وانشرها.'],
  ['UI design', 'تصميم واجهات المستخدم', 1, 'Layout, hierarchy and interface patterns that work.', 'التخطيط والتسلسل البصري وأنماط الواجهات الفعّالة.'],
  ['Figma', 'فيغما', 1, 'Prototyping, auto layout and shared libraries.', 'النماذج الأولية والتخطيط التلقائي والمكتبات المشتركة.'],
  ['Logo design', 'تصميم الشعارات', 1, 'Brand marks, type pairing and identity basics.', 'الشعارات واختيار الخطوط وأساسيات الهوية.'],
  ['Motion graphics', 'الموشن جرافيك', 1, 'Animate product interfaces and social content.', 'حرّك واجهات المنتجات ومحتوى التواصل الاجتماعي.'],
  ['Arabic', 'اللغة العربية', 2, 'Modern Standard Arabic and Levantine dialect.', 'العربية الفصحى واللهجة الشامية.'],
  ['English conversation', 'المحادثة بالإنجليزية', 2, 'Fluency, pronunciation and confidence.', 'الطلاقة والنطق والثقة بالنفس.'],
  ['Spanish', 'الإسبانية', 2, 'Beginner to intermediate, with real conversations.', 'من المبتدئ إلى المتوسط بمحادثات حقيقية.'],
  ['German', 'الألمانية', 2, 'A1 to B2 grammar and speaking practice.', 'القواعد والمحادثة من A1 إلى B2.'],
  ['Guitar', 'الغيتار', 3, 'Chords, rhythm and your first songs.', 'الأوتار والإيقاع وأغانيك الأولى.'],
  ['Piano', 'البيانو', 3, 'Technique, theory and sight reading.', 'التقنية والنظرية والقراءة الفورية.'],
  ['Oud', 'العود', 3, 'Maqamat and the traditional Arabic repertoire.', 'المقامات والمقطوعات العربية التقليدية.'],
  ['Music production', 'الإنتاج الموسيقي', 3, 'Arranging, mixing and mastering in a DAW.', 'التوزيع والمكساج والماسترينغ في برامج الإنتاج.'],
  ['Public speaking', 'الخطابة والإلقاء', 4, 'Structure, delivery and stage presence.', 'بناء الخطاب والإلقاء والحضور على المسرح.'],
  ['Marketing', 'التسويق', 4, 'Positioning, content and growth campaigns.', 'التموضع والمحتوى وحملات النمو.'],
  ['Excel and finance', 'إكسل والتحليل المالي', 4, 'Financial models, dashboards and budgeting.', 'النماذج المالية ولوحات المعلومات والميزانيات.'],
  ['Startup pitching', 'عرض المشاريع الناشئة', 4, 'Decks and storytelling that win investors.', 'عروض تقديمية وقصص تقنع المستثمرين.'],
  ['Baking', 'المخبوزات', 5, 'Breads, pastries and classic desserts.', 'الخبز والمعجنات والحلويات الكلاسيكية.'],
  ['Middle Eastern cuisine', 'المطبخ الشرقي', 5, 'Home-style classics from scratch.', 'أطباق البيت الكلاسيكية من الصفر.'],
  ['Yoga', 'اليوغا', 6, 'Mobility, breathing and a daily flow.', 'المرونة والتنفس والتمارين اليومية.'],
  ['Strength training', 'تمارين القوة', 6, 'Programming, form and progressive overload.', 'تصميم البرامج والأداء الصحيح والتدرّج في الأحمال.'],
  ['Portrait photography', 'تصوير البورتريه', 7, 'Light, posing and directing people.', 'الإضاءة ووضعيات التصوير وتوجيه الأشخاص.'],
  ['Lightroom editing', 'التعديل بـ Lightroom', 7, 'Colour grading and a fast editing workflow.', 'تدرّج الألوان وسير عمل سريع للتعديل.'],
  ['Node.js', 'Node.js', 0, 'APIs, servers and real-time apps in JavaScript.', 'الواجهات البرمجية والخوادم والتطبيقات الفورية بلغة JavaScript.'],
  ['Cybersecurity', 'الأمن السيبراني', 0, 'Defensive basics, threat modelling and safe habits.', 'أساسيات الحماية ونمذجة التهديدات والعادات الآمنة.'],
  ['Illustration', 'الرسم الرقمي', 1, 'Digital drawing, colour and character design.', 'الرسم الرقمي والألوان وتصميم الشخصيات.'],
  ['Arabic calligraphy', 'الخط العربي', 1, 'Naskh and Thuluth with a reed pen.', 'خطّا النسخ والثلث بالقلم القصبي.'],
  ['French', 'الفرنسية', 2, 'Everyday French and DELF preparation.', 'الفرنسية اليومية والتحضير لاختبار DELF.'],
  ['Turkish', 'التركية', 2, 'Speak simple Turkish in a few weeks.', 'تحدّث التركية البسيطة خلال أسابيع.'],
  ['Singing', 'الغناء', 3, 'Breathing, pitch and vocal warm-ups.', 'التنفس وضبط الطبقة وتمارين الإحماء الصوتي.'],
  ['Project management', 'إدارة المشاريع', 4, 'Plan, prioritise and deliver with agile.', 'خطّط ورتّب الأولويات وسلّم بأسلوب Agile.'],
  ['Content writing', 'كتابة المحتوى', 4, 'Clear writing for blogs, products and social.', 'كتابة واضحة للمدونات والمنتجات ومواقع التواصل.'],
  ['Sushi', 'السوشي', 5, 'Rice, rolling and knife basics.', 'الأرز واللف وأساسيات استخدام السكين.'],
  ['Meal prep', 'تحضير الوجبات', 5, 'Healthy weekly planning and batch cooking.', 'تخطيط أسبوعي صحي وطبخ بكميات.'],
  ['Running', 'الجري', 6, 'From your first 5K to a half marathon.', 'من أول 5 كم إلى نصف الماراثون.'],
  ['Boxing', 'الملاكمة', 6, 'Footwork, combinations and conditioning.', 'حركة القدمين واللكمات المركّبة واللياقة.'],
  ['Videography', 'التصوير المرئي', 7, 'Shoot and edit short films on your phone.', 'صوّر وحرّر أفلاماً قصيرة بهاتفك.'],
].map(([en, ar, cat, de, da], id) => ({ id, name: { en, ar }, cat, desc: { en: de, ar: da }, slug: en.toLowerCase().replace(/ /g, '-').replace(/\./g, '') }))

export const COUNTRIES = pair([['Jordan', 'الأردن'], ['Egypt', 'مصر'], ['Saudi Arabia', 'السعودية'], ['UAE', 'الإمارات'], ['Lebanon', 'لبنان'], ['Spain', 'إسبانيا'], ['Germany', 'ألمانيا'], ['Canada', 'كندا'], ['UK', 'المملكة المتحدة'], ['Morocco', 'المغرب']])
export const TZ = ['Asia/Amman', 'Africa/Cairo', 'Asia/Riyadh', 'Asia/Dubai', 'Asia/Beirut', 'Europe/Madrid', 'Europe/Berlin', 'America/Toronto', 'Europe/London', 'Africa/Casablanca']
export const LANGS = pair([['Arabic', 'العربية'], ['English', 'الإنجليزية'], ['French', 'الفرنسية'], ['Spanish', 'الإسبانية'], ['German', 'الألمانية']])
const FIRST = [['Omar', 'عمر'], ['Layla', 'ليلى'], ['Yusuf', 'يوسف'], ['Noor', 'نور'], ['Hassan', 'حسن'], ['Mariam', 'مريم'], ['Khalid', 'خالد'], ['Sara', 'سارة'], ['Ahmed', 'أحمد'], ['Dana', 'دانة'], ['Tariq', 'طارق'], ['Lina', 'لينا'], ['Zaid', 'زيد'], ['Huda', 'هدى'], ['Faisal', 'فيصل'], ['Rania', 'رانيا'], ['Karim', 'كريم'], ['Salma', 'سلمى'], ['Adam', 'آدم'], ['Jana', 'جنى'], ['Ibrahim', 'إبراهيم'], ['Maya', 'مايا'], ['Rami', 'رامي'], ['Aya', 'آية'], ['Nasser', 'ناصر'], ['Reem', 'ريم'], ['Sami', 'سامي'], ['Lama', 'لمى'], ['Bilal', 'بلال'], ['Farah', 'فرح'], ['Majed', 'ماجد'], ['Nada', 'ندى'], ['Hamza', 'حمزة'], ['Yara', 'يارا'], ['Ali', 'علي'], ['Dima', 'ديما']]
const LAST = [['Aloush', 'علوش'], ['Haddad', 'حداد'], ['Mansour', 'منصور'], ['Saleh', 'صالح'], ['Khoury', 'خوري'], ['Nasser', 'ناصر'], ['Farouk', 'فاروق'], ['Darwish', 'درويش'], ['Hamdan', 'حمدان'], ['Qasem', 'قاسم'], ['Zahran', 'زهران'], ['Suleiman', 'سليمان'], ['Barakat', 'بركات'], ['Jaber', 'جابر'], ['Awad', 'عوض'], ['Shaheen', 'شاهين'], ['Odeh', 'عودة'], ['Masri', 'المصري']]
const HEAD = [['Software engineering student and React developer', 'طالب هندسة برمجيات ومطوّر React'], ['Machine learning engineer at a health-tech company', 'مهندسة تعلّم آلي في شركة تقنيات صحية'], ['Language teacher who lived six years in Madrid', 'مدرّس لغات عاش ست سنوات في مدريد'], ['Product designer and design-systems enthusiast', 'مصممة منتجات وشغوفة بأنظمة التصميم'], ['Session guitarist and home-studio producer', 'عازف غيتار ومنتج موسيقي في استوديو منزلي'], ['Arabic linguist and TEDx speaker coach', 'لغوية عربية ومدرّبة متحدثين في TEDx'], ['Finance lead who has pitched to 40+ investors', 'مسؤول مالي قدّم عروضه لأكثر من 40 مستثمراً'], ["Home chef sharing her grandmother's recipes", 'طاهية منزلية تشارك وصفات جدّتها'], ['Full-stack developer, eight years with React', 'مطوّر برمجيات متكامل، ثماني سنوات مع React'], ['Portrait photographer and Lightroom instructor', 'مصوّرة بورتريه ومدرّبة Lightroom'], ['Certified yoga and strength coach', 'مدرّب يوغا وقوة معتمد'], ['Brand designer and motion artist', 'مصممة هويات بصرية وفنانة موشن'], ['Conservatory-trained oud and piano player', 'عازف عود وبيانو متخرج من المعهد الموسيقي'], ['Growth marketer, fluent in German', 'مسوّقة نمو تتقن الألمانية']]
const HEAD_CAT = [['Software developer who loves teaching beginners', 'مطوّر برمجيات يحب تعليم المبتدئين'], ['Designer focused on clean, usable products', 'مصمم يركّز على منتجات بسيطة وسهلة الاستخدام'], ['Language tutor with a conversation-first approach', 'مدرّس لغات يعتمد على المحادثة أولاً'], ['Musician teaching with songs you actually like', 'موسيقي يعلّم من خلال الأغاني التي تحبها'], ['Business coach for students and early founders', 'مدرّب أعمال للطلاب ورواد الأعمال الجدد'], ['Home cook sharing family recipes', 'طاهٍ منزلي يشارك وصفات العائلة'], ['Coach who makes training simple and safe', 'مدرّب يجعل التمرين بسيطاً وآمناً'], ['Photographer teaching light and composition', 'مصوّر يعلّم الإضاءة والتكوين']]
const UCTRY = [0, 7, 5, 3, 4, 0, 2, 1, 1, 9, 3, 8, 0, 6]
const ULANG = [[0, 1], [0, 1, 2], [0, 1, 3], [0, 1], [0, 1, 2], [0, 1], [0, 1], [0, 1], [0, 1], [0, 2, 1], [0, 1], [1, 0], [0, 1], [0, 1, 4]]
const UYEAR = [2025, 2023, 2024, 2023, 2022, 2022, 2024, 2023, 2022, 2024, 2023, 2024, 2022, 2023]
export const RT = pair([['Patient, clear and well prepared. I learned more in one session than in a month of videos.', 'صبور وواضح ومحضّر جيداً. تعلّمت في جلسة واحدة أكثر مما تعلّمته في شهر من الفيديوهات.'],
  ['Great practical examples and a very friendly atmosphere. Booking again next week.', 'أمثلة عملية رائعة وأجواء ودودة جداً. سأحجز مجدداً الأسبوع القادم.'],
  ['Explained difficult ideas simply and gave me a clear plan to practise.', 'شرح الأفكار الصعبة ببساطة وأعطاني خطة واضحة للتدريب.'],
  ['Very knowledgeable and always on time. Highly recommended.', 'متمكّن جداً وملتزم بالوقت دائماً. أنصح به بشدة.'],
  ['Good session, a little rushed at the end but very helpful overall.', 'جلسة جيدة، كانت سريعة قليلاً في النهاية لكنها مفيدة جداً.'],
  ['Exactly what I needed. Came with exercises tailored to my level.', 'تماماً ما كنت أحتاجه. جاء بتمارين تناسب مستواي.']])
const RT_LEARNER = { en: 'Motivated and punctual learner. A pleasure to teach.', ar: 'متعلّم متحمّس وملتزم بالوقت. كان تدريسه متعة.' }
const EVIDENCE = ['Portfolio link', 'Certificate on file', 'GitHub profile', 'Sample lesson video', 'LinkedIn endorsements']
// Offers of the first 14 members: [user, skill, price, level, years]
const OFF14 = [[0, 0, 3, 2, 3], [0, 8, 2, 3, 10], [1, 3, 5, 3, 6], [1, 1, 3, 2, 6], [2, 10, 2, 3, 6], [2, 9, 2, 2, 5], [3, 4, 4, 3, 7], [3, 5, 3, 2, 5], [4, 12, 2, 2, 9], [4, 15, 4, 3, 9], [5, 8, 2, 3, 12], [5, 16, 3, 3, 8],
  [6, 18, 3, 2, 10], [6, 19, 4, 3, 7], [7, 21, 2, 2, 15], [7, 20, 2, 1, 8], [8, 0, 4, 3, 8], [8, 2, 3, 2, 6], [9, 24, 3, 3, 7], [9, 25, 2, 2, 5], [10, 22, 1, 2, 6], [10, 23, 2, 2, 6], [11, 6, 3, 2, 6], [11, 7, 3, 1, 4], [12, 14, 3, 3, 14], [12, 13, 2, 2, 11], [13, 17, 3, 2, 7], [13, 11, 2, 1, 4]]

const H = 36e5, DAY = 864e5
// Next occurrence of a weekly slot, `w` weeks away (negative = past). Future occurrences never fall before now.
export function occ(slot, w, now = Date.now()) {
  const d = new Date(now); d.setHours(0, 0, 0, 0)
  d.setDate(d.getDate() + ((slot.day - d.getDay() + 7) % 7) + 7 * w)
  const s = new Date(d); s.setHours(slot.start, 0, 0, 0)
  if (w >= 0 && +s <= now) s.setDate(s.getDate() + 7)
  return { start: +s, end: +s + slot.len * H }
}

export function buildSeed(now = Date.now()) {
  const users = FIRST.map(([fe, fa], i) => {
    const [le, la] = LAST[i % LAST.length], c = i < 14 ? UCTRY[i] : (i * 3) % 10
    return { id: i, name: { en: `${fe} ${le}`, ar: `${fa} ${la}` }, email: `${fe.toLowerCase()}.${le.toLowerCase()}${i + 1}@skillswap.app`,
      c, tz: TZ[c], langs: i < 14 ? ULANG[i] : [0, 1, ...(i % 4 === 0 ? [2] : [])], since: i < 14 ? UYEAR[i] : 2022 + (i % 4),
      role: i === 1 ? 'Admin' : 'Member', head: null, bal: 0 }
  })
  const offers = []
  const addOffer = (user, skill, price, li, years) => { if (!offers.some((o) => o.user === user && o.skill === skill))
    offers.push({ id: offers.length, user, skill, price, level: LV[li], years, evidence: EVIDENCE[(user + skill) % EVIDENCE.length] }) }
  OFF14.forEach((a) => addOffer(...a))
  for (let i = 14; i < users.length; i++) {
    const s1 = 26 + ((i - 14) % 14), s2 = (i * 7) % 26
    addOffer(i, s1, 1 + ((i + s1) % 5), (i + s1) % 4, 2 + ((i * 3 + s1) % 12))
    if (i % 3) addOffer(i, s2, 1 + ((i + s2) % 5), (i + s2) % 4, 2 + ((i * 3 + s2) % 12))
  }
  users.forEach((u) => { const first = offers.find((o) => o.user === u.id)
    u.head = u.id < 14 ? { en: HEAD[u.id][0], ar: HEAD[u.id][1] } : { en: HEAD_CAT[SK[first.skill].cat][0], ar: HEAD_CAT[SK[first.skill].cat][1] } })

  const avail = []
  users.forEach((u) => { const days = [[0, 2, 4], [1, 3, 6], [2, 4, 6], [0, 3, 5], [1, 4, 6]][u.id % 5], hrs = [[17, 19], [10, 16], [18, 20], [9, 14], [16, 19]][u.id % 5]
    days.forEach((day, k) => avail.push({ id: avail.length, user: u.id, day, start: hrs[k % 2], len: 2 })) })

  const wanted = [12, 3, 10, 24].map((skill, k) => ({ user: 0, skill, priority: k + 1 }))
  users.slice(1).forEach((u) => { let p = 1
    ;[(u.id * 5 + 1) % 40, (u.id * 9 + 4) % 40].forEach((skill) => { if (!offers.some((o) => o.user === u.id && o.skill === skill) && !wanted.some((w) => w.user === u.id && w.skill === skill)) wanted.push({ user: u.id, skill, priority: p++ }) }) })

  const reqs = [], sessions = [], reviews = [], ledger = [], used = new Set()
  const slotsOf = (uid) => avail.filter((a) => a.user === uid)
  const link = (n) => `https://meet.skillswap.app/${(n * 7919).toString(36).slice(-3)}-${(n * 104729).toString(36).slice(-4)}`
  function mk(from, oid, status, w, si) {
    const o = offers[oid], sl = slotsOf(o.user)[si % 3], t = occ(sl, w, now); used.add(`${o.user}|${w}|${sl.id}`)
    const r = { id: reqs.length + 1, from, to: o.user, offer: oid, slot: sl.id, credits: o.price, status, created: Math.min(now, t.start) - DAY * (2 + si), start: t.start, end: t.end }
    reqs.push(r)
    if (status === 'Accepted' || status === 'Completed') sessions.push({ id: r.id, req: r.id, status: status === 'Completed' ? 'Completed' : 'Scheduled', link: link(r.id) })
    if (status === 'Completed') {
      ledger.push({ id: 0, user: from, type: 'Debit', amt: r.credits, session: r.id, date: r.end }, { id: 0, user: o.user, type: 'Credit', amt: r.credits, session: r.id, date: r.end })
    }
    return r
  }
  const review = (r, from, to, stars, txt) => reviews.push({ id: reviews.length + 1, session: r.id, from, to, stars, txt, date: r.end + 3 * H })
  // The signed-in demo member (Omar, id 0): incoming, upcoming, pending, declined and past sessions
  mk(3, 0, 'Pending', 1, 0); mk(7, 1, 'Pending', 1, 1); mk(12, 0, 'Pending', 2, 2); mk(9, 0, 'Accepted', 0, 1)
  mk(0, 8, 'Accepted', 0, 0); mk(0, 2, 'Accepted', 1, 1); mk(0, 4, 'Pending', 1, 0); mk(0, 18, 'Declined', 1, 2)
  const p1 = mk(0, 25, 'Completed', -2, 0), p2 = mk(0, 12, 'Completed', -4, 1), p3 = mk(0, 15, 'Completed', -6, 2)
  review(p3, 0, p3.to, 5, RT[1]); review(p2, p2.to, 0, 5, RT_LEARNER)
  const t1 = mk(13, 0, 'Completed', -3, 0), t2 = mk(2, 1, 'Completed', -5, 1)
  review(t1, 13, 0, 5, RT[0]); review(t2, 2, 0, 4, RT[2])
  // Other members already booked one future slot each, so the booking calendar shows taken times
  users.forEach((u) => { if (u.id) { const o = offers.find((x) => x.user === u.id); mk(((u.id + 3) % 35) + 1 === u.id ? 1 : ((u.id + 3) % 35) + 1, o.id, 'Accepted', 0, 2) } })
  // Completed history between other members: unique (teacher, week, slot) so no booking overlaps
  offers.forEach((o) => { if (!o.user) return
    for (let j = 0; j < 1 + (o.id % 3); j++) {
      let w = -1, si = (o.id + j) % 3, sl = slotsOf(o.user)[si]
      while (used.has(`${o.user}|${w}|${sl.id}`)) w--
      let learner = ((o.user * 7 + j * 5 + o.id) % 35) + 1; if (learner === o.user) learner = (learner % 35) + 1
      const r = mk(learner, o.id, 'Completed', w, si)
      review(r, learner, o.user, [5, 5, 4, 5, 5, 4, 5, 3][(o.id + j) % 8], RT[(o.id * 3 + j) % RT.length])
      if ((o.id + j) % 5 === 0) review(r, o.user, learner, 5, RT_LEARNER)
    } })
  // Every member starts with a welcome bonus big enough that CreditBalance = ledger sum and is never negative
  users.forEach((u) => { const net = ledger.filter((x) => x.user === u.id).reduce((a, x) => a + (x.type === 'Debit' ? -x.amt : x.amt), 0)
    const bonus = Math.max(30, 5 - net); ledger.push({ id: 0, user: u.id, type: 'Bonus', amt: bonus, session: null, date: now - DAY * (200 + u.id * 3) }); u.bal = bonus + net })
  ledger.sort((a, b) => a.date - b.date).forEach((x, i) => { x.id = i + 1 })
  const notifs = []
  reqs.forEach((r) => {
    if (r.status === 'Pending') notifs.push({ user: r.to, type: 'request', req: r.id, date: r.created })
    if (['Accepted', 'Declined', 'Completed'].includes(r.status)) notifs.push({ user: r.from, type: r.status === 'Declined' ? 'declined' : 'accepted', req: r.id, date: r.created + 2 * H })
  })
  reviews.forEach((v) => notifs.push({ user: v.to, type: 'review', review: v.id, date: v.date }))
  notifs.sort((a, b) => b.date - a.date).forEach((n, i) => { n.id = i + 1; n.read = now - n.date > 5 * DAY })
  return { users, offers, avail, wanted, reqs, sessions, reviews, ledger, notifs, saved: [4, 9] }
}
