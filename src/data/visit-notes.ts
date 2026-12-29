// Localized visitor notes for listings without a written access guide.
// Keep supporting pages with the notes for editorial review.
import type { Lang } from "../lib/i18n";

interface VisitNote {
  source: string;
  access: Record<Lang, string>;
  plan?: Record<Lang, string>;
  schedule?: Record<Lang, string>;
}

const angkor = "https://www.angkorenterprise.gov.kh/en/faqs";
const tourism = "https://www.tourismcambodia.com/travelguides/provinces/";

const jaanBai = "https://cambodianchildrenstrust.org/jaan-bai-restaurant/";
const dailyVisitingHours: Partial<Record<string, { hours: string; source: string; previousSeed?: string }>> = {
  "koh-ker-pyramid": {
    hours: "06:00–18:30",
    previousSeed: "07:30–17:30",
    source: "https://www.angkorenterprise.gov.kh/en/available-tickets?tab=temples",
  },
  "jaan-bai-restaurant": {
    hours: "10:00–22:00",
    previousSeed: "11:00–22:00",
    source: jaanBai,
  },
  "sambor-prei-kuk": {
    hours: "07:30–17:00",
    source: "https://kampongthom.tourism.gov.kh/attractions/sambor-prei-kuk",
  },
  "phnom-da": {
    hours: "08:00–17:00",
    source: "https://www.phnomdatourism.com/en/visitor-info/",
  },
};

// Prefer editor-provided hours over the original imported schedule.
export function verifiedHours(slug: string, hours?: string | null) {
  const daily = dailyVisitingHours[slug];
  const entered = hours?.trim().replace(/(\d)-(\d)/g, "$1–$2");
  if (!entered || entered === daily?.hours || entered === daily?.previousSeed) return daily;
}

export function unconfirmedHours(slug: string, lang: Lang) {
  const km = lang === "km";
  switch (slug) {
    case "kampong-chhnang-floating-villages":
    case "kampong-luang-floating-village":
    case "stung-treng-ramsar-site":
      return km ? "សូមសួរអ្នកបើកទូកអំពីម៉ោងចេញ និងត្រឡប់មកវិញ" : "Confirm departure and return times with your boat operator";
    case "banteay-chhmar":
      return km ? "សូមសួរសហគមន៍ទេសចរណ៍អំពីការចូលទស្សនា" : "Check access with the community tourism team";
    case "kirirom-national-park":
      return km ? "សូមសួរមន្ត្រីឧទ្យានអំពីម៉ោងចូលទស្សនា" : "Confirm entry times with park staff";
    case "prey-ba-sak":
    case "wat-preah-theat-thmor-da":
    case "wat-phnom-yat":
      return km ? "សូមសួរអ្នកថែរក្សាទីតាំងអំពីម៉ោងចូលទស្សនា" : "Ask the temple caretaker about visiting times";
  }
}

