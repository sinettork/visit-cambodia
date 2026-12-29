import type { Lang } from "../lib/i18n";

type Guide = {
  title: string;
  stops: [string, string][];
  next: [string, string][];
  reference: [string, string];
};

export function tripGuide(path: string, lang: Lang): Guide | undefined {
  const km = lang === "km";
  const pass = ["https://www.angkorenterprise.gov.kh/" + (km ? "kh" : "en") + "/available-tickets?tab=temples",
    km ? "តម្លៃសំបុត្រអង្គរ" : "Official Angkor passes"] as [string, string];
  switch (path) {
    case "/destinations/angkor-wat":
      return {
        title: km ? "មើលថ្ងៃរះ និងជ្រើសរើសសំបុត្រអង្គរ" : "Angkor Wat sunrise and pass prices",
        stops: km ? [
          ["មុនថ្ងៃរះ", "បើត្រូវការសំបុត្រ សូមទិញទុកមុន។ ប្រាប់អ្នកបើកបរថាចង់ទៅដល់ច្រកចូលនៅម៉ោង ៥ ព្រឹក ព្រោះពីច្រកចូលត្រូវដើរកាត់កសិន្ធុទឹកទៅដល់ស្រះមុខប្រាសាទ។"],
          ["ក្រោយថ្ងៃរះ", "ដើរមើលចម្លាក់តាមថែវខាងក្រោមសិន។ បាកានបើកពីម៉ោង ៧:៤០ ព្រឹក ដល់ ៥ ល្ងាច ហើយបិទនៅថ្ងៃសីល។ ទុកពេលប្រហែល ២ ទៅ ៣ ម៉ោងសម្រាប់អង្គរវត្ត។"],
          ["សំបុត្រសម្រាប់ភ្ញៀវបរទេស", "១ ថ្ងៃ ៣៧ ដុល្លារ ៣ ថ្ងៃ ៦២ ដុល្លារ និង ៧ ថ្ងៃ ៧២ ដុល្លារ។ បើចូលទស្សនា ២ ថ្ងៃ សំបុត្រ ៣ ថ្ងៃចំណេញ ១២ ដុល្លារ ធៀបនឹងទិញសំបុត្រ ១ ថ្ងៃពីរដង។"],
        ] : [
          ["Before first light", "If you need a pass, buy it the day before. Ask your driver to reach the entrance for the 5 am opening. Allow time to cross the moat and walk to the reflecting pools before sunrise."],
          ["After the sunrise crowds", "Start with the reliefs in the lower galleries. The upper sanctuary, Bakan, opens later, from 7:40 am to 5 pm, and closes on Buddhist holy days. Allow two to three hours for Angkor Wat itself."],
          ["One day or two?", "Standard visitor passes cost $37 for one day, $62 for three or $72 for seven. If you need a pass on two separate days, the three-day option saves $12 over buying two single days."],
        ],
        next: [["/regions/siem-reap", km ? "៣ ថ្ងៃនៅសៀមរាប" : "Three days in Siem Reap"], ["/destinations/bayon-temple", km ? "ប្រាសាទបាយ័ន" : "Bayon Temple"]],
        reference: pass,
      };
    case "/regions/siem-reap":
      return {
        title: km ? "គម្រោងដំណើរ ៣ ថ្ងៃនៅសៀមរាប" : "A three-day Siem Reap itinerary",
        stops: km ? [
          ["ថ្ងៃទី ១ · អង្គរ", "ចាប់ផ្ដើមពីអង្គរវត្ត រួចចូលក្រុងអង្គរធំតាមទ្វារទន្លេអុំទៅប្រាសាទបាយ័ន។ ញ៉ាំបាយ និងសម្រាកសិន មុនបន្តទៅប្រាសាទតាព្រហ្ម។ ណាត់កន្លែងជួបអ្នកបើកបរនៅច្រកចេញ។"],
          ["ថ្ងៃទី ២ · សិប្បកម្ម ឬប្រាសាទ", "បើមានសំបុត្រ ១ ថ្ងៃ ទៅផ្សារចាស់ពេលព្រឹក ហើយសាកចូលរួមរៀនធ្វើសិប្បកម្មខ្មែរ។ បើមានសំបុត្រច្រើនថ្ងៃ អាចទៅបន្ទាយស្រីពេលព្រឹក ហើយត្រឡប់មកក្រុងពេលរសៀល។"],
          ["ថ្ងៃទី ៣ · កំពង់ភ្លុក", "សួរអំពីកម្ពស់ទឹក ផ្លូវទូក និងតម្លៃជួលទូកមុនចេញទៅទន្លេសាប។ បើត្រូវចេញពីក្រុងមុនថ្ងៃត្រង់ គួរដើរតាមមាត់ស្ទឹងសៀមរាបជំនួសវិញ។"],
        ] : [
          ["Day 1 · Angkor", "Start at Angkor Wat, then enter Angkor Thom through the South Gate for Bayon. Break for lunch before Ta Prohm. Agree on an exit gate with your driver so you can walk through the temple without doubling back."],
          ["Day 2 · Crafts or carvings", "With a one-day pass, spend the morning at the Old Market and book a Khmer craft workshop in town. With a multi-day pass, visit Banteay Srei early and save the workshop for the afternoon."],
          ["Day 3 · Kampong Phluk", "Ask what the water level allows you to see on Tonlé Sap and whether the boat quote covers the whole group. Leaving before lunch? Swap the lake trip for a stroll along the Siem Reap River."],
        ],
        next: [["/destinations/angkor-wat", km ? "ថ្ងៃរះនៅអង្គរវត្ត" : "Angkor Wat sunrise"], ["/destinations/ta-prohm", km ? "ប្រាសាទតាព្រហ្ម" : "Ta Prohm"]],
        reference: pass,
      };
    case "/regions/phnom-penh":
      return {
        title: km ? "ដើរលេងមួយថ្ងៃនៅភ្នំពេញ" : "One day in Phnom Penh",
        stops: km ? [
          ["ពេលព្រឹក · ព្រះបរមរាជវាំង", "ចាប់ផ្ដើមនៅព្រះបរមរាជវាំង ហើយចូលទស្សនាវត្តព្រះកែវមរកត។ បើព្រះបរមរាជវាំងបិទសម្រាប់ព្រះរាជពិធី សូមទៅសារមន្ទីរជាតិដែលនៅក្បែរនោះមុន។"],
          ["ពេលរសៀល · សារមន្ទីរជាតិ", "ពីព្រះបរមរាជវាំង ដើរទៅខាងជើងដល់កែងផ្លូវលេខ ១៣ និងផ្លូវលេខ ១៧៨។ រកមើលបដិមាព្រះវិស្ណុព្រះហស្តប្រាំបីពីភ្នំដា រួចសម្រាកនៅសួនច្បារកណ្ដាលសារមន្ទីរ។"],
          ["ពេលល្ងាច · មាត់ទន្លេ", "ដើរតាមផ្លូវលេខ ១៧៨ ឆ្ពោះទៅតីរវិថីព្រះស៊ីសុវត្ថិ ដើម្បីគយគន់ទន្លេសាប។ បើមានពេលតែកន្លះថ្ងៃ ជ្រើសរើសទស្សនាព្រះបរមរាជវាំង ឬសារមន្ទីរជាតិ មុនទៅដើរលេងមាត់ទន្លេ។"],
        ] : [
          ["Morning · Royal Palace", "Start at the Royal Palace and visit the Silver Pagoda on the same grounds. If a ceremony limits access, reverse the route and visit the National Museum first."],
          ["Afternoon · National Museum", "Walk north to the entrance at Streets 13 and 178. Look for the eight-armed Vishnu from Phnom Da, then take a break in the museum’s courtyard garden."],
          ["Evening · Sisowath Quay", "Follow Street 178 towards the Tonlé Sap riverfront for an evening walk. With only half a day, choose either the palace or the museum and keep the riverside stroll."],
        ],
        next: [["/destinations/royal-palace", km ? "ព្រះបរមរាជវាំង និងវត្តព្រះកែវមរកត" : "Royal Palace and Silver Pagoda"],
          ["/destinations/national-museum-cambodia", km ? "សារមន្ទីរជាតិកម្ពុជា" : "National Museum of Cambodia"]],
        reference: ["https://ctb.gov.kh/travel-tips/25", km ? "សារមន្ទីរជាតិកម្ពុជា" : "National Museum and riverside"],
      };
    case "/destinations/koh-rong":
      return {
        title: km ? "ជ្រើសឆ្នេរ និងកក់ទូកទៅកោះរ៉ុង" : "Choosing a Koh Rong beach and ferry",
        stops: km ? [
          ["កោះតូច ឬសុខសាន្ត", "បើចង់ដើរទៅរកអាហារនិងសេវាទូកបានងាយ សូមមើលកន្លែងស្នាក់នៅជិតផែកោះតូច។ បើចង់នៅក្បែរភូមិនេសាទ សូមសួរផ្ទះសំណាក់នៅសុខសាន្តថាត្រូវចុះផែណា។"],
          ["ពិនិត្យផែទាំងពីរ", "សុំឈ្មោះផែពីកន្លែងស្នាក់នៅ ហើយផ្ទៀងផ្ទាត់ទាំងផែចេញនៅក្រុងព្រះសីហនុ និងផែចុះលើកោះ។ ឆ្នេរសារ៉ាសិននៅកោះរ៉ុងសន្លឹម ជាកោះផ្សេង។"],
          ["ថ្លៃទូក និងជើងត្រឡប់", "តាមព័ត៌មានក្រុមប្រឹក្សាភិបាលទេសចរណ៍កម្ពុជាដែលបានពិនិត្យថ្ងៃទី ២៩ ធ្នូ ២០២៦ ថ្លៃទូកល្បឿនលឿនទៅមកប្រហែល ១៣ ដល់ ២៥ ដុល្លារ។ សួរថ្លៃជាក់ស្ដែង និងបញ្ជាក់ជើងត្រឡប់។ បើត្រូវឡើងយន្តហោះព្រឹកព្រលឹម គួរមកដេកនៅដីគោកមួយយប់។"],
        ] : [
          ["Koh Touch or Sok San", "For cafés and boat services within walking distance, look near Koh Touch pier. For a stay by a fishing village, look at Sok San and ask the guesthouse how far it is from the landing."],
          ["Check both piers", "Get the pier name from your accommodation. Match it to the island stop on your ticket and check the departure terminal in Sihanoukville. Saracen Bay is on Koh Rong Sanloem, a different island."],
          ["Price the return journey", "The Cambodia Tourism Board estimate checked on 29 December 2026 was $13–25 for a return speedboat ticket. Confirm the fare and return sailing with the operator. For an early flight, spend the last night on the mainland."],
        ],
        next: [["/destinations/koh-rong-sanloem-saracen-bay", km ? "ឆ្នេរសារ៉ាសិន" : "Compare Saracen Bay"], ["/regions/kampot", km ? "ទៅកំពត" : "Continue to Kampot"]],
        reference: ["https://ctb.gov.kh/travel-tips/5", km ? "ព័ត៌មានកោះរ៉ុង (អង់គ្លេស)" : "Tourism Board’s island guide"],
      };
    case "/regions/kampot":
      return {
        title: km ? "ទៅលេងកំពត ២ ថ្ងៃ" : "Two days in Kampot",
        stops: km ? [
          ["ថ្ងៃទី ១ · មាត់ព្រែក", "ដើរមើលផ្ទះចាស់ៗក្បែរផ្សារចាស់ រួចសាកញ៉ាំនំបញ្ចុកទឹកម្ហិច។ ពេលល្ងាចដើរតាមមាត់ព្រែក។ បើចង់ជិះទូក សួរម៉ោងត្រឡប់មកផែវិញមុនចេញដំណើរ។"],
          ["ថ្ងៃទី ២ · ចម្ការម្រេច", "តាមតារាងតម្លៃរបស់លោក ហេង ដែលបានពិនិត្យថ្ងៃទី ២៩ ធ្នូ ២០២៦ រ៉ឺម៉កពីក្រុងកំពតទៅចម្ការម្រេចទាំងទៅទាំងមកថ្លៃ ២០ ដុល្លារ។ បើជិះពីរនាក់ គឺម្នាក់ ១០ ដុល្លារ។ បញ្ជាក់ឈ្មោះចម្ការ ហើយសួរថាតម្លៃនេះរួមទាំងការចាំ ៩០ នាទីដែរឬទេ។ បើចង់បន្តទៅកែប សួរថ្លៃបន្ថែម។"],
          ["បើចូលចិត្តធម្មជាតិ", "ជំនួសការទៅចម្ការម្រេច អាចទៅព្រៃកោងកាងនៅសហគមន៍ត្រពាំងសង្កែ។ សួរសហគមន៍អំពីទឹកជោរនាច និងម៉ោងទូក។ ទុកពេលមួយព្រឹកផ្សេងទៀតសម្រាប់ឡើងភ្នំបូកគោ។"],
        ] : [
          ["Day 1 · By the river", "Walk the streets around the Old Market, then look for num banh chok teuk m’hech, local rice noodles with a fish broth. Save the riverside for dusk. If you take a sunset boat, ask when it returns before booking dinner."],
          ["Day 2 · Pepper country", "Mr Heng listed a return tuk-tuk from Kampot to a pepper farm for $20 on 29 December 2026. That’s $10 each for two. Confirm the farm and ask if the driver can wait 90 minutes at that price. Price any detour to Kep separately."],
          ["Prefer the mangroves?", "Trade the farm visit for a morning with the Trapeang Sangke community. Check tide and boat availability with the community first. Give Bokor Mountain its own morning if you stay an extra day."],
        ],
        next: [["/destinations/la-plantation-pepper-farm", km ? "ចម្ការម្រេច" : "Pepper farm visit"], ["/destinations/bokor-national-park", km ? "ភ្នំបូកគោ" : "Bokor National Park"]],
        reference: ["https://ctb.gov.kh/travel-tips/17", km ? "សហគមន៍ត្រពាំងសង្កែ (អង់គ្លេស)" : "Tourism Board’s mangrove guide"],
      };
  }
}
