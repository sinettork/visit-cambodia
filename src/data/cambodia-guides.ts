import type { Lang } from "../lib/i18n";

type Copy = Record<Lang, string>;
const tourismTip = (id: number) => "https://ctb.gov.kh/travel-tips/" + id;

export interface LocalTopic {
  title: Copy;
  body: Copy;
  source: string;
  khmerSource: string;
}

interface RegionalDish extends LocalTopic {
  slug: string;
  storyPhoto: string;
  region: Copy;
  provinces: string[];
}

export const regionalDishes: RegionalDish[] = [
  {
    slug: "num-banh-chok-teuk-prahok",
    storyPhoto: "siem-reap",
    region: { en: "Siem Reap", km: "សៀមរាប" },
    provinces: ["siem-reap"],
    title: { en: "Num banh chok teuk prahok", km: "នំបញ្ចុកទឹកប្រហុក" },
    body: {
      en: "In Siem Reap, try rice noodles with grilled catfish and blanched greens such as water spinach. The savoury dressing gets its flavour from prahok, a fermented fish paste.",
      km: "នៅសៀមរាប គេនិយមញ៉ាំនំបញ្ចុកទឹកប្រហុកជាមួយត្រីអាំង ជាពិសេសត្រីអណ្ដែង និងបន្លែស្រុះដូចជាត្រកួន។ ទឹកប្រហុកផ្ដល់រសជាតិប្រៃ និងក្លិនឈ្ងុយប្លែក។",
    },
    source: tourismTip(29),
    khmerSource: "https://www.kampucheathmey.com/kpt-plus/431310",
  },
  {
    slug: "num-banh-chok-teuk-mhech",
    storyPhoto: "kampot",
    region: { en: "Kampot", km: "កំពត" },
    provinces: ["kampot"],
    title: { en: "Num banh chok teuk m’hech", km: "នំបញ្ចុកទឹកម្ហិច" },
    body: {
      en: "In Kampot’s Teuk Chhou district, look for stalls that make the rice noodles to order. The cook serves them straight away in a hot broth of sea fish and spring onions.",
      km: "នៅស្រុកទឹកឈូ ខេត្តកំពត សាករកហាងដែលរោយនំបញ្ចុកភ្លាមៗពេលមានភ្ញៀវកុម្ម៉ង់។ គេស្រង់សរសៃនំដាក់ចាន រួចដួសទឹកសម្លត្រីសមុទ្រក្ដៅៗដែលមានក្លិនឈ្ងុយស្លឹកខ្ទឹមចាក់ពីលើ។",
    },
    source: tourismTip(35),
    khmerSource: "https://www.information.gov.kh/articles/115680",
  },
  {
    slug: "kralan",
    storyPhoto: "market",
    region: { en: "Kratie and Battambang", km: "ក្រចេះ និងបាត់ដំបង" },
    provinces: ["kratie", "battambang"],
    title: { en: "Kralan", km: "ក្រឡាន" },
    body: {
      en: "Look for rows of bamboo tubes leaning over hot coals in Thma Kreae in Kratie or Samraong Knong in Battambang. Peel back the bamboo to eat the sticky rice roasted inside.",
      km: "នៅថ្មគ្រែ ខេត្តក្រចេះ និងសំរោងក្នុង ខេត្តបាត់ដំបង អ្នកអាចឃើញបំពង់ឫស្សីតម្រៀបជាជួរផ្អៀងទៅរកភ្លើង។ ពេលក្រឡានឆ្អិន គេបកសំបកឫស្សីចេញបន្តិចម្ដងៗ ដើម្បីញ៉ាំបាយដំណើបនៅខាងក្នុង។",
    },
    source: tourismTip(7),
    khmerSource: "https://kratie.info.gov.kh/km/article/019fd225-10ee-7000-914d-3cc5d81749e1",
  },
  {
    slug: "samlor-prong",
    storyPhoto: "mondulkiri",
    region: { en: "Mondulkiri", km: "មណ្ឌលគិរី" },
    provinces: ["mondulkiri"],
    title: { en: "Samlor prong", km: "សម្លប្រូង" },
    body: {
      en: "Bunong cooks in Mondulkiri use a length of fresh bamboo as a pot for this soup. Recipes vary. One version combines grilled fish with eggplant, chillies and local herbs.",
      km: "ជនជាតិដើមភាគតិចពូនងនៅមណ្ឌលគិរីប្រើបំពង់ឫស្សីខ្ចីជំនួសឆ្នាំងសម្រាប់ចម្អិនសម្លប្រូង។ គ្រឿងផ្សំអាចខុសគ្នាតាមគ្រួសារ។ អ្នកខ្លះដាក់ត្រីអាំង ត្រប់ ម្ទេស និងជីក្នុងស្រុក។",
    },
    source: tourismTip(44),
    khmerSource: "https://focus-cambodia.com/km/article/mondulkiri-a-taste-of-samlor-prong-and-indigenous-bunong-culture-2/",
  },
];

