export type PhraseCategory = {
  label: { en: string; km: string };
  category_km: string;
  category_en: string;
  phrases: Array<{
    audio: string;
    km: string;
    phonetic: string;
    en: string;
    // Alternative spellings and keywords for lookup, never shown as pronunciation.
    search?: string[];
  }>;
};

export const phrasebookCategories: PhraseCategory[] = [
  {
    label: { en: "Greetings", km: "ការគួរសម" },
    category_km: "ការគួរសម និងការសន្ទនាទូទៅ",
    category_en: "Greetings & Polite Essentials",
    phrases: [
      { audio: "hello", km: "សួស្ដី", phonetic: "Suos sdei", en: "Hello (informal)", search: ["sousdey", "suosdey", "susaday"] },
      { audio: "hello-formal", km: "ជម្រាបសួរ", phonetic: "Chum reap suor", en: "Hello (formal)", search: ["chom reap suor", "jom riab sua"] },
      { audio: "thank-you", km: "អរគុណ", phonetic: "Aw kun", en: "Thank you", search: ["orkun", "akun", "awkun"] },
      { audio: "thank-you-very-much", km: "អរគុណច្រើន", phonetic: "Aw kun chraen", en: "Thank you very much", search: ["orkun chran", "akun chran", "aw kun chran"] },
      { audio: "sorry", km: "សូមទោស", phonetic: "Soum toh", en: "Excuse me / Sorry", search: ["soum tou", "som toh"] },
      { audio: "goodbye-formal", km: "ជម្រាបលា", phonetic: "Chum reap lea", en: "Goodbye (formal)", search: ["chum reap la", "chum reap lia", "chom reap lea"] },
      { audio: "yes", km: "បាទ / ចាស", phonetic: "Baat (men) / Chaah (women)", en: "Yes", search: ["baht", "chaas"] },
      { audio: "no", km: "ទេ / អត់ទេ", phonetic: "Te / Ot te", en: "No" },
      { audio: "how-are-you", km: "សុខសប្បាយជាទេ?", phonetic: "Sok sabay chea te?", en: "How are you?", search: ["sok sabay te", "sok sabai"] },
      { audio: "fine", km: "សុខសប្បាយ", phonetic: "Sok sabay", en: "I’m fine", search: ["sok sabai"] },
    ],
  },
  {
    label: { en: "Dining", km: "អាហារ" },
    category_km: "ការកុម្ម៉ង់ម្ហូប និងភេសជ្ជៈ",
    category_en: "Dining & Ordering Food",
    phrases: [
      { audio: "local-dishes", km: "នៅទីនេះមានម្ហូបប្រចាំតំបន់អ្វីខ្លះ?", phonetic: "Nov ti nih mean m’hop pracham tamban avei khlah?", en: "What local dishes do you serve?" },
      { audio: "rice-noodles", km: "សុំនំបញ្ចុកមួយចាន", phonetic: "Som num banh chok muoy chan", en: "One bowl of Khmer rice noodles, please" },
      { audio: "prahok", km: "តើម្ហូបនេះមានប្រហុកទេ?", phonetic: "Tae m’hop nih mean prahok te?", en: "Does this contain prahok (fermented fish paste)?" },
      { audio: "bill", km: "សូមគិតលុយ", phonetic: "Soum keut luy", en: "The bill, please", search: ["soum kit luy", "check"] },
      { audio: "delicious", km: "ឆ្ងាញ់ណាស់", phonetic: "Chhnganh nah", en: "Delicious!", search: ["chnganh nas"] },
      { audio: "water", km: "សូមទឹកបរិសុទ្ធមួយដប", phonetic: "Soum teuk barisot muoy dap", en: "One bottle of water, please" },
      { audio: "no-sugar", km: "កុំដាក់ស្ករ", phonetic: "Kom dak skaw", en: "No sugar, please", search: ["kom dak skor"] },
      { audio: "no-chilli", km: "កុំដាក់ម្ទេស / អត់ហឹរ", phonetic: "Kom dak mteh / Ot haer", en: "No chili / Not spicy", search: ["mtes", "chilli"] },
      { audio: "vegetarian", km: "ខ្ញុំហូបបួស", phonetic: "Knyom houp buoh", en: "I’m vegetarian", search: ["khnhom houb buos", "ម្ហូបបួស"] },
      { audio: "menu", km: "សុំមើលបញ្ជីម្ហូបបានទេ?", phonetic: "Som meul banhchi m’hop ban te?", en: "May I see the menu?", search: ["មីនុយ", "ម៉ឺនុយ"] },
      { audio: "iced-coffee", km: "កាហ្វេទឹកដោះគោទឹកកក", phonetic: "Ka-fe teuk doh ko teuk kak", en: "Iced coffee with milk", search: ["cafe", "iced milk coffee"] },
    ],
  },
  {
    label: { en: "Shopping", km: "ការទិញឥវ៉ាន់" },
    category_km: "ការទិញឥវ៉ាន់ និងតថ្លៃនៅផ្សារ",
    category_en: "Shopping & Market Bargaining",
    phrases: [
      { audio: "price", km: "ថ្លៃប៉ុន្មាន?", phonetic: "Thlai ponman?", en: "How much is it?", search: ["price", "how much is this"] },
      { audio: "expensive", km: "ថ្លៃពេកហើយ", phonetic: "Thlai pek haey", en: "That’s too expensive" },
      { audio: "discount", km: "ចុះថ្លៃបន្តិចបានទេ?", phonetic: "Choh thlai bantech ban te?", en: "Could you lower the price a little?", search: ["discount"] },
      { audio: "take-this", km: "ខ្ញុំយកមួយនេះ", phonetic: "Knyom yok muoy nih", en: "I’ll take this one" },
      { audio: "larger-size", km: "មានទំហំធំជាងនេះទេ?", phonetic: "Mean tumhum thom cheang nih te?", en: "Do you have a larger size?" },
      { audio: "count-to-five", km: "មួយ ពីរ បី បួន ប្រាំ", phonetic: "Muoy, pii, bei, buon, pram", en: "1, 2, 3, 4, 5" },
      { audio: "tens", km: "ដប់ ម្ភៃ ហាសិប មួយរយ", phonetic: "Dap, mphei, ha-sep, muoy roy", en: "10, 20, 50, 100", search: ["mphay", "hahsib"] },
    ],
  },
  {
    label: { en: "Directions", km: "ទិសដៅ" },
    category_km: "ទិសដៅ និងការធ្វើដំណើរ",
    category_en: "Directions & Getting Around",
    phrases: [
      { audio: "fare", km: "ទៅទីនោះថ្លៃប៉ុន្មាន?", phonetic: "Tov ti nuh thlai ponman?", en: "How much to get there?" },
      { audio: "turn-left", km: "បត់ឆ្វេង", phonetic: "Bat chhveng", en: "Turn left" },
      { audio: "turn-right", km: "បត់ស្តាំ", phonetic: "Bat sdam", en: "Turn right" },
      { audio: "straight", km: "ទៅត្រង់", phonetic: "Tov trang", en: "Go straight" },
      { audio: "stop-here", km: "សូមឈប់នៅទីនេះ", phonetic: "Soum chhop nov ti nih", en: "Please stop here", search: ["chhob nov tinhe"] },
      { audio: "restroom", km: "បន្ទប់ទឹកនៅឯណា?", phonetic: "Bantup teuk nov ae na?", en: "Where is the restroom?" },
      { audio: "far", km: "ឆ្ងាយទេ?", phonetic: "Chhngay te?", en: "Is it far?" },
      { audio: "near", km: "ជិត", phonetic: "Chit", en: "Nearby", search: ["close"] },
    ],
  },
  {
    label: { en: "Hotels", km: "សណ្ឋាគារ" },
    category_km: "ការស្នាក់នៅសណ្ឋាគារ",
    category_en: "At the hotel",
    phrases: [
      { audio: "room-available", km: "មានបន្ទប់ទំនេរទេ?", phonetic: "Mean bantup tumnei te?", en: "Do you have a room available?" },
      { audio: "per-night", km: "មួយយប់ថ្លៃប៉ុន្មាន?", phonetic: "Muoy yup thlai ponman?", en: "How much per night?" },
      { audio: "reservation", km: "ខ្ញុំបានកក់បន្ទប់រួចហើយ។", phonetic: "Knyom ban kak bantup ruoch haey.", en: "I’ve booked a room.", search: ["reservation"] },
      { audio: "breakfast", km: "តើមានអាហារពេលព្រឹកទេ?", phonetic: "Tae mean aha pel preuk te?", en: "Is breakfast available?" },
      { audio: "luggage", km: "ខ្ញុំអាចទុកឥវ៉ាន់នៅទីនេះបានទេ?", phonetic: "Knyom ach tuk eyvan nov ti nih ban te?", en: "Can I leave my luggage here?", search: ["ផ្ញើអីវ៉ាន់", "អីវ៉ាន់"] },
    ],
  },
  {
    label: { en: "Help", km: "ជំនួយ" },
    category_km: "ស្ថានភាពសង្គ្រោះបន្ទាន់",
    category_en: "Emergencies & Help",
    phrases: [
      { audio: "help", km: "ជួយផង!", phonetic: "Chuoy phawng!", en: "Help!", search: ["chuoy phorng", "chuoy phong"] },
      { audio: "doctor", km: "ខ្ញុំត្រូវការជួបគ្រូពេទ្យ", phonetic: "Knyom trov ka chuob kru pet", en: "I need to see a doctor" },
      { audio: "hospital", km: "មន្ទីរពេទ្យនៅឯណា?", phonetic: "Monti pet nov ae na?", en: "Where is the hospital?" },
      { audio: "lost", km: "ខ្ញុំវង្វេងផ្លូវហើយ", phonetic: "Knyom vongveng plov haey", en: "I’m lost" },
      { audio: "call-police", km: "សូមទូរស័ព្ទទៅប៉ូលិស", phonetic: "Soum turasap tov poulih", en: "Please call the police" },
    ],
  },
];

