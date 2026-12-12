/**
 * The fixed bank of prompt stems shown in the onboarding "prompts" step,
 * categorized the same way as the competitor's flow (see
 * docs/research/ginger-onboarding-flow.md) — but the prompt text itself is
 * original, written for this product rather than reproduced from theirs.
 *
 * Single source of truth, imported by both the API (to validate that a
 * submitted prompt answer references a real stem) and the mobile app (to
 * render the category tabs/picker).
 */

export type PromptCategory =
  | 'heart_to_heart'
  | 'humor'
  | 'about_me'
  | 'date_night'
  | 'self_care'
  | 'lets_talk'
  | 'nostalgia'
  | 'my_world'
  | 'who_i_want';

export interface PromptStem {
  id: string;
  fa: string;
  en: string;
}

export interface PromptCategoryDef {
  category: PromptCategory;
  labelFa: string;
  labelEn: string;
  stems: PromptStem[];
}

export const PROMPT_BANK: PromptCategoryDef[] = [
  {
    category: 'heart_to_heart',
    labelFa: 'حرف دل',
    labelEn: 'Heart to heart',
    stems: [
      { id: 'ht1', fa: 'چیزی که دیگران معمولاً درباره‌ام اشتباه می‌فهمن', en: "Something people usually get wrong about me" },
      { id: 'ht2', fa: 'وقتی عصبی می‌شم، این‌جوری آروم می‌شم', en: "When I'm upset, this is how I calm down" },
      { id: 'ht3', fa: 'یه چیزی که هنوز دارم روش کار می‌کنم', en: "Something I'm still working on" },
      { id: 'ht4', fa: 'صادقانه‌ترین چیزی که می‌تونم درباره‌ی خودم بگم', en: "The most honest thing I can say about myself" },
      { id: 'ht5', fa: 'چیزی که از یه رابطه‌ی قبلی یاد گرفتم', en: "Something a past relationship taught me" },
      { id: 'ht6', fa: 'وقتی که فهمیدم باید چیزی رو عوض کنم', en: "The moment I realized I needed to change something" },
    ],
  },
  {
    category: 'humor',
    labelFa: 'شوخی و خنده',
    labelEn: 'Humor',
    stems: [
      { id: 'hu1', fa: 'شوخی‌ای که هیچ‌وقت خسته نمی‌شم تکرارش کنم', en: "The joke I never get tired of repeating" },
      { id: 'hu2', fa: 'چیزی که بی‌دلیل می‌خندونتم', en: "Something that makes me laugh for no reason" },
      { id: 'hu3', fa: 'خنده‌دارترین اتفاقی که سر کارم افتاده', en: "The funniest thing that's happened at work" },
      { id: 'hu4', fa: 'اگه یه شخصیت کارتونی بودم، این بودم چون', en: "If I were a cartoon character, I'd be this one because" },
      { id: 'hu5', fa: 'بامزه‌ترین عادت عجیبم', en: "My funniest weird habit" },
      { id: 'hu6', fa: 'جمله‌ای که خانواده‌ام همیشه بهم می‌گن', en: "The line my family always says about me" },
    ],
  },
  {
    category: 'about_me',
    labelFa: 'درباره‌ی من',
    labelEn: 'About me',
    stems: [
      { id: 'am1', fa: 'فیلمی که هر بار می‌بینمش بازم گریه‌م می‌گیره', en: "The movie that still makes me cry every time" },
      { id: 'am2', fa: 'چیزی که هیچ‌وقت ازش خسته نمی‌شم', en: "Something I never get tired of" },
      { id: 'am3', fa: 'یه هدف که دارم روش کار می‌کنم', en: "A goal I'm currently working toward" },
      { id: 'am4', fa: 'چیزی که بیشتر آدم‌ها درباره‌ام نمی‌دونن', en: "Something most people don't know about me" },
      { id: 'am5', fa: 'جایی که بیشتر از همه‌جا حس آرامش می‌کنم', en: "The place where I feel most at peace" },
      { id: 'am6', fa: 'چیزی که این روزها دارم یاد می‌گیرم', en: "Something I'm learning these days" },
    ],
  },
  {
    category: 'date_night',
    labelFa: 'شب قرار',
    labelEn: 'Date night',
    stems: [
      { id: 'dn1', fa: 'قرار اول ایده‌آلم از نظر من اینه', en: "My idea of a perfect first date" },
      { id: 'dn2', fa: 'رستورانی که همیشه پیشنهادش می‌دم', en: "The restaurant I always recommend" },
      { id: 'dn3', fa: 'بهترین راه برای تحت‌تأثیر قرار دادنم', en: "The best way to impress me" },
      { id: 'dn4', fa: 'فعالیتی که دوست دارم توی یه قرار امتحان کنیم', en: "An activity I'd love to try on a date" },
      { id: 'dn5', fa: 'چیزی که قرارهای اول رو برام به‌یادموندنی می‌کنه', en: "What makes a first date memorable for me" },
      { id: 'dn6', fa: 'اگه قراره شام بپزم، این رو درست می‌کنم', en: "If I'm cooking dinner, this is what I'll make" },
    ],
  },
  {
    category: 'self_care',
    labelFa: 'مراقبت از خودم',
    labelEn: 'Self-care',
    stems: [
      { id: 'sc1', fa: 'روشی که با استرس کنار میام', en: "How I deal with stress" },
      { id: 'sc2', fa: 'عادتی که این اواخر روی زندگیم تأثیر مثبت گذاشته', en: "A habit that's recently improved my life" },
      { id: 'sc3', fa: 'چیزی که هر روز صبح انجامش می‌دم', en: "Something I do every morning" },
      { id: 'sc4', fa: 'جایی که می‌رم تا ذهنم رو خالی کنم', en: "Where I go to clear my head" },
      { id: 'sc5', fa: 'چیزی که این روزها دارم برای خودم روش کار می‌کنم', en: "Something I'm working on for myself these days" },
      { id: 'sc6', fa: 'بهترین نصیحتی که گرفتم و همیشه یادمه', en: "The best advice I've received and still remember" },
    ],
  },
  {
    category: 'lets_talk',
    labelFa: 'بیا حرف بزنیم',
    labelEn: "Let's talk",
    stems: [
      { id: 'lt1', fa: 'موضوعی که می‌تونم ساعت‌ها درباره‌اش حرف بزنم', en: "A topic I could talk about for hours" },
      { id: 'lt2', fa: 'یه سؤال که همیشه از آدم‌های جدید می‌پرسم', en: "A question I always ask new people" },
      { id: 'lt3', fa: 'نظری دارم که ممکنه باهاش مخالف باشی', en: "An opinion I have that you might disagree with" },
      { id: 'lt4', fa: 'چیزی که دوست دارم نظرت رو درباره‌اش بدونم', en: "Something I'd love to hear your take on" },
      { id: 'lt5', fa: 'یه بحث که همیشه با دوستام دارم', en: "A debate I always end up having with friends" },
      { id: 'lt6', fa: 'پیشنهاد بده، من قبولش می‌کنم', en: "Suggest something, and I'll say yes" },
    ],
  },
  {
    category: 'nostalgia',
    labelFa: 'خاطره‌بازی',
    labelEn: 'Nostalgia',
    stems: [
      { id: 'no1', fa: 'بهترین خاطره‌ی دوران مدرسه‌ام', en: "My best memory from school" },
      { id: 'no2', fa: 'سفری که همیشه یادم می‌مونه', en: "A trip I'll always remember" },
      { id: 'no3', fa: 'بزرگ‌ترین ریسکی که تا حالا کردم', en: "The biggest risk I've ever taken" },
      { id: 'no4', fa: 'چیزی که به خودِ ده‌سال‌پیشم نصیحت می‌کردم', en: "What I'd tell myself ten years ago" },
      { id: 'no5', fa: 'خاطره‌ای که هنوز باعث خنده‌ام می‌شه', en: "A memory that still makes me laugh" },
      { id: 'no6', fa: 'چیزی که در کودکی عاشقش بودم و هنوزم هستم', en: "Something I loved as a kid and still do" },
    ],
  },
  {
    category: 'my_world',
    labelFa: 'دنیای من',
    labelEn: 'My world',
    stems: [
      { id: 'mw1', fa: 'آدمی که بیشترین تأثیر رو روی زندگیم گذاشته', en: "The person who's influenced my life the most" },
      { id: 'mw2', fa: 'چیزی که خانواده‌ام همیشه بهش اهمیت می‌داد', en: "Something my family always valued" },
      { id: 'mw3', fa: 'جایی که اگه بتونم هر جا زندگی کنم، اونجا رو انتخاب می‌کنم', en: "Where I'd live if I could live anywhere" },
      { id: 'mw4', fa: 'کتاب یا فیلمی که نگاهم به زندگی رو عوض کرد', en: "The book or movie that changed how I see life" },
      { id: 'mw5', fa: 'چیزی که برام از خیلی چیزای دیگه مهم‌تره', en: "Something that matters more to me than almost anything" },
      { id: 'mw6', fa: 'دوستای صمیمیم این‌جوری توصیفم می‌کنن', en: "How my close friends would describe me" },
    ],
  },
  {
    category: 'who_i_want',
    labelFa: 'کسی که می‌خوام',
    labelEn: 'Who I want',
    stems: [
      { id: 'wiw1', fa: 'چیزی که توی یه رابطه برام از همه مهم‌تره', en: "The thing that matters most to me in a relationship" },
      { id: 'wiw2', fa: 'دنبال کسی‌ام که این‌جوری با زندگی روبه‌رو می‌شه', en: "I'm looking for someone who approaches life like this" },
      { id: 'wiw3', fa: 'چیزی که برام غیرقابل‌گذشت‌ـه', en: "Something that's a dealbreaker for me" },
      { id: 'wiw4', fa: 'می‌دونم باهم جور در میایم اگه', en: "I'll know we click if" },
      { id: 'wiw5', fa: 'چیزی که دوست دارم طرف مقابلم باهام به اشتراک بذاره', en: "Something I'd love to share with a partner" },
      { id: 'wiw6', fa: 'تنها چیزی که واقعاً ازت می‌خوام اینه که', en: "The only thing I really want from you is" },
    ],
  },
];