export const traditionalArts: LocalTopic[] = [
  {
    title: { en: "Sbek Thom shadow theatre", km: "ល្ខោនស្រមោលស្បែកធំ" },
    body: {
      en: "Watch the dancers as well as the shadows. The leather figures have no moving joints. The dancers’ steps and gestures bring scenes from the Reamker, the Khmer telling of the Ramayana, to life on the screen.",
      km: "ពេលទស្សនាល្ខោនស្បែកធំ សូមសង្កេតទាំងស្រមោលលើផ្ទាំងស និងកាយវិការរបស់អ្នកសម្ដែង។ រូបឆ្លាក់លើផ្ទាំងស្បែកគ្មានសន្លាក់កម្រើកទេ។ អ្នកសម្ដែងលើកផ្ទាំងស្បែករាំតាមចង្វាក់ភ្លេង ដើម្បីបង្ហាញឈុតឆាកក្នុងរឿងរាមកេរ្តិ៍។",
    },
    source: tourismTip(8),
    khmerSource: "https://mcfa.gov.kh/km/world-heritage/khmer-shadow-theatre/",
  },
  {
    title: { en: "Writing on palm leaves", km: "ការចារសាស្ត្រាស្លឹករឹត" },
    body: {
      en: "Look closely at the fine lines of a palm-leaf manuscript. A scribe scratches each letter into a dried, smoothed leaf with a stylus. Rubbing ink across the surface and wiping it away leaves the letters dark in the grooves.",
      km: "បើពិនិត្យមើលសាស្ត្រាស្លឹករឹតឱ្យជិត អ្នកនឹងឃើញស្នាមចារតូចៗ។ អ្នកចារប្រើដែកចារឆូសជាតួអក្សរលើស្លឹករឹតដែលហាលស្ងួត និងខាត់ឱ្យរលោង។ បន្ទាប់មក គេលាបទឹកខ្មៅ ហើយជូតចេញ ទុកឱ្យពណ៌ខ្មៅជាប់ក្នុងស្នាមចារ។",
    },
    source: tourismTip(36),
    khmerSource: "https://apsaraauthority.gov.kh/2024/02/19/skill-of-inscribing-palm-leaf-manuscripts/",
  },
];