const phrasesByAudio = new Map(phrasebookCategories.flatMap(group =>
  group.phrases.map(phrase => [phrase.audio, phrase] as const)
));

export function getPhrase(audio: string) {
  const phrase = phrasesByAudio.get(audio);
  if (!phrase) throw new Error("Unknown Khmer phrase: " + audio);
  return phrase;
}

export type EmergencyContact = {
  name_km: string;
  name_en: string;
  number: string;
  description_km: string;
  description_en: string;
  category: "police" | "medical" | "fire" | "hotline";
};

// National short codes and English support are published by the Tourist Police.
// See docs/travel-essentials.md for the source of each direct line.
export const quickContacts: EmergencyContact[] = [
  {
    name_km: "នគរបាលជាតិ",
    name_en: "Police",
    number: "117",
    description_km: "រាយការណ៍បទល្មើស ឬស្នើសុំជំនួយបន្ទាន់ពីនគរបាល",
    description_en: "Report a crime or request urgent police assistance.",
    category: "police",
  },
  {
    name_km: "កងពន្លត់អគ្គិភ័យ",
    name_en: "Fire",
    number: "118",
    description_km: "រាយការណ៍អគ្គិភ័យ និងស្នើសុំជំនួយសង្គ្រោះ",
    description_en: "Report a fire or request a rescue.",
    category: "fire",
  },
  {
    name_km: "រថយន្តសង្គ្រោះបន្ទាន់",
    name_en: "Ambulance",
    number: "119",
    description_km: "ស្នើសុំរថយន្តសង្គ្រោះបន្ទាន់",
    description_en: "Request an ambulance for a medical emergency.",
    category: "medical",
  },
  {
    name_km: "នគរបាលទេសចរណ៍",
    name_en: "Tourist Police",
    number: "016 654 736",
    description_km: "លេខទំនាក់ទំនងនាយកដ្ឋាននគរបាលទេសចរណ៍",
    description_en: "Tourism Police Department hotline for visitors.",
    category: "police",
  },
];

