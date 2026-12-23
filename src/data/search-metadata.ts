import type { Lang } from "../lib/i18n";
import { activities } from "./experiences.ts";
import type { publicSections, travelLawSlugs } from "../lib/site";

type Section = "" | `/${typeof publicSections[number]}` | `/laws/${typeof travelLawSlugs[number]}`;
type Copy = { title: string; description: string };

// Keep navigation labels short. Search titles can explain what travelers will find.
const pages = {
  "/about": {
    en: { title: "About CamboQuest", description: "Learn how CamboQuest puts together its Cambodia travel guides in English and Khmer, how booking links work and how to suggest a correction." },
    km: { title: "អំពី CamboQuest", description: "ស្វែងយល់ពីរបៀបដែល CamboQuest រៀបចំមគ្គុទ្ទេសក៍ទេសចរណ៍កម្ពុជាជាភាសាខ្មែរ និងអង់គ្លេស តំណកក់ និងការស្នើកែតម្រូវព័ត៌មាន។" },
  },
  "/contact": {
    en: { title: "Contact CamboQuest", description: "Email CamboQuest with a travel guide question, an updated opening time, a map correction or a privacy request." },
    km: { title: "ទាក់ទង CamboQuest", description: "ផ្ញើអ៊ីមែលមកកាន់ CamboQuest ដើម្បីសួរអំពីមគ្គុទ្ទេសក៍ កែម៉ោងបើក ឬទីតាំងលើផែនទី និងស្នើសុំជំនួយអំពីឯកជនភាព។" },
  },
  "/privacy": {
    en: {
      title: "Privacy and Cookies",
      description: "Learn what CamboQuest saves on your device, how booking links and Google advertising work, and how to manage cookies and saved trips.",
    },
    km: {
      title: "ឯកជនភាព និងខូគី",
      description: "ស្វែងយល់ពីទិន្នន័យដែល CamboQuest រក្សាទុកនៅលើឧបករណ៍របស់អ្នក តំណកក់ ការផ្សាយពាណិជ្ជកម្មរបស់ Google និងរបៀបគ្រប់គ្រងខូគី។",
    },
  },
  "/experiences": {
    en: { title: "Experience Cambodia – Travel Quiz, Khmer & Culture",
      description: "Find your travel style, listen to Khmer conversations, explore Angkor and collect stamps in your own Cambodia travel passport." },
    km: { title: "បទពិសោធន៍នៅកម្ពុជា ការធ្វើដំណើរ ភាសា និងវប្បធម៌",
      description: "ជ្រើសរើសដំណើរកម្សាន្ត ស្តាប់ការសន្ទនាភាសាខ្មែរ ស្វែងយល់ពីអង្គរ និងប្រមូលត្រាក្នុងលិខិតឆ្លងដែនកម្សាន្តរបស់អ្នក។" },
  },
  "/travel-budget": {
    en: {
      title: "Cambodia Travel Budget Calculator & Daily Costs",
      description: "Estimate what a trip to Cambodia costs per person and per day. Split room costs, budget for Angkor passes and Koh Rong ferries, and adjust your plans in USD.",
    },
    km: {
      title: "គណនាថវិកាដំណើរកម្សាន្តនៅកម្ពុជា និងចំណាយប្រចាំថ្ងៃ",
      description: "គណនាថ្លៃបន្ទប់ អាហារ ការធ្វើដំណើរ និងសំបុត្រសម្រាប់ដំណើរកម្សាន្តនៅកម្ពុជា។ មើលចំណាយសរុប ចំណាយក្នុងម្នាក់ និងចំណាយប្រចាំថ្ងៃ។",
    },
  },
  "": {
    en: {
      title: "Cambodia Travel Guide & Itineraries",
      description: "Plan your Cambodia trip from Angkor Wat in Siem Reap to Phnom Penh, Kampot and Koh Rong. Find places to visit, day-by-day itineraries and a travel budget calculator.",
    },
    km: {
      title: "មគ្គុទ្ទេសក៍ទេសចរណ៍កម្ពុជា និងគម្រោងដំណើរ",
      description: "ស្វែងរកកន្លែងដើរលេងនៅកម្ពុជា ពីប្រាសាទអង្គរវត្តនៅសៀមរាប ទៅភ្នំពេញ កំពត និងកោះរ៉ុង។ ជ្រើសរើសផ្លូវធ្វើដំណើរ និងគណនាថវិកាសម្រាប់ដំណើរកម្សាន្ត។",
    },
  },
  "/explore": {
    en: {
      title: "Places to Visit in Cambodia by Province",
      description: "Find temples in Siem Reap, waterfalls in Mondulkiri and beaches on Koh Rong. Browse Cambodia by province for attractions, restaurants and places to stay.",
    },
    km: {
      title: "កន្លែងដើរលេងនៅកម្ពុជាតាមរាជធានី និងខេត្ត",
      description: "ស្វែងរកកន្លែងដើរលេង កន្លែងញ៉ាំអាហារ និងកន្លែងស្នាក់នៅតាមរាជធានី និងខេត្ត។ ជ្រើសរើសតាមតំបន់ ឬប្រភេទកន្លែងដែលអ្នកចូលចិត្ត។",
    },
  },
  "/discover": {
    en: {
      title: "Cambodia’s History, Culture & Landscapes",
      description: "Read the stories in Bayon’s carvings, follow the water from Tonle Sap to the coast and discover how Khmer cooking changes from region to region.",
    },
    km: {
      title: "ប្រវត្តិសាស្ត្រ វប្បធម៌ និងធម្មជាតិនៅកម្ពុជា",
      description: "ស្គាល់ជីវភាពខ្មែរតាមចម្លាក់ប្រាសាទបាយ័ន ស្វែងយល់ពីធម្មជាតិជុំវិញបឹងទន្លេសាប និងប្រៀបធៀបរសជាតិនំបញ្ចុកនៅសៀមរាប និងកំពត។",
    },
  },
  "/events": {
    en: {
      title: "Cambodia Festivals & Events by Month",
      description: "Find out when Cambodia celebrates Khmer New Year, Pchum Ben and the Water Festival, where celebrations take place and what to look for.",
    },
    km: {
      title: "ពិធីបុណ្យ និងព្រឹត្តិការណ៍នៅកម្ពុជាតាមខែ",
      description: "មើលខែ ទីកន្លែង និងសកម្មភាពសំខាន់ៗក្នុងពិធីបុណ្យចូលឆ្នាំខ្មែរ បុណ្យភ្ជុំបិណ្ឌ ព្រះរាជពិធីបុណ្យអុំទូក និងព្រឹត្តិការណ៍ផ្សេងៗ។",
    },
  },
  "/food": {
    en: {
      title: "Cambodian Food Guide & Where to Eat",
      description: "Get to know fish amok and Kampot pepper crab, discover Khmer dishes by region and find restaurants to try on your trip.",
    },
    km: {
      title: "ម្ហូបខ្មែរប្រចាំតំបន់ និងកន្លែងញ៉ាំអាហារ",
      description: "ស្វែងយល់ពីអាម៉ុកត្រី ក្តាមឆាម្រេចកំពត និងម្ហូបឆ្ងាញ់ៗតាមតំបន់។ រកមើលភោជនីយដ្ឋានសម្រាប់ដំណើរកម្សាន្តរបស់អ្នក។",
    },
  },
  "/itineraries": {
    en: {
      title: "Cambodia Itineraries for 2 to 4 Days",
      description: "Compare short trips to Siem Reap, Phnom Penh, the coast and northeast Cambodia with daily stops, transport options and estimated budgets.",
    },
    km: {
      title: "គម្រោងដំណើរកម្សាន្តនៅកម្ពុជាពី ២ ទៅ ៤ ថ្ងៃ",
      description: "ប្រៀបធៀបដំណើរកម្សាន្តទៅសៀមរាប ភ្នំពេញ តំបន់ឆ្នេរ និងភូមិភាគឦសាន។ មើលកន្លែងត្រូវទៅតាមថ្ងៃ មធ្យោបាយធ្វើដំណើរ និងថវិកាប៉ាន់ស្មាន។",
    },
  },
  "/khmer-language-culture": {
    en: {
      title: "Khmer Phrases, Pronunciation & Cambodian Etiquette",
      description: "Learn to greet people, order food and ask for directions in Khmer. Show a phrase in large Khmer script and check local customs before visiting a pagoda.",
    },
    km: {
      title: "ឃ្លាសន្ទនាខ្មែរ–អង់គ្លេស និងសុជីវធម៌ខ្មែរ",
      description: "រកឃ្លាខ្មែរ និងអង់គ្លេសសម្រាប់សួរសុខទុក្ខ កុម្ម៉ង់ម្ហូប និងសួរផ្លូវ។ ស្វែងយល់ពីការសំពះ និងទំនៀមទម្លាប់ពេលទៅលេងផ្ទះគេ ឬទៅវត្ត។",
    },
  },
  "/laws": {
    en: {
      title: "Cambodia Travel Laws & Official Resources",
      description: "Find official sources for Cambodia’s road traffic law, tourism law and Ministry of Tourism regulations, with notes on what to check before you travel.",
    },
    km: {
      title: "ច្បាប់ និងប្រភពផ្លូវការសម្រាប់អ្នកដំណើរនៅកម្ពុជា",
      description: "រកមើលប្រភពផ្លូវការអំពីច្បាប់ចរាចរណ៍ផ្លូវគោក ច្បាប់ស្តីពីទេសចរណ៍ និងលិខិតបទដ្ឋានរបស់ក្រសួងទេសចរណ៍។",
    },
  },
  "/laws/road-traffic": {
    en: {
      title: "Cambodia Road Traffic Law for Travelers",
      description: "Find out where to check Cambodia’s current road traffic rules and which details to verify before relying on older driving advice.",
    },
    km: {
      title: "ច្បាប់ចរាចរណ៍ផ្លូវគោកនៅកម្ពុជាសម្រាប់អ្នកដំណើរ",
      description: "ស្វែងរកប្រភពផ្លូវការដើម្បីផ្ទៀងផ្ទាត់ព័ត៌មានអំពីល្បឿន កម្រិតជាតិអាល់កុល និងទោសពិន័យចរាចរណ៍នៅកម្ពុជា។",
    },
  },
  "/laws/tourism-law": {
    en: {
      title: "Cambodia’s Law on Tourism & Visitor Information",
      description: "Learn what Cambodia’s tourism law covers and where to confirm requirements for a specific tourism service or destination.",
    },
    km: {
      title: "ច្បាប់ស្តីពីទេសចរណ៍នៅកម្ពុជា",
      description: "ស្វែងយល់ពីវិសាលភាពនៃច្បាប់ស្តីពីទេសចរណ៍ និងរបៀបផ្ទៀងផ្ទាត់លក្ខខណ្ឌសម្រាប់សេវាទេសចរណ៍ ឬទីតាំងជាក់លាក់។",
    },
  },
  "/laws/ministry-instruments": {
    en: {
      title: "Cambodia Ministry of Tourism Regulations & Prakas",
      description: "Locate tourism regulations, royal decrees, sub-decrees and Prakas. Check the document title, date and scope with the Ministry of Tourism.",
    },
    km: {
      title: "លិខិតបទដ្ឋាន និងប្រកាសរបស់ក្រសួងទេសចរណ៍",
      description: "រកមើលព្រះរាជក្រឹត្យ អនុក្រឹត្យ ប្រកាស និងសេចក្តីណែនាំពាក់ព័ន្ធនឹងទេសចរណ៍។ ពិនិត្យចំណងជើង កាលបរិច្ឆេទ និងវិសាលភាពនៃឯកសារ។",
    },
  },
  "/map": {
    en: {
      title: "Interactive Cambodia Map of Places to Visit",
      description: "Locate attractions, restaurants and places to stay across Cambodia. Filter the map by province and open a place guide for more details.",
    },
    km: {
      title: "ផែនទីកន្លែងទេសចរណ៍នៅកម្ពុជា",
      description: "មើលទីតាំងតំបន់ទេសចរណ៍ ភោជនីយដ្ឋាន និងកន្លែងស្នាក់នៅលើផែនទី។ ជ្រើសរើសខេត្ត និងចុចលើទីតាំងដើម្បីមើលព័ត៌មានលម្អិត។",
    },
  },
  "/plan": {
    en: {
      title: "Cambodia Travel Checklist, Visas & e-Arrival",
      description: "Check Cambodia visa and e-Arrival information, local transport, weather and emergency numbers. Print a travel checklist with your saved places.",
    },
    km: {
      title: "បញ្ជីត្រៀមដំណើរ ទិដ្ឋាការ និង e-Arrival កម្ពុជា",
      description: "ពិនិត្យព័ត៌មានទិដ្ឋាការ បណ្ណ e-Arrival អាកាសធាតុ ការធ្វើដំណើរ និងលេខសង្គ្រោះបន្ទាន់។ បោះពុម្ពបញ្ជីត្រៀមដំណើរ និងកន្លែងដែលបានរក្សាទុក។",
    },
  },
  "/saved": {
    en: {
      title: "Your Saved Places in Cambodia",
      description: "Revisit the places you saved on this device, remove stops you no longer need and open your Cambodia trip checklist.",
    },
    km: {
      title: "កន្លែងនៅកម្ពុជាដែលអ្នកបានរក្សាទុក",
      description: "មើលកន្លែងដែលអ្នកបានរក្សាទុកលើឧបករណ៍នេះ ដកទីតាំងដែលលែងត្រូវការ និងបើកបញ្ជីត្រៀមដំណើរកម្សាន្តរបស់អ្នក។",
    },
  },
  "/tools": {
    en: {
      title: "Cambodian Riel Converter & Travel Tools",
      description: "Convert US dollars and Cambodian riel at your chosen rate, identify banknotes, look up Khmer phrases and find emergency numbers.",
    },
    km: {
      title: "ឧបករណ៍ប្តូរប្រាក់រៀល និងជំនួយពេលធ្វើដំណើរ",
      description: "គណនាប្រាក់រៀល និងដុល្លារតាមអត្រាដែលអ្នកកំណត់ ស្គាល់ក្រដាសប្រាក់រៀល រកមើលឃ្លាសន្ទនា និងលេខទូរសព្ទសង្គ្រោះបន្ទាន់។",
    },
  },
} satisfies Record<Section, Record<Lang, Copy>>;

export function sectionMetadata(path: string, lang: Lang) {
  const activity = activities.find(item => path === "/experiences/" + item.slug);
  if (activity) return { title: activity.title[lang], description: activity.description[lang] };
  return Object.hasOwn(pages, path) ? pages[path as Section][lang] : undefined;
}