const placeHighlights: Partial<Record<string, Copy & { source: string }>> = {
  "koh-ker-pyramid": {
    en: "From the base of Prasat Prang, count the seven tiers of the pyramid. At nearby Prasat Krahom, look for the deep red brickwork that gives the temple its name.",
    km: "ពីជើងប្រាសាទប្រាង្គ សាកល្បងរាប់ថ្នាក់ទាំងប្រាំពីររបស់ប្រាសាទ។ នៅប្រាសាទក្រហមក្បែរនោះ សូមសង្កេតពណ៌ឥដ្ឋក្រហមចាស់ដែលជាប្រភពនៃឈ្មោះប្រាសាទនេះ។",
    source: tourismTip(4),
  },
  "sambor-prei-kuk": {
    en: "Look for brick towers with eight sides as you walk between the temple groups. In the southern group, Prasat Yeay Poan, follow the tree roots as they weave through the brick walls.",
    km: "ពេលដើរទស្សនាក្រុមប្រាសាទនានា សាករកមើលតួប្រាសាទឥដ្ឋដែលមានជ្រុងប្រាំបី។ នៅក្រុមប្រាសាទយាយព័ន្ធខាងត្បូង សូមសង្កេតឫសឈើដែលចាក់ស្រេះតាមជញ្ជាំងឥដ្ឋ។",
    source: tourismTip(21),
  },
  "national-museum-cambodia": {
    en: "Choose a sculpture from before the Angkor period and compare it with an Angkorian one. Look at the hands, the way the fabric falls and the expression on each face.",
    km: "សាកជ្រើសរើសរូបចម្លាក់មួយពីសម័យមុនអង្គរ មកប្រៀបធៀបនឹងរូបចម្លាក់សម័យអង្គរ។ សូមសង្កេតកាយវិការដៃ ផ្នត់សំពត់ និងទឹកមុខរបស់រូបចម្លាក់នីមួយៗ។",
    source: tourismTip(25),
  },
  "la-plantation-pepper-farm": {
    en: "At a tasting, compare the aromas of black, red and white Kampot pepper. Ask about fresh peppercorns preserved in salt and notice how their texture differs from dried pepper.",
    km: "ពេលភ្លក់ម្រេច សាកប្រៀបធៀបក្លិនម្រេចកំពតខ្មៅ ក្រហម និងស។ សួរមគ្គុទ្ទេសក៍អំពីម្រេចស្រស់ផ្អាប់អំបិល ហើយសាកសង្កេតមើលថា ពេលទំពាវាខុសពីម្រេចស្ងួតយ៉ាងណា។",
    source: tourismTip(20),
  },
  "kampi-dolphins-kratie": {
    en: "At Kampi, ask the boat operator to point out the deep pools in the Mekong. Watch the surface for the brief curve of an Irrawaddy dolphin’s back as it comes up for air.",
    km: "នៅកាំពី សូមសួរអ្នកបើកទូកឱ្យជួយចង្អុលបង្ហាញអន្លង់ជ្រៅៗក្នុងទន្លេមេគង្គ។ សង្កេតមើលផ្ទៃទឹក ក្រែងបានឃើញខ្នងផ្សោតផុសឡើងមួយភ្លែតពេលវាងើបដកដង្ហើម។",
    source: tourismTip(10),
  },
  "bayon-temple": {
    en: "After looking up at Bayon’s stone faces, walk along the galleries. Among the battle scenes, look for carvings of people playing games and building temples during the reign of Jayavarman VII.",
    km: "ក្រោយពីគយគន់ព្រះភ័ក្ត្រថ្មនៅលើប្រាង្គប្រាសាទបាយ័ន សូមដើរមើលចម្លាក់ក្រឡោតទាបតាមជញ្ជាំងថែវ។ ក្រៅពីឈុតឆាកសង្គ្រាម សាករកមើលរូបមនុស្សលេងល្បែងកម្សាន្ត និងសាងសង់ប្រាសាទក្នុងរាជ្យព្រះបាទជ័យវរ្ម័នទី៧។",
    source: "https://apsaraauthority.gov.kh/2024/08/31/the-bas-reliefs-at-bayon-temple/",
  },
  "ta-prohm": {
    en: "Follow the roots of the giant spung trees down the walls and see where they slip between the stones. Jayavarman VII dedicated this Buddhist temple to his mother in 1186.",
    km: "សូមសង្កេតឫសដើមស្ពង់ធំៗដែលលូនតាមជញ្ជាំង ហើយចាក់ចូលតាមចន្លោះថ្មប្រាសាទ។ ព្រះបាទជ័យវរ្ម័នទី៧បានកសាងប្រាសាទព្រះពុទ្ធសាសនានេះនៅឆ្នាំ១១៨៦ ដើម្បីឧទ្ទិសថ្វាយព្រះមាតារបស់ព្រះអង្គ។",
    source: "https://apsaraauthority.gov.kh/2025/11/18/ta-prohm-temple-is-renowned/",
  },
};

// A local note only fills a gap in the requested language. Its citation travels with it.
export function placeHighlight(slug: string, lang: Lang, editorText?: string | null) {
  if (editorText?.trim()) return { text: editorText, source: undefined };
  const note = placeHighlights[slug];
  return note && { text: note[lang], source: note.source };
}