/** The 10th category — a recorded answer instead of text. Not a Prisma
 * `PromptCategory` member since it's modeled via the separate `VoicePrompt`
 * table, but shares the same picker UI/mechanic. */
export const VOICE_PROMPT_STEMS: PromptStem[] = [
  { id: 'vp1', fa: 'اسمم رو این‌جوری درست تلفظ کن', en: "Here's how to actually pronounce my name" },
  { id: 'vp2', fa: 'آهنگی که این روزها زیاد گوش می‌دم', en: "A song I've been playing on repeat lately" },
  { id: 'vp3', fa: 'یه جوک کوتاه که همیشه می‌گم', en: "A short joke I always tell" },
  { id: 'vp4', fa: 'صدام رو این‌جوری توصیف می‌کنن', en: "This is how people describe my voice" },
  { id: 'vp5', fa: 'یه جمله به زبونی غیر از فارسی', en: "A sentence in a language other than Farsi" },
  { id: 'vp6', fa: 'فکری که همین الان توی ذهنمه', en: "A thought that's on my mind right now" },
];

export function findPromptStem(id: string): PromptStem | undefined {
  for (const cat of PROMPT_BANK) {
    const found = cat.stems.find((s) => s.id === id);
    if (found) return found;
  }
  return VOICE_PROMPT_STEMS.find((s) => s.id === id);
}
