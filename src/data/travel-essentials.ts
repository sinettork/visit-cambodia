import type { Lang } from "../lib/i18n";

export const reviewed = "2026-12-21";
export const reviewLabel = (lang: Lang) =>
  new Date(reviewed).toLocaleDateString(lang === "km" ? "km-KH" : "en-GB", { dateStyle: "long", timeZone: "UTC" });

export const sources = {
  visa: "https://www.evisa.gov.kh/",
  arrival: "https://arrival.gov.kh/",
  entry: "https://www.aircambodia.com/en/page/earrival-application",
  advisory: "https://www.gov.uk/foreign-travel-advice/cambodia",
  weather: "https://www.cambodiameteo.com/detailwarning?lang=en&menu=116",
  trains: "https://royalrailway.com.kh/passenger_train",
  temples: "https://apsaraauthority.gov.kh/our-work/tourism-info/",
  health: "https://www.gov.uk/foreign-travel-advice/cambodia/health",
  police: "https://ctp.gov.kh/direct/contacts.php",
  tourism: "https://ctb.gov.kh/travel-tips/49",
};

// Do not infer an entire province is closed. Flag border routes for a fresh check.
export const borderProvinces = new Set([
  "banteay-meanchey", "battambang", "koh-kong", "oddar-meanchey", "pailin", "preah-vihear", "pursat",
]);
export const restrictedTemples = new Set(["prasat-preah-vihear", "ta-moan-thom"]);

export const checklist = [
  { id: "entry", en: "Check passport and visa requirements", km: "ពិនិត្យលក្ខខណ្ឌលិខិតឆ្លងដែន និងទិដ្ឋាការ" },
  { id: "route", en: "Check travel advice for my route", km: "ពិនិត្យការណែនាំសុវត្ថិភាពតាមផ្លូវធ្វើដំណើរ" },
  { id: "stay", en: "Save my hotel address in Khmer", km: "រក្សាទុកអាសយដ្ឋានសណ្ឋាគារជាភាសាខ្មែរ" },
  { id: "pickup", en: "Confirm transport and pickup points", km: "បញ្ជាក់មធ្យោបាយធ្វើដំណើរ និងទីតាំងទទួល" },
  { id: "health", en: "Check insurance and save emergency numbers", km: "ពិនិត្យធានារ៉ាប់រង និងរក្សាទុកលេខសង្គ្រោះបន្ទាន់" },
  { id: "arrival", en: "Complete e-Arrival if required", km: "បំពេញបណ្ណ e-Arrival ប្រសិនបើតម្រូវ" },
];