export const visitNotes: Partial<Record<string, VisitNote>> = {
  "angkor-wat": {
    source: angkor,
    access: {
      en: "Angkor Wat is on the Small Circuit. Check the Angkor pass options before leaving Siem Reap.",
      km: "ប្រាសាទអង្គរវត្តស្ថិតនៅលើផ្លូវវង់តូច។ សូមពិនិត្យប្រភេទបណ្ណចូលទស្សនាអង្គរមុនចេញពីក្រុងសៀមរាប។",
    },
  },
  "bayon-temple": {
    source: angkor,
    access: {
      en: "Ask your driver for Bayon in Angkor Thom, on the Small Circuit.",
      km: "សូមប្រាប់អ្នកបើកបរឱ្យជូនទៅប្រាសាទបាយ័នក្នុងក្រុងអង្គរធំ តាមផ្លូវវង់តូច។",
    },
    plan: {
      en: "Angkor Wat and Ta Prohm are on the same circuit. Choose your stops before booking a ride.",
      km: "ប្រាសាទអង្គរវត្ត និងតាព្រហ្មស្ថិតនៅលើផ្លូវវង់តូចដែរ។ សូមជ្រើសរើសកន្លែងឈប់មុនកក់យានជំនិះ។",
    },
  },
  "ta-prohm": {
    source: angkor,
    access: {
      en: "Choose Ta Prohm on the Small Circuit. Ta Prohm Kel is a separate stop.",
      km: "ជ្រើសរើសប្រាសាទតាព្រហ្មលើផ្លូវវង់តូច។ ប្រាសាទតាព្រហ្មកិលជាប្រាសាទផ្សេងទៀត។",
    },
    plan: {
      en: "Agree on a meeting point with your driver before walking into the temple.",
      km: "សូមកំណត់កន្លែងជួបជាមួយអ្នកបើកបរមុនដើរចូលប្រាសាទ។",
    },
  },
  "raffles-grand-hotel-angkor": {
    source: "https://www.raffles.com/siem-reap/",
    access: { en: "1 Charles de Gaulle Avenue, Siem Reap.", km: "លេខ ១ វិថីហ្សាលដឺហ្គោល ក្រុងសៀមរាប។" },
  },
  "cuisine-wat-damnak": {
    source: "https://www.cuisinewatdamnak.com/siem-reap/",
    access: {
      en: "Choose the Siem Reap restaurant in Wat Damnak village when making a reservation.",
      km: "ពេលកក់តុ សូមជ្រើសរើសភោជនីយដ្ឋាននៅភូមិវត្តដំណាក់ ក្រុងសៀមរាប។",
    },
    schedule: { en: "Confirm your seating time with the restaurant", km: "ពិនិត្យម៉ោងអាហារពេលល្ងាច" },
  },
  "royal-palace": {
    source: tourism + "phnom-penh/what-to-see/18_.htm",
    access: {
      en: "Look for the palace entrance on Sothearos Boulevard between Streets 184 and 240.",
      km: "ច្រកចូលព្រះបរមរាជវាំងស្ថិតនៅលើមហាវិថីសុធារស ចន្លោះផ្លូវលេខ ១៨៤ និង ២៤០។",
    },
  },
  "national-museum-cambodia": {
    source: "https://cambodiamuseum.info/en_information_visitors.html",
    access: {
      en: "The visitor entrance and ticket desk are at the corner of Streets 13 and 178.",
      km: "ច្រកចូលសម្រាប់ភ្ញៀវ និងបញ្ជរលក់សំបុត្រស្ថិតនៅកែងផ្លូវលេខ ១៣ និង ១៧៨។",
    },
    plan: {
      en: "Ticket sales end before the museum closes. Ask about guided tours at the entrance.",
      km: "បញ្ជរឈប់លក់សំបុត្រមុនម៉ោងបិទសារមន្ទីរ។ អ្នកអាចសួររកមគ្គុទ្ទេសក៍នៅច្រកចូល។",
    },
  },
  "rosewood-phnom-penh": {
    source: "https://www.rosewoodhotels.com/en/phnom-penh/overview/location",
    access: { en: "Vattanac Capital Tower, 66 Monivong Boulevard, Phnom Penh.", km: "អគារវឌ្ឍនៈ កាពីតាល លេខ ៦៦ មហាវិថីមុនីវង្ស រាជធានីភ្នំពេញ។" },
  },
  "malis-restaurant-phnom-penh": {
    source: "https://malis.thalias.com.kh/malis-phnom-penh/",
    access: { en: "136 Norodom Boulevard, Phnom Penh.", km: "លេខ ១៣៦ មហាវិថីនរោត្តម រាជធានីភ្នំពេញ។" },
  },
  "bokor-national-park": {
    source: tourism + "kampot/what-to-see/37_bokor-hill-station.htm",
    access: {
      en: "From Kampot, specify the hill station if you want to see the historic buildings on Bokor Mountain.",
      km: "ពីក្រុងកំពត បើចង់មើលអគារបុរាណលើភ្នំបូកគោ សូមប្រាប់អ្នកបើកបរថាទៅស្ថានីយភ្នំបូកគោ។",
    },
  },
  "la-plantation-pepper-farm": {
    source: "https://laplantation.com/en/visit-us/our-farm-kampot/",
    access: {
      en: "Select the Kampot farm when planning your trip. Ask the guides at reception where the next tour starts.",
      km: "សូមជ្រើសរើសចម្ការនៅកំពត ហើយសួរមគ្គុទ្ទេសក៍នៅកន្លែងទទួលភ្ញៀវអំពីទីតាំងចាប់ផ្តើមដំណើរទស្សនកិច្ច។",
    },
    plan: {
      en: "The last farm tour starts before closing time. Check the tour schedule before leaving town.",
      km: "ដំណើរទស្សនកិច្ចចុងក្រោយចាប់ផ្តើមមុនម៉ោងបិទចម្ការ។ សូមពិនិត្យកាលវិភាគមុនចេញពីក្រុង។",
    },
  },
  "rikitikitavi-kampot": {
    source: "https://rikitikitavi-kampot.com/restaurant-bar/",
    access: {
      en: "Find the terrace restaurant at Rikitikitavi on Riverside Road in Kampot.",
      km: "ភោជនីយដ្ឋាននៅរានហាលរបស់រីគីទីគីតាវី ស្ថិតនៅតាមផ្លូវមាត់ព្រែក ក្រុងកំពត។",
    },
  },
  "kep-crab-market": {
    source: tourism + "kep/shopping.htm",
    access: { en: "Head for the seafood market on Kep’s waterfront.", km: "ទៅផ្សារលក់គ្រឿងសមុទ្រនៅមាត់សមុទ្រក្រុងកែប។" },
  },
  "kep-national-park": {
    source: "https://verandaresortkep.com/tours-transport.html",
    access: {
      en: "Ask in Kep for the nearest trail entrance, then follow the marked paths in the park.",
      km: "សូមសួររកច្រកចូលផ្លូវថ្មើរជើងដែលនៅជិតបំផុតក្នុងក្រុងកែប រួចដើរតាមផ្លូវដែលមានស្លាកសម្គាល់ក្នុងឧទ្យាន។",
    },
  },
  "veranda-natural-resort-kep": {
    source: "https://verandaresortkep.com/",
    access: {
      en: "The resort is on the hillside by Kep National Park. Confirm the reception drop-off with the resort.",
      km: "រមណីយដ្ឋានស្ថិតនៅជម្រាលភ្នំក្បែរឧទ្យានជាតិកែប។ សូមសួររមណីយដ្ឋានអំពីចំណុចចុះរថយន្តជិតកន្លែងទទួលភ្ញៀវ។",
    },
  },
  "koh-rong": {
    source: "https://www.visitkohrong.com/how-to-get-to-koh-rong/",
    access: {
      en: "Take a ferry from Sihanoukville. Check which island pier serves your beach before choosing a ticket.",
      km: "ជិះទូកពីក្រុងព្រះសីហនុ។ មុនទិញសំបុត្រ សូមសួរថាកំពង់ផែណានៅជិតឆ្នេរដែលអ្នកចង់ទៅ។",
    },
    schedule: { en: "Confirm sailing times with your ferry operator", km: "ពិនិត្យម៉ោងទូក" },
  },
  "koh-rong-sanloem-saracen-bay": {
    source: tourism + "sihanouk-ville/what-to-see/440_koh-rong-sanloem-seracen-bay.htm",
    access: {
      en: "For boats from Sihanoukville, specify Saracen Bay on Koh Rong Sanloem when booking.",
      km: "ពេលកក់ទូកពីក្រុងព្រះសីហនុ សូមបញ្ជាក់ថាទៅឆកសារ៉ាសិនលើកោះរ៉ុងសន្លឹម។",
    },
    plan: {
      en: "Confirm the return pier and departure time with your ferry operator before the day you leave.",
      km: "មុនថ្ងៃត្រឡប់ សូមបញ្ជាក់កំពង់ផែ និងម៉ោងចេញដំណើរជាមួយក្រុមហ៊ុនទូក។",
    },
  },
  "phnom-sampeau-bat-caves": {
    source: "https://darlengcambodia.com/phnom-sampov-battambang-bat-caves/",
    access: {
      en: "Ask for the bat viewing area at Phnom Sampeau when arranging transport from Battambang.",
      km: "ពេលរៀបចំការធ្វើដំណើរពីក្រុងបាត់ដំបង សូមប្រាប់អ្នកបើកបរឱ្យជូនទៅកន្លែងមើលសត្វប្រចៀវនៅភ្នំសំពៅ។",
    },
    plan: {
      en: "Arrive before sunset and leave time to wait. The bats do not emerge at a fixed time.",
      km: "សូមមកដល់មុនថ្ងៃលិច ហើយទុកពេលរង់ចាំ ព្រោះសត្វប្រចៀវមិនចេញនៅម៉ោងកំណត់ទេ។",
    },
  },
  "bambootrain-battambang": {
    source: "https://visitcambodia.info/places/original-bamboo-train-o-dambang/?lang=en",
    access: {
      en: "For the original bamboo train near Battambang, ask for the O’Dambang departure point.",
      km: "សម្រាប់ការជិះណូរីដើមក្បែរក្រុងបាត់ដំបង សូមសួររកកន្លែងចេញដំណើរនៅអូរដំបង។",
    },
    plan: {
      en: "Confirm that rides are running at that location before arranging transport.",
      km: "សូមបញ្ជាក់ថាណូរីកំពុងដំណើរការនៅទីតាំងនោះ មុនរៀបចំមធ្យោបាយធ្វើដំណើរ។",
    },
  },
  "jaan-bai-restaurant": {
    source: jaanBai,
    access: { en: "Street 2 beside Phsar Nat in Battambang.", km: "ផ្លូវលេខ ២ ក្បែរផ្សារណាត់ ក្រុងបាត់ដំបង។" },
    plan: {
      en: "Pair lunch with a walk around Phsar Nat. If your group splits up in the market, use the restaurant entrance on Street 2 as your meeting point. Jaan Bai means “rice bowl” in Khmer. Cambodian Children’s Trust runs it as a social enterprise that employs young Cambodians and shares profits with staff.",
      km: "បន្ទាប់ពីដើរលេងនៅផ្សារណាត់ អ្នកអាចទៅញ៉ាំបាយថ្ងៃត្រង់នៅទីនេះ។ បើបែកគ្នាដើរទិញឥវ៉ាន់ សូមណាត់ជួបនៅមុខភោជនីយដ្ឋានលើផ្លូវលេខ ២។ ភោជនីយដ្ឋានចានបាយជាសហគ្រាសសង្គមរបស់អង្គការ Cambodian Children’s Trust ដែលផ្ដល់ការងារដល់យុវជនកម្ពុជា និងចែករំលែកប្រាក់ចំណេញជាមួយបុគ្គលិក។",
    },
  },
  "bou-sra-waterfall": {
    source: tourism + "mondulkiri/what-to-see/192_bou-sra-waterfall.htm",
    access: {
      en: "Arrange a return ride from Sen Monorom to the waterfall. Ask about road conditions before setting out.",
      km: "សូមរៀបចំយានជំនិះទៅមកពីក្រុងសែនមនោរម្យទៅទឹកជ្រោះ ហើយសួរអំពីស្ថានភាពផ្លូវមុនចេញដំណើរ។",
    },
    plan: {
      en: "Leave a half day for the return trip and a picnic. The falls drop in stages, so the view from the upper level shows only part of the waterfall. Ask at the entrance which viewpoints are open that day. Agree on a pickup time and meeting point before you leave your driver, especially if you have an onward bus from Sen Monorom.",
      km: "ទុកពេលកន្លះថ្ងៃសម្រាប់ការធ្វើដំណើរទៅមក និងអង្គុយញ៉ាំអាហារ។ ទឹកជ្រោះនេះមានច្រើនដំណាក់ ដូច្នេះពីខាងលើអ្នកឃើញតែមួយផ្នែកប៉ុណ្ណោះ។ សួរនៅច្រកចូលថាថ្ងៃនោះអាចទៅមើលពីកន្លែងណាខ្លះ។ ណាត់ពេល និងទីតាំងជួបអ្នកបើកបរមុនចូលទស្សនា ជាពិសេសបើត្រូវបន្តដំណើរតាមឡានក្រុងពីសែនមនោរម្យ។",
    },
  },
  "elephant-valley-project-mondulkiri": {
    source: "https://elephantvalleyproject.org/visit-options/",
    access: {
      en: "Visits include transport from Sen Monorom. Confirm your meeting point with the project.",
      km: "កម្មវិធីទស្សនារួមបញ្ចូលការដឹកជញ្ជូនពីក្រុងសែនមនោរម្យ។ សូមបញ្ជាក់កន្លែងជួបជាមួយក្រុមការងារគម្រោង។",
    },
    plan: {
      en: "Compare the walking time and return time for each visit before choosing a half or full day.",
      km: "សូមប្រៀបធៀបរយៈពេលដើរ និងម៉ោងត្រឡប់មកវិញ មុនជ្រើសរើសកម្មវិធីកន្លះថ្ងៃ ឬពេញមួយថ្ងៃ។",
    },
  },
  "yeak-laom-lake": {
    source: "https://www.tourismcambodia.com/activities/community-based-tourism-cbt/yeak-laom-community-based-ecotourism-site.htm",
    access: {
      en: "Use Banlung as your starting point and ask for the community tourism entrance at Yeak Laom Lake.",
      km: "ចេញពីក្រុងបានលុង ហើយសួររកច្រកចូលសហគមន៍ទេសចរណ៍បឹងយក្ខឡោម។",
    },
  },
  "koh-ker-pyramid": {
    source: tourism + "preah-vihear/what-to-see/394_koh-ker-temple.htm",
    access: {
      en: "The Koh Ker complex is in Srayong commune, Kulen district. Specify the pyramid when arranging a drop-off.",
      km: "ក្រុមប្រាសាទកោះកេរស្ថិតនៅឃុំស្រយ៉ង់ ស្រុកគូលែន។ សូមបញ្ជាក់ថាចង់ចុះនៅប្រាសាទប្រាង្គ។",
    },
    plan: {
      en: "The temples are spread out. Agree on which stops are included before setting off with a driver.",
      km: "ប្រាសាទនានាស្ថិតនៅរាយប៉ាយពីគ្នា។ សូមពិភាក្សាជាមួយអ្នកបើកបរអំពីកន្លែងឈប់មុនចេញដំណើរ។",
    },
  },
  "tatai-waterfall-koh-kong": {
    source: "https://darlengcambodia.com/exploring-tatai-waterfall-in-koh-kong-province/",
    access: {
      en: "Ask at Tatai Bridge about a boat to the falls. The road approach reaches a different bank.",
      km: "សូមសួររកទូកទៅទឹកជ្រោះនៅស្ពានតាតៃ។ បើទៅតាមផ្លូវគោក អ្នកនឹងទៅដល់ត្រើយម្ខាងទៀត។",
    },
    plan: {
      en: "If arriving by boat, agree on the pickup time and landing point for your return.",
      km: "បើទៅតាមទូក សូមកំណត់ម៉ោង និងកន្លែងឡើងទូកសម្រាប់ដំណើរត្រឡប់។",
    },
  },
  "cardamom-tented-camp": {
    source: "https://cardamomtentedcamp.com/contact/getting-to-us/",
    access: {
      en: "Arrange your transfer to the camp’s departure lounge near Trapeang Rung. The final leg is by boat.",
      km: "សូមរៀបចំការធ្វើដំណើរទៅកន្លែងរង់ចាំរបស់ជំរំក្បែរត្រពាំងរូង។ ដំណាក់កាលចុងក្រោយត្រូវជិះទូក។",
    },
    plan: {
      en: "Confirm the boat departure with the camp before booking your bus or taxi.",
      km: "សូមបញ្ជាក់ម៉ោងទូកចេញជាមួយជំរំ មុនកក់ឡានក្រុង ឬតាក់ស៊ី។",
    },
  },
  "wat-nokor-bachey": {
    source: tourism + "kampong-cham/what-to-see/125_nokor-bachey-temple.htm",
    access: {
      en: "Follow National Road 7 from Kampong Cham town toward Nokor Bachey temple.",
      km: "ពីក្រុងកំពង់ចាម ធ្វើដំណើរតាមផ្លូវជាតិលេខ ៧ ឆ្ពោះទៅប្រាសាទនគរបាជ័យ។",
    },
    plan: {
      en: "The roadside gate marks the entrance to the grounds. The temple itself is about 200 metres farther in. If you arrive by tuk-tuk, decide whether to meet again at the gate or inside. Walk around the stone enclosure first, then look at how the pagoda fits into the older structure. Leave space for worshippers and ask before photographing people.",
      km: "ក្លោងទ្វារនៅតាមផ្លូវជាតិជាច្រកចូលបរិវេណវត្ត។ ប្រាសាទស្ថិតនៅខាងក្នុងប្រហែល ២០០ ម៉ែត្រទៀត។ បើជិះរ៉ឺម៉ក សូមណាត់ថាជួបគ្នាវិញនៅក្លោងទ្វារ ឬខាងក្នុង។ សាកដើរមើលកំពែងថ្មជាមុន រួចសង្កេតមើលវិហារដែលស្ថិតក្នុងសំណង់បុរាណ។ ទុកកន្លែងឱ្យអ្នកមកបួងសួង និងសុំការអនុញ្ញាតមុនថតរូបអ្នកដទៃ។",
    },
  },
  "oudong-mountain-heritage": {
    source: tourism + "kandal/what-to-see/157_.htm",
    access: {
      en: "Oudong is north of Phnom Penh. Ask for the mountain in Ponhea Leu district when arranging transport.",
      km: "ឧដុង្គស្ថិតនៅខាងជើងរាជធានីភ្នំពេញ។ ពេលរៀបចំការធ្វើដំណើរ សូមប្រាប់ថាទៅភ្នំឧដុង្គក្នុងស្រុកពញាឮ។",
    },
  },
  "kampi-dolphins-kratie": {
    source: "https://www.tourismcambodia.com/visit-cambodia/attractions/kratie.htm",
    access: {
      en: "From Kratie town, head north along the Mekong to Kampi and ask for the dolphin viewing boats.",
      km: "ពីក្រុងក្រចេះ ធ្វើដំណើរទៅជើងតាមដងទន្លេមេគង្គដល់កាំពី ហើយសួររកទូកទៅមើលផ្សោត។",
    },
    plan: {
      en: "Check the return time with the boat operator. A sighting is never guaranteed.",
      km: "សូមសួរអ្នកបើកទូកអំពីម៉ោងត្រឡប់។ ការបានឃើញសត្វផ្សោតអាស្រ័យលើស្ថានភាពជាក់ស្តែង។",
    },
  },
};
