export type PhraseCategory = {
  label: { en: string; km: string };
  category_km: string;
  category_en: string;
  phrases: Array<{
    km: string;
    phonetic: string;
    en: string;
  }>;
};

export const phrasebookCategories: PhraseCategory[] = [
  {
    label: { en: "Greetings", km: "ការគួរសម" },
    category_km: "ការគួរសម និងការសន្ទនាទូទៅ",
    category_en: "Greetings & Polite Essentials",
    phrases: [
      { km: "សួស្ដី", phonetic: "Suos sdei", en: "Hello (informal)" },
      { km: "ជំរាបសួរ", phonetic: "Chum reap suor", en: "Hello (formal)" },
      { km: "អរគុណ", phonetic: "Orkun", en: "Thank you" },
      { km: "អរគុណច្រើន", phonetic: "Orkun Chran", en: "Thank you very much" },
      { km: "សូមទោស", phonetic: "Soum Tou", en: "Excuse me / Sorry" },
      { km: "ជំរាបលា", phonetic: "Chum reap lea", en: "Goodbye (formal)" },
      { km: "បាទ / ចាស", phonetic: "Baht (Male) / Chaas (Female)", en: "Yes" },
      { km: "ទេ / អត់ទេ", phonetic: "Te / Ot Te", en: "No" },
      { km: "សុខសប្បាយជាទេ?", phonetic: "Sok Sabay Te?", en: "How are you?" },
      { km: "សុខសប្បាយ", phonetic: "Sok Sabay", en: "I am fine" },
    ],
  },
  {
    label: { en: "Dining", km: "អាហារ" },
    category_km: "ការកុម្ម៉ង់ម្ហូប និងភេសជ្ជៈ",
    category_en: "Dining & Ordering Food",
    phrases: [
      { km: "នៅទីនេះមានម្ហូបប្រចាំតំបន់អ្វីខ្លះ?", phonetic: "Nov ti nih mean m'hop pracham damban avei khlah?", en: "What local dishes do you serve?" },
      { km: "សុំនំបញ្ចុកមួយចាន", phonetic: "Som num banh chok muoy chan", en: "One bowl of Khmer rice noodles, please" },
      { km: "តើម្ហូបនេះមានប្រហុកទេ?", phonetic: "Tae m'hop nih mean prahok te?", en: "Does this dish contain prahok (fermented fish paste)?" },
      { km: "សូមគិតលុយ", phonetic: "Soum Kit Luy", en: "Check / Bill please" },
      { km: "ឆ្ងាញ់ណាស់", phonetic: "Chnganh Nas", en: "Very delicious!" },
      { km: "សូមទឹកបរិសុទ្ធមួយដប", phonetic: "Soum teuk borisoth muoy dop", en: "One bottle of water, please" },
      { km: "កុំដាក់ស្ករ", phonetic: "Kom Dak Skor", en: "No sugar please" },
      { km: "កុំដាក់ម្ទេស / អត់ហឹរ", phonetic: "Kom dak mtes / Ot haer", en: "No chili / Not spicy" },
      { km: "ខ្ញុំហូបបួស (ម្ហូបបួស)", phonetic: "Knhom Houb Buos (Mhoub Buos)", en: "I am vegetarian" },
      { km: "សូមមីនុយមួយ", phonetic: "Soum Menu Mouy", en: "Can I see the menu please?" },
      { km: "កាហ្វេទឹកដោះគោទឹកកក", phonetic: "Cafe Teuk Doh Kou Teuk Kork", en: "Iced milk coffee" },
    ],
  },
  {
    label: { en: "Shopping", km: "ការទិញឥវ៉ាន់" },
    category_km: "ការទិញឥវ៉ាន់ និងតថ្លៃនៅផ្សារ",
    category_en: "Shopping & Market Bargaining",
    phrases: [
      { km: "ថ្លៃប៉ុន្មាន?", phonetic: "Tlay Ponman?", en: "How much is this?" },
      { km: "ថ្លៃពេកហើយ", phonetic: "Tlay Pek Haey", en: "Too expensive" },
      { km: "ចុះថ្លៃបន្តិចបានទេ?", phonetic: "Choh Tlay Bonteh Ban Te?", en: "Can you give a small discount?" },
      { km: "ខ្ញុំយកមួយនេះ", phonetic: "Knhom Yok Mouy Nih", en: "I will take this one" },
      { km: "មានទំហំធំជាងនេះទេ?", phonetic: "Mean Tomhom Thom Cheang Nih Te?", en: "Do you have a larger size?" },
      { km: "មួយ ពីរ បី បួន ប្រាំ", phonetic: "Mouy, Pi, Bei, Buon, Pram", en: "1, 2, 3, 4, 5" },
      { km: "ដប់ ម្ភៃ ហាសិប មួយរយ", phonetic: "Dop, Mphay, Hahsib, Mouy Roy", en: "10, 20, 50, 100" },
    ],
  },
  {
    label: { en: "Directions", km: "ទិសដៅ" },
    category_km: "ទិសដៅ និងការធ្វើដំណើរ",
    category_en: "Directions & Getting Around",
    phrases: [
      { km: "ទៅ...ថ្លៃប៉ុន្មាន?", phonetic: "Tov [Destination] Tlay Ponman?", en: "How much to go to [Destination]?" },
      { km: "បត់ឆ្វេង", phonetic: "Bot Chhveng", en: "Turn left" },
      { km: "បត់ស្តាំ", phonetic: "Bot Sdam", en: "Turn right" },
      { km: "ទៅត្រង់", phonetic: "Tov Trang", en: "Go straight" },
      { km: "ឈប់នៅទីនេះ", phonetic: "Chhob Nov Tinhe", en: "Stop here please" },
      { km: "បន្ទប់ទឹកនៅឯណា?", phonetic: "Bantob Teuk Nov E Na?", en: "Where is the restroom?" },
      { km: "ឆ្ងាយទេ?", phonetic: "Chhngay Te?", en: "Is it far?" },
      { km: "ជិត", phonetic: "Chit", en: "Near / Close" },
    ],
  },
  {
    label: { en: "Hotels", km: "សណ្ឋាគារ" },
    category_km: "ការស្នាក់នៅសណ្ឋាគារ",
    category_en: "At the hotel",
    phrases: [
      { km: "មានបន្ទប់ទំនេរទេ?", phonetic: "Mean bantop tumne te?", en: "Do you have a room available?" },
      { km: "មួយយប់ថ្លៃប៉ុន្មាន?", phonetic: "Muoy yub thlai ponman?", en: "How much is it per night?" },
      { km: "ខ្ញុំបានកក់បន្ទប់រួចហើយ។", phonetic: "Khnhom ban kak bantop ruoch haey.", en: "I have a reservation." },
      { km: "តើមានអាហារពេលព្រឹកទេ?", phonetic: "Tae mean aha pel pruek te?", en: "Is breakfast available?" },
      { km: "ខ្ញុំអាចផ្ញើអីវ៉ាន់នៅទីនេះបានទេ?", phonetic: "Khnhom ach phnhae eyvan nov ti nih ban te?", en: "Can I leave my luggage here?" },
    ],
  },
  {
    label: { en: "Help", km: "ជំនួយ" },
    category_km: "ស្ថានភាពសង្គ្រោះបន្ទាន់",
    category_en: "Emergencies & Help",
    phrases: [
      { km: "ជួយផង!", phonetic: "Chuoy Phorng!", en: "Help!" },
      { km: "ខ្ញុំត្រូវការជួបគ្រូពេទ្យ", phonetic: "Knhom Trovkar Chuob Kruu Pet", en: "I need to see a doctor" },
      { km: "មន្ទីរពេទ្យនៅឯណា?", phonetic: "Montir Pet Nov E Na?", en: "Where is the hospital?" },
      { km: "ខ្ញុំវង្វេងផ្លូវហើយ", phonetic: "Knhom Vongveng Plov Haey", en: "I am lost" },
      { km: "សូមទូរស័ព្ទទៅប៉ូលិស", phonetic: "Soum Tourasap Tov Police", en: "Please call the police" },
    ],
  },
];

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