export const emergencyContacts: EmergencyContact[] = [
  ...quickContacts,
  {
    name_km: "ជំនួយជាភាសាអង់គ្លេស",
    name_en: "English assistance",
    number: "077 788 603",
    description_km: "ស្នើសុំព័ត៌មានអាសន្នជាភាសាអង់គ្លេសពីនគរបាលទេសចរណ៍",
    description_en: "Tourist Police emergency information in English.",
    category: "police",
  },
  {
    name_km: "មន្ទីរពេទ្យកាល់ម៉ែត",
    name_en: "Calmette Hospital",
    number: "+855 23 426 948",
    description_km: "លេខទំនាក់ទំនងទូទៅរបស់មន្ទីរពេទ្យនៅភ្នំពេញ",
    description_en: "General hospital enquiries in Phnom Penh.",
    category: "medical",
  },
  {
    name_km: "មន្ទីរពេទ្យរ៉ូយ៉ាល់ភ្នំពេញ",
    name_en: "Royal Phnom Penh Hospital",
    number: "+855 23 991 222",
    description_km: "ផ្នែកសង្គ្រោះបន្ទាន់នៅភ្នំពេញ",
    description_en: "Direct emergency line in Phnom Penh.",
    category: "medical",
  },
  {
    name_km: "មន្ទីរពេទ្យរ៉ូយ៉ាល់អង្គរ",
    name_en: "Royal Angkor International Hospital",
    number: "+855 12 235 888",
    description_km: "ផ្នែកសង្គ្រោះបន្ទាន់នៅសៀមរាប",
    description_en: "Direct emergency line in Siem Reap.",
    category: "medical",
  },
];
