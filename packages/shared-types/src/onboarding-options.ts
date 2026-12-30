export interface LabeledOption<T extends string> {
  value: T;
  labelFa: string;
  labelEn: string;
}

export type Gender = 'male' | 'female';

export type RelationshipGoal =
  | 'long_term'
  | 'life_partner'
  | 'casual'
  | 'meeting_people'
  | 'marriage'
  | 'friendship'
  | 'prefer_not_to_say';

export const RELATIONSHIP_GOALS: LabeledOption<RelationshipGoal>[] = [
  { value: 'long_term', labelFa: 'رابطه بلندمدت', labelEn: 'Long-term relationship' },
  { value: 'life_partner', labelFa: 'همسر زندگی', labelEn: 'Life partner' },
  { value: 'casual', labelFa: 'قرارهای تفریحی', labelEn: 'Casual dates' },
  { value: 'meeting_people', labelFa: 'آشنایی با افراد جدید', labelEn: 'Meeting new people' },
  { value: 'marriage', labelFa: 'ازدواج', labelEn: 'Marriage' },
  { value: 'friendship', labelFa: 'دوست ساده', labelEn: 'Just friends' },
  { value: 'prefer_not_to_say', labelFa: 'ترجیح می‌دم نگم', labelEn: 'Prefer not to say' },
];

export type DegreeLevel = 'high_school' | 'bachelor' | 'master' | 'prefer_not_to_say';

export const DEGREE_LEVELS: LabeledOption<DegreeLevel>[] = [
  { value: 'high_school', labelFa: 'دبیرستان', labelEn: 'High school' },
  { value: 'bachelor', labelFa: 'مدرک دانشگاهی', labelEn: "Bachelor's degree" },
  { value: 'master', labelFa: 'فوق لیسانس', labelEn: "Master's degree" },
  { value: 'prefer_not_to_say', labelFa: 'ترجیح نمی‌دم بگم', labelEn: 'Prefer not to say' },
];

export const PARTNER_VALUES: LabeledOption<string>[] = [
  { value: 'ambition', labelFa: 'بلندپروازی', labelEn: 'Ambition' },
  { value: 'confidence', labelFa: 'اعتمادبه‌نفس', labelEn: 'Confidence' },
  { value: 'curiosity', labelFa: 'کنجکاوی', labelEn: 'Curiosity' },
  { value: 'generosity', labelFa: 'سخاوت', labelEn: 'Generosity' },
  { value: 'empathy', labelFa: 'همدلی', labelEn: 'Empathy' },
  { value: 'emotional_intelligence', labelFa: 'هوش هیجانی', labelEn: 'Emotional intelligence' },
  { value: 'humor', labelFa: 'شوخ‌طبعی', labelEn: 'Humor' },
  { value: 'humility', labelFa: 'فروتنی', labelEn: 'Humility' },
  { value: 'gratitude', labelFa: 'قدردانی', labelEn: 'Gratitude' },
  { value: 'loyalty', labelFa: 'وفاداری', labelEn: 'Loyalty' },
  { value: 'leadership', labelFa: 'رهبری', labelEn: 'Leadership' },
  { value: 'kindness', labelFa: 'مهربانی', labelEn: 'Kindness' },
  { value: 'playfulness', labelFa: 'بازیگوشی', labelEn: 'Playfulness' },
  { value: 'optimism', labelFa: 'خوش‌بینی', labelEn: 'Optimism' },
  { value: 'open_mindedness', labelFa: 'روشن‌فکری', labelEn: 'Open-mindedness' },
  { value: 'wit', labelFa: 'طعنه و زبان‌درازی', labelEn: 'Wit' },
];
export const PARTNER_VALUES_REQUIRED_COUNT = 3;