export function travelTopics(lang: Lang) {
  const km = lang === "km";
  return [
    {
      id: "seasons",
      heading: km ? "អាកាសធាតុ និងរដូវកាល" : "Weather and seasons",
      body: km
        ? "ជាទូទៅ រដូវប្រាំងចាប់ពីខែវិច្ឆិកាដល់ខែមេសា។ គួរទៅទស្សនាប្រាសាទនៅពេលព្រឹកដើម្បីគេចពីកម្ដៅ។ នៅរដូវវស្សាពីខែឧសភាដល់ខែតុលា សូមទុកពេលបន្ថែមសម្រាប់ធ្វើដំណើរ ហើយពិនិត្យការព្រមានអាកាសធាតុមុនជិះទូក ឬទៅទឹកជ្រោះ។"
        : "November to April is generally dry. Visit temples early to avoid the midday heat. In the wetter months from May to October, allow extra travel time and check weather warnings before boat trips or waterfall visits.",
      links: [[km ? "ការព្រមានអាកាសធាតុ" : "Cambodia weather warnings", sources.weather]],
    },
    {
      id: "transport",
      heading: km ? "ពីព្រលានយន្តហោះ និងរវាងខេត្ត" : "Airports and onward travel",
      body: km
        ? "ពិនិត្យលេខកូដព្រលានយន្តហោះលើសំបុត្រមុនកក់រថយន្ត។ KTI គឺអាកាសយានដ្ឋានអន្តរជាតិតេជោ សម្រាប់ភ្នំពេញ និង SAI គឺអាកាសយានដ្ឋានអន្តរជាតិសៀមរាបអង្គរ។ ពីភ្នំពេញ អ្នកអាចជិះរថភ្លើងទៅកំពត និងក្រុងព្រះសីហនុ។ បញ្ជាក់ទីតាំងឡើងរថយន្ត ឬកំពង់ផែជាមួយក្រុមហ៊ុនមុនចេញដំណើរ។"
        : "Match your pickup to the airport code on your ticket. Techo (KTI) serves Phnom Penh and Siem Reap Angkor (SAI) serves Siem Reap. Trains connect Phnom Penh with Kampot and Sihanoukville. For buses and island ferries, confirm the exact stop or pier with the operator.",
      links: [[km ? "រថភ្លើងរ៉ូយ៉ាល់រេលវេ" : "Royal Railway", sources.trains], [km ? "ផែនទី" : "Destination map", "/" + lang + "/map"]],
    },
    {
      id: "money",
      heading: km ? "ប្រាក់រៀល និងស៊ីមកាត" : "Money and mobile data",
      body: km
        ? "រូបិយប័ណ្ណជាតិគឺប្រាក់រៀល (KHR)។ ទុកប្រាក់រៀលក្រដាសតូចៗសម្រាប់ផ្សារ និងការធ្វើដំណើរខ្លីៗ។ បើមានតម្លៃជាដុល្លារ សូមសួរអត្រាប្តូរប្រាក់មុនបង់។ យកឯកសារបញ្ជាក់អត្តសញ្ញាណទៅហាងផ្លូវការរបស់ក្រុមហ៊ុនដើម្បីចុះឈ្មោះស៊ីមកាត។"
        : "Keep small Cambodian riel (KHR) notes for markets and short rides. If a price is in US dollars, ask which exchange rate the seller uses. Take identification to an official mobile operator shop to register a local SIM.",
      links: [[km ? "ប្តូរប្រាក់" : "Currency converter", "/" + lang + "/tools#currency"]],
    },
    {
      id: "angkor",
      heading: km ? "សំបុត្រអង្គរ និងការគោរពទីសក្ការៈ" : "Angkor passes and temple etiquette",
      body: km
        ? "ពិនិត្យមើលថាតើអ្នកត្រូវការបណ្ណចូលទស្សនាអង្គរឬទេតាមគេហទំព័រគ្រឹះស្ថានអង្គរ។ ស្លៀកពាក់បិទស្មា និងជង្គង់ ទុកទីធ្លាសម្រាប់អ្នកបួងសួង ហើយកុំប៉ះ ឬឡើងលើចម្លាក់ថ្ម។ សុំការអនុញ្ញាតមុនថតរូបអ្នកដទៃ។"
        : "Check with Angkor Enterprise to see which pass you need. Cover your shoulders and knees, give worshippers space and keep off the stone carvings. Ask before photographing people.",
      links: [
        [km ? "សំបុត្រអង្គរ" : "Official Angkor passes", "https://www.angkorenterprise.gov.kh/" + (km ? "kh" : "en") + "/available-tickets?tab=temples"],
        [km ? "ក្រមប្រតិបត្តិអង្គរ" : "Angkor visitor code", sources.temples],
      ],
    },
    {
      id: "access",
      heading: km ? "ការធ្វើដំណើរសម្រាប់អ្នកមានពិការភាព" : "Accessible travel",
      body: km
        ? "សួរសណ្ឋាគារថាតើពីកន្លែងចុះរថយន្តដល់បន្ទប់ និងបន្ទប់ទឹកអាចចូលបានដោយគ្មានជណ្ដើរឬទេ។ មុនទៅប្រាសាទ សួរអំពីផ្លូវរាបស្មើ និងកន្លែងសម្រាក។ ប្រាប់ក្រុមហ៊ុនដឹកជញ្ជូនជាមុន បើអ្នកត្រូវការជំនួយពេលឡើងជិះ ឬកន្លែងដាក់រទេះរុញ។"
        : "Ask your hotel about a step-free route from drop-off to your room and bathroom. For temples, ask which entrances have level paths and places to rest. Confirm boarding assistance and space for mobility aids before booking transport.",
      links: [[km ? "កន្លែងស្នាក់នៅ" : "Places to stay", "/" + lang + "/explore?type=accommodation"]],
    },
    {
      id: "health",
      heading: km ? "សុខភាព និងធានារ៉ាប់រង" : "Health and insurance",
      body: km
        ? "ពិគ្រោះជាមួយគ្រូពេទ្យអំពីតម្រូវការសុខភាពតាមគម្រោងដំណើរ។ ពិនិត្យថាតើធានារ៉ាប់រងគ្របដណ្ដប់ការព្យាបាល ការដឹកជញ្ជូនសង្គ្រោះ និងសកម្មភាពដែលបានគ្រោងឬទេ។ រក្សាទុកលេខជំនួយរបស់ក្រុមហ៊ុនធានារ៉ាប់រងសម្រាប់ប្រើពេលគ្មានអ៊ីនធឺណិត។"
        : "Discuss your route with a travel health professional. Check whether your insurance covers treatment, medical evacuation and the activities you have planned. Keep your insurer’s assistance number available offline.",
      links: [[km ? "ការណែនាំសុខភាពពីចក្រភពអង់គ្លេស" : "UK travel health advice", sources.health], [km ? "ឃ្លាសន្ទនាខ្មែរ" : "Khmer phrasebook", "/" + lang + "/tools#phrasebook"]],
    },
  ];
}
