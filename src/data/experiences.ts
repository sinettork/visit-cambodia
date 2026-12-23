import type { IconName } from "../lib/icons";
import type { Lang } from "../lib/i18n";

type Entry = {
  slug: string;
  group: "plan" | "practice" | "explore";
  photo: string;
  title: Record<Lang, string>;
  description: Record<Lang, string>;
  icon: IconName;
};

function entry<S extends string>(slug: S, group: Entry["group"], photo: string, icon: IconName,
  en: string, km: string, description: string, khmer: string) {
  return { slug, group, photo: photo.startsWith("/") ? photo : "/images/travel/" + photo + ".webp",
    icon, title: { en, km }, description: { en: description, km: khmer } };
}

export const activities = [
  entry("travel-style", "plan", "angkor-dawn", "compass", "Discover Your Cambodia", "ស្វែងរកដំណើរដែលអ្នកចូលចិត្ត",
    "Answer five questions to find your travel style, a route and a budget.", "ឆ្លើយសំណួរប្រាំ ដើម្បីស្វែងរករបៀបធ្វើដំណើរ ផ្លូវ និងថវិកា។"),
  entry("first-day", "practice", "siem-reap", "comments", "Your First Day in Cambodia", "ថ្ងៃដំបូងនៅកម្ពុជា",
    "Try five conversations in Khmer, from a greeting to a morning at the market.", "សាកល្បងសន្ទនាជាភាសាខ្មែរប្រាំវគ្គ ពីការស្វាគមន៍ដល់ការទិញឥវ៉ាន់នៅផ្សារ។"),
  entry("surprise", "explore", "bou-sra-waterfall", "shuffle", "Surprise Me", "សាកល្បងផ្សងសំណាង",
    "Let chance pick a place to visit and a detail to look for when you get there.", "សាកល្បងរកកន្លែងកម្សាន្តដោយចៃដន្យ និងរកមើលអ្វីដែលគួរឱ្យចាប់អារម្មណ៍។"),
  entry("riel", "practice", "kep-crab-market", "coins", "The 20,000 Riel Challenge", "ល្បងគណនាប្រាក់ ២០ ០០០ រៀល",
    "Can you count your change at a Cambodian market?", "សាកគណនាប្រាក់អាប់ពេលទិញឥវ៉ាន់នៅផ្សារ។"),
  entry("passport", "explore", "angkor-wat", "passport", "My Cambodia Passport", "លិខិតឆ្លងដែនកម្សាន្តរបស់ខ្ញុំ",
    "Collect a stamp for every experience you complete on this device.", "ប្រមូលត្រាសម្រាប់បទពិសោធន៍នីមួយៗដែលអ្នកបញ្ចប់លើឧបករណ៍នេះ។"),
  entry("sounds", "explore", "ta-prohm", "headphones", "Sounds of Cambodia", "សំឡេងនៃកម្ពុជា",
    "Listen to the streets of Siem Reap and the forest around Ta Prohm.", "ស្តាប់សំឡេងតាមផ្លូវនៅសៀមរាប និងព្រៃជុំវិញប្រាសាទតាព្រហ្ម។"),
  entry("angkor", "explore", "bayon-temple", "search", "Hidden Details of Angkor", "អាថ៌កំបាំងនៅអង្គរ",
    "Find three clues in a market scene carved into the walls of Bayon.", "ស្វែងរកតម្រុយបីក្នុងចម្លាក់ផ្សារនៅជញ្ជាំងប្រាសាទបាយ័ន។"),
  entry("local-stories", "explore", "kampong-luang-floating-village", "book-open", "Through Local Eyes", "កម្ពុជាតាមក្រសែភ្នែកអ្នកស្រុក",
    "Meet the people keeping forests and traditional crafts alive.", "ស្គាល់អ្នកថែរក្សាព្រៃឈើ និងសិប្បកម្មប្រពៃណីខ្មែរ។"),
  entry("taste", "plan", "/images/food/fish-amok.jpg", "dining", "Find Your Khmer Dish", "ស្វែងរកម្ហូបខ្មែរដែលអ្នកចូលចិត្ត",
    "Choose a few flavors and learn how to order your match in Khmer.", "ជ្រើសរើសរសជាតិ និងរៀនកុម្ម៉ង់ម្ហូបជាភាសាខ្មែរ។"),
  entry("seasons", "explore", "kampong-chhnang-floating-villages", "water", "One Lake, Two Seasons", "បឹងមួយ រដូវពីរ",
    "Slide between wet and dry seasons to see Tonlé Sap change from space.", "អូសមើលបម្រែបម្រួលបឹងទន្លេសាបពីលំហនៅរដូវវស្សា និងរដូវប្រាំង។"),
  entry("krama", "practice", "festival", "table-cells", "Make a Krama Postcard", "បង្កើតកាតប៉ុស្តាល់ក្រមា",
    "Weave a checked pattern and send a greeting from Cambodia.", "ត្បាញក្រឡាក្រមា និងផ្ញើពាក្យសួរស្ដីពីកម្ពុជា។"),
  entry("etiquette", "practice", "royal-palace", "hands-praying", "Before You Visit", "មុនមកកម្សាន្ត",
    "Practice everyday etiquette for homes, portraits and pagodas.", "សាកល្បងសុជីវធម៌ពេលទៅលេងផ្ទះគេ ថតរូប និងចូលវត្ត។"),
  entry("budget", "plan", "phnom-penh-river", "wallet", "How Far Will $500 Go?", "ថវិកា ៥០០ ដុល្លារ ដើរលេងបានប៉ុន្មានថ្ងៃ?",
    "See how many days your budget buys in three travel styles.", "គណនាចំនួនថ្ងៃតាមថវិកា និងរបៀបធ្វើដំណើរបីបែប។"),
  entry("after-angkor", "plan", "island", "route", "After Angkor", "ក្រោយទស្សនាអង្គរ",
    "Pick your next stop from Siem Reap with travel time built in.", "ជ្រើសរើសគោលដៅបន្ទាប់ពីសៀមរាប ដោយគិតពេលធ្វើដំណើរផង។"),
  entry("today", "explore", "kampot", "sun", "Cambodia Today", "កម្ពុជាថ្ងៃនេះ",
    "A new place, flavor or Khmer phrase every morning in Cambodia.", "ស្វែងយល់ពីទីកន្លែង រសជាតិ ឬឃ្លាខ្មែរថ្មីរៀងរាល់ព្រឹក។"),
] satisfies Entry[];

export type Activity = typeof activities[number];
export type ActivitySlug = Activity["slug"];
export const quests = activities.filter(a => a.slug !== "passport");