export const INTERESTS: LabeledOption<string>[] = [
  { value: 'new_cities', labelFa: 'گشتن در شهرهای جدید', labelEn: 'Exploring new cities' },
  { value: 'skiing', labelFa: 'اسکی', labelEn: 'Skiing' },
  { value: 'baking', labelFa: 'شیرینی‌پزی', labelEn: 'Baking' },
  { value: 'camping', labelFa: 'کمپینگ', labelEn: 'Camping' },
  { value: 'concerts', labelFa: 'کنسرت', labelEn: 'Concerts' },
  { value: 'yoga', labelFa: 'یوگا', labelEn: 'Yoga' },
  { value: 'food', labelFa: 'غذاگردی', labelEn: 'Foodie adventures' },
  { value: 'country_music', labelFa: 'موسیقی کانتری', labelEn: 'Country music' },
  { value: 'rnb', labelFa: 'آر اند بی', labelEn: 'R&B' },
  { value: 'crafts', labelFa: 'کاردستی', labelEn: 'Crafts' },
  { value: 'dogs', labelFa: 'سگ‌ها', labelEn: 'Dogs' },
  { value: 'dancing', labelFa: 'رقص', labelEn: 'Dancing' },
  { value: 'vegetarian', labelFa: 'گیاه‌خواری', labelEn: 'Vegetarian cooking' },
  { value: 'gardening', labelFa: 'باغبانی', labelEn: 'Gardening' },
  { value: 'festivals', labelFa: 'فستیوال‌ها', labelEn: 'Festivals' },
  { value: 'cats', labelFa: 'گربه‌ها', labelEn: 'Cats' },
  { value: 'coffee', labelFa: 'قهوه', labelEn: 'Coffee' },
  { value: 'horror', labelFa: 'ژانر ترسناک', labelEn: 'Horror movies' },
  { value: 'art', labelFa: 'هنر', labelEn: 'Art' },
  { value: 'hiking', labelFa: 'کوهنوردی و طبیعت', labelEn: 'Hiking & nature' },
  { value: 'museums', labelFa: 'موزه و گالری', labelEn: 'Museums & galleries' },
  { value: 'tennis', labelFa: 'تنیس', labelEn: 'Tennis' },
  { value: 'writing', labelFa: 'نوشتن', labelEn: 'Writing' },
  { value: 'photography', labelFa: 'عکاسی', labelEn: 'Photography' },
];
export const INTERESTS_REQUIRED_COUNT = 5;

export type SmokingHabit = 'no' | 'sometimes' | 'yes' | 'prefer_not_to_say';

export const SMOKING_HABITS: LabeledOption<SmokingHabit>[] = [
  { value: 'no', labelFa: 'نه، سیگار نمی‌کشم', labelEn: "No, I don't smoke" },
  { value: 'sometimes', labelFa: 'گاهی', labelEn: 'Sometimes' },
  { value: 'yes', labelFa: 'بله', labelEn: 'Yes' },
  { value: 'prefer_not_to_say', labelFa: 'ترجیح می‌دم نگم', labelEn: 'Prefer not to say' },
];

export type WantsKids = 'yes' | 'no' | 'not_sure' | 'prefer_not_to_say';

export const WANTS_KIDS_OPTIONS: LabeledOption<WantsKids>[] = [
  { value: 'yes', labelFa: 'می‌خوام بچه‌دار بشم', labelEn: 'I want kids' },
  { value: 'no', labelFa: 'نمی‌خوام بچه‌دار بشم', labelEn: "I don't want kids" },
  { value: 'not_sure', labelFa: 'مطمئن نیستم', labelEn: 'Not sure yet' },
  { value: 'prefer_not_to_say', labelFa: 'ترجیح می‌دم نگم', labelEn: 'Prefer not to say' },
];

export const LANGUAGES: LabeledOption<string>[] = [
  { value: 'en', labelFa: 'انگلیسی', labelEn: 'English' },
  { value: 'fa', labelFa: 'فارسی', labelEn: 'Persian' },
  { value: 'ar', labelFa: 'عربی', labelEn: 'Arabic' },
  { value: 'de', labelFa: 'آلمانی', labelEn: 'German' },
  { value: 'fr', labelFa: 'فرانسوی', labelEn: 'French' },
  { value: 'es', labelFa: 'اسپانیایی', labelEn: 'Spanish' },
  { value: 'it', labelFa: 'ایتالیایی', labelEn: 'Italian' },
  { value: 'zh', labelFa: 'چینی', labelEn: 'Chinese' },
  { value: 'ru', labelFa: 'روسی', labelEn: 'Russian' },
  { value: 'pt', labelFa: 'پرتغالی', labelEn: 'Portuguese' },
  { value: 'tr', labelFa: 'ترکی', labelEn: 'Turkish' },
  { value: 'hi', labelFa: 'هندی', labelEn: 'Hindi' },
  { value: 'ko', labelFa: 'کره‌ای', labelEn: 'Korean' },
  { value: 'ja', labelFa: 'ژاپنی', labelEn: 'Japanese' },
  { value: 'nl', labelFa: 'هلندی', labelEn: 'Dutch' },
  { value: 'sv', labelFa: 'سوئدی', labelEn: 'Swedish' },
  { value: 'pl', labelFa: 'لهستانی', labelEn: 'Polish' },
  { value: 'el', labelFa: 'یونانی', labelEn: 'Greek' },
  { value: 'he', labelFa: 'عبری', labelEn: 'Hebrew' },
  { value: 'vi', labelFa: 'ویتنامی', labelEn: 'Vietnamese' },
];
