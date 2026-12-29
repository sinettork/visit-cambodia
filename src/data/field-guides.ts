// Editorial supplements to the live catalogue. Only render after a published place is found.
// The two paragraphs give a specific decision and a practical way to carry it out.
type Reading = readonly [heading: string, first: string, second: string];
type FieldGuide = { en: Reading; km: Reading };

export const fieldGuides = {
  "angkor-wat": {
    en: ["A walk from the moat to the galleries",
      "At the western entrance, pause before crossing the causeway. Watch the towers separate as you move sideways. From the centre they overlap, which explains why the familiar outline looks different in photographs taken from the edge of the pond.",
      "For a shorter visit, choose one gallery and follow a single story. In the east gallery look for two lines of figures pulling on a serpent in the Churning of the Ocean of Milk. Find the central pivot, then trace the rope in both directions. You can do this even if the upper level is closed."],
    km: ["ពីកសិន្ធុដល់ថែវចម្លាក់",
      "នៅច្រកខាងលិច សាកឈប់បន្តិចមុនឆ្លងស្ពានហាល។ ដើរទៅម្ខាងបន្តិច អ្នកនឹងឃើញកំពូលប្រាសាទដែលមើលទៅជាន់គ្នាពីកណ្ដាល ចាប់ផ្ដើមញែកពីគ្នា។ ហេតុនេះហើយបានជារូបថតពីមាត់ស្រះមានទម្រង់ខុសពីរូបថតចំពីមុខ។",
      "បើមានពេលតិច សូមជ្រើសថែវមួយ ហើយមើលចម្លាក់តាមដំណើររឿង។ នៅថែវខាងកើត រកមើលទេវតានិងអសុរទាញនាគក្នុងរឿងកូរសមុទ្រទឹកដោះ។ ចាប់ផ្ដើមពីភ្នំនៅកណ្ដាល រួចមើលតាមដងខ្លួននាគទៅសងខាង។ ទោះបីបាកានបិទ ក៏អ្នកអាចមើលផ្ទាំងចម្លាក់នេះបានដែរ។"]
  },
  "bayon-temple": {
    en: ["Find the market beneath the stone faces",
      "Before heading towards the face towers, follow the outer gallery on the south side. Look for baskets, people preparing food and small boats beneath the battle scenes. Pick one trade you recognise and compare the tools with those at the Old Market in Siem Reap.",
      "If you arrive through the South Gate of Angkor Thom, ask your driver to wait at an agreed stop near Bayon. Photograph the meeting point. Continue east towards Ta Prohm afterwards. Keep the same valid park pass with you for checks at both temples."],
    km: ["រកមើលផ្សារនៅក្រោមប្រាង្គព្រះភ័ក្ត្រ",
      "មុនឡើងទៅមើលប្រាង្គព្រះភ័ក្ត្រ សូមដើរតាមថែវខាងក្រៅផ្នែកខាងត្បូង។ នៅក្រោមឈុតឆាកចម្បាំង រកមើលកញ្ជើ អ្នកចម្អិនម្ហូប និងទូកតូចៗ។ សាកជ្រើសមុខរបរមួយដែលអ្នកស្គាល់ រួចប្រៀបធៀបឧបករណ៍ក្នុងចម្លាក់នឹងរបស់ដែលប្រើនៅផ្សារចាស់ក្រុងសៀមរាប។",
      "បើចូលអង្គរធំតាមទ្វារទន្លេអុំ សូមណាត់អ្នកបើកបរឱ្យចាំនៅចំណតជិតបាយ័ន ហើយថតរូបកន្លែងណាត់។ ពីបាយ័ន អ្នកអាចបន្តទៅខាងកើតឆ្ពោះទៅប្រាសាទតាព្រហ្ម។ រក្សាបណ្ណចូលទស្សនាអង្គរដែលនៅមានសុពលភាពដដែលសម្រាប់បង្ហាញនៅប្រាសាទទាំងពីរ។"]
  },
  "ta-prohm": {
    en: ["Arrange a one-way walk",
      "Ask at the gate which paths are open. If through access is possible, start at the west gate and meet your driver at the east gate. Send the exit pin before you set off. A driver waiting at the entrance can mean walking the whole route twice.",
      "Between the big roots, pause at a doorway to see how the next stone frame lines up with it. This gives a sense of the original layout even where a gallery has fallen. Allow a separate stop for Bayon, covered by the same valid Angkor pass."],
    km: ["ដើរចូលតាមទ្វារមួយ ចេញតាមទ្វារមួយទៀត",
      "សួរមន្ត្រីនៅច្រកថាតើផ្លូវណាខ្លះបើកឱ្យដើរ។ បើអាចដើរឆ្លងកាត់បាន សាកចូលតាមទ្វារខាងលិច ហើយណាត់អ្នកបើកបរនៅទ្វារខាងកើត។ ផ្ញើទីតាំងច្រកចេញមុនដើរចូល ដើម្បីកុំឱ្យត្រូវដើរត្រឡប់មកកន្លែងដើមវិញ។",
      "នៅចន្លោះឫសឈើធំៗ សាកឈរត្រង់មាត់ទ្វារមួយ រួចមើលស៊ុមទ្វារថ្មបន្ទាប់ដែលតម្រៀបគ្នាជាជួរ។ អ្នកនឹងស្រមៃឃើញប្លង់ដើម ទោះថែវខ្លះបានបាក់រលំក៏ដោយ។ បើបន្តទៅបាយ័ន អាចប្រើបណ្ណអង្គរដដែលដែលនៅមានសុពលភាព។"]
  },
  "raffles-grand-hotel-angkor": {
    en: ["Staying overnight or stopping for tea",
      "The Royal Gardens are a useful landmark for a quiet afternoon between temple visits. If your interest is the historic hotel itself, ask The Conservatory about a tea reservation for a non-resident. A table overlooking the pool is a different booking from a pool day pass.",
      "For an overnight stay, compare the total room price with a stay near the Old Market plus a ride each way. Give the hotel your flight number and ask for a written airport transfer quote for the whole group, including luggage. Book the sunrise temple pickup separately."],
    km: ["ស្នាក់មួយយប់ ឬចូលពិសាតែពេលរសៀល",
      "សួនច្បារព្រះរាជដំណាក់ជាចំណុចសម្គាល់ងាយរក សម្រាប់សម្រាកពេលរសៀលក្រោយដើរមើលប្រាសាទ។ បើចង់ស្គាល់សណ្ឋាគារចាស់នេះ សូមសួរ The Conservatory ថាភ្ញៀវខាងក្រៅអាចកក់តុពិសាតែបានឬទេ។ ការកក់តុមើលឃើញអាងហែលទឹក និងការប្រើអាងជាសេវាពីរផ្សេងគ្នា។",
      "បើស្នាក់នៅទីនេះ សាកប្រៀបធៀបថ្លៃបន្ទប់សរុបនឹងថ្លៃស្នាក់នៅជិតផ្សារចាស់បូកថ្លៃជិះទៅមក។ ប្រាប់លេខជើងហោះហើរ ហើយសុំតម្លៃរថយន្តពីព្រលានសម្រាប់ក្រុមទាំងមូល រួមទាំងអីវ៉ាន់។ កក់រថយន្តទៅមើលថ្ងៃរះដោយឡែក។"]
  },
  "cuisine-wat-damnak": {
    en: ["Booking a seasonal dinner in Siem Reap",
      "Choose the Siem Reap dining room in Wat Damnak village. Book online at least 24 hours ahead or contact the restaurant directly for a shorter lead time. It serves a tasting menu that changes with the season. Ask for the total including the listed 5% service charge and 10% tax.",
      "Tell the kitchen about dietary restrictions before reserving. If you have a show afterwards, give the team your departure time and ask whether the full menu will fit. For a quieter evening, leave the rest of the night free and walk back towards the river."],
    km: ["កក់អាហារល្ងាចតាមរដូវនៅសៀមរាប",
      "ជ្រើសសាខានៅភូមិវត្តដំណាក់ ខេត្តសៀមរាប។ កក់តាមអ៊ីនធឺណិតយ៉ាងតិច ២៤ ម៉ោងជាមុន។ បើសល់ពេលតិចជាងនេះ ទាក់ទងភោជនីយដ្ឋានផ្ទាល់។ គេលើកម្ហូបមួយឈុតជាបន្តបន្ទាប់តាមរដូវកាល។ សួរតម្លៃសរុបក្រោយបូកថ្លៃសេវា ៥% និងពន្ធ ១០%។",
      "ប្រាប់ចុងភៅជាមុនពីគ្រឿងផ្សំដែលអ្នកត្រូវចៀសវាង។ បើមានកម្មវិធីមើលការសម្ដែងបន្ត សូមប្រាប់ម៉ោងដែលត្រូវចេញ រួចសួរថាអាចពិសាគ្រប់មុខទាន់ពេលឬទេ។ បើចង់អង្គុយយូរ ទុកពេលល្ងាចទាំងមូល ហើយដើរត្រឡប់ទៅមាត់ស្ទឹងក្រោយពិសារួច។"]
  },
  "royal-palace": {
    en: ["A palace morning with a backup plan",
      "Check the visitor entrance before committing to a morning in the palace grounds. Ceremonies can change which buildings are open. If you arrive close to the midday break, ask when you must leave and whether the same ticket permits a return in the afternoon.",
      "Inside the Silver Pagoda compound, spend a few minutes looking along the painted perimeter walls. Follow a scene from the Reamker around a corner. If access is limited, take Street 13 to the National Museum and return to the palace when visitors are admitted."],
    km: ["ទស្សនាព្រះបរមរាជវាំងពេលព្រឹក",
      "ពិនិត្យច្រកសម្រាប់ភ្ញៀវមុនចូល ព្រោះព្រះរាជពិធីអាចធ្វើឱ្យអគារខ្លះបិទ។ បើមកដល់ជិតម៉ោងសម្រាកថ្ងៃត្រង់ សួរថាត្រូវចេញម៉ោងប៉ុន្មាន និងថាតើអាចប្រើសំបុត្រដដែលចូលវិញពេលរសៀលបានឬទេ។",
      "ក្នុងបរិវេណវត្តព្រះកែវមរកត សូមទុកពេលមើលគំនូរលើជញ្ជាំងព័ទ្ធជុំវិញ។ សាកមើលតាមដំណើររឿងរាមកេរ្តិ៍មួយឈុតរហូតដល់ជ្រុងបន្ទាប់។ បើកន្លែងនេះបិទ សូមដើរតាមផ្លូវលេខ ១៣ ទៅសារមន្ទីរជាតិ រួចត្រឡប់មកវិញពេលបើកឱ្យចូល។"]
  },
  "national-museum-cambodia": {
    en: ["One sculpture, two ways to look",
      "At the entrance on the corner of Streets 13 and 178, ask where the eight-armed Vishnu from Phnom Da is displayed. Look first at the silhouette and the support linking the limbs. Then compare the way a later sculptor balanced a standing figure.",
      "The museum lists 500 riel for Cambodians, $5 for foreign visitors aged 10–17 and $10 for foreign adults. The museum lists 4.30 pm as the last ticket sale and 5 pm as closing time. For a short guided visit, ask at the entrance about language availability before you buy tickets for the group."],
    km: ["មើលចម្លាក់មួយតាមពីររបៀប",
      "នៅច្រកកែងផ្លូវលេខ ១៣ និងលេខ ១៧៨ សួររកទីតាំងតាំងបង្ហាញព្រះវិស្ណុព្រះហស្តប្រាំបីមកពីភ្នំដា។ មើលទម្រង់រួម និងផ្នែកថ្មដែលទ្រព្រះហស្ត រួចប្រៀបធៀបនឹងរបៀបដែលជាងសម័យក្រោយធ្វើឱ្យបដិមាឈរមានលំនឹង។",
      "តម្លៃសំបុត្រសម្រាប់ជនជាតិខ្មែរ ៥០០ រៀល ភ្ញៀវបរទេសអាយុ ១០ ដល់ ១៧ ឆ្នាំ ៥ ដុល្លារ និងភ្ញៀវបរទេសអាយុ ១៨ ឆ្នាំឡើង ១០ ដុល្លារ។ សារមន្ទីរបញ្ជាក់ថាឈប់លក់សំបុត្រនៅម៉ោង ៤ កន្លះរសៀល ហើយបិទនៅម៉ោង ៥ ល្ងាច។ បើចង់បានមគ្គុទ្ទេសក៍ សួរនៅច្រកចូលថាមានអ្នកនិយាយភាសាដែលក្រុមអ្នកត្រូវការឬទេ មុនទិញសំបុត្រ។"]
  },
  "rosewood-phnom-penh": {
    en: ["Choosing between the tower and the river",
      "Choose the tower if you want the skyline from your room and have appointments near the business district. If your ideal evening starts with a walk straight out onto Sisowath Quay, compare a riverside address and the cost of getting back after dinner.",
      "Send your driver the hotel entrance at Vattanac Capital Tower. A pin for the whole complex can leave you at a different door. If you are meeting someone for a drink, agree on the venue and floor, and ask about lift access and opening hours for outside guests."],
    km: ["ជ្រើសរើសរវាងអគារខ្ពស់ និងមាត់ទន្លេ",
      "បើចង់មើលទេសភាពទីក្រុងពីបន្ទប់ ហើយមានជំនួបនៅតំបន់ពាណិជ្ជកម្ម អគារនេះអាចសមនឹងអ្នក។ បើចង់ចេញពីសណ្ឋាគារដើរលេងតាមតីរវិថីព្រះស៊ីសុវត្ថិភ្លាមៗ សាកប្រៀបធៀបទីតាំងមាត់ទន្លេ និងថ្លៃធ្វើដំណើរត្រឡប់ក្រោយអាហារល្ងាច។",
      "ផ្ញើទីតាំងច្រកសណ្ឋាគារនៅអគារវឌ្ឍនៈ កាពីតាលទៅអ្នកបើកបរ ព្រោះអគារមានច្រកច្រើន។ បើណាត់គ្នាពិសាភេសជ្ជៈ សូមប្រាប់ឈ្មោះហាងនិងជាន់ឱ្យច្បាស់ ហើយសួរពីជណ្ដើរយន្តនិងម៉ោងទទួលភ្ញៀវខាងក្រៅ។"]
  },
  "malis-restaurant-phnom-penh": {
    en: ["Breakfast or a shared lunch?",
      "On 29 December 2026, two bowls of Kuy Teav Malis came to $11 at the breakfast menu price of $5.50 each, before extras. For a slower meal, ask for a courtyard table or indoor seating and choose two dishes to share. Try pairing a rich fish dish with something sharp, such as a green mango salad, if available.",
      "Ask whether portions are for one person and whether rice is included. To compare the cost for two, add both dishes, two drinks, any rice and the charges printed at the bottom of the menu before dividing by two. Select Phnom Penh on the reservation form."],
    km: ["អាហារពេលព្រឹក ឬថ្ងៃត្រង់ជាមួយគ្នា?",
      "តាមបញ្ជីអាហារពេលព្រឹកថ្ងៃទី ២៩ ធ្នូ ២០២៦ គុយទាវម្លិះមួយចាន ៥,៥០ ដុល្លារ ពីរចាន ១១ ដុល្លារ មុនបូកថ្លៃបន្ថែម។ បើមានពេលអង្គុយយូរ ជ្រើសតុនៅទីធ្លាឬក្នុងអគារ ហើយកុម្ម៉ង់ម្ហូបពីរមុខញ៉ាំរួមគ្នា។ បើមានក្នុងបញ្ជី សាកផ្គូផ្គងម្ហូបត្រីរសជាតិខ្ទិះជាមួយញាំស្វាយខ្ចីដែលមានរសជាតិជូរ។",
      "សួរថាម្ហូបមួយចានសម្រាប់ប៉ុន្មាននាក់ ហើយគិតថ្លៃបាយដាច់ដោយឡែកឬទេ។ សម្រាប់ពីរនាក់ បូកថ្លៃម្ហូបទាំងពីរ ភេសជ្ជៈពីរកែវ បាយ និងថ្លៃបន្ថែមនៅខាងក្រោមបញ្ជី រួចចែកនឹងពីរ។ ពេលកក់ សូមជ្រើសសាខាភ្នំពេញ។"]
  },
  "oudong-mountain-heritage": {
    en: ["A short walk between the stupas",
      "From the base, ask which staircase reaches the ridge closest to the royal stupas. Start with the nearest pair. Compare the shape of the spires and the decoration around their bases, then look across the plain to understand why the hill stands out from so far away.",
      "Allow an hour for an unhurried out-and-back visit, longer if you plan to explore the other slopes. There are several approaches. Save a photo of your staircase and the stalls at its foot so your driver knows which way you will return."],
    km: ["ដើរមើលព្រះចេតិយលើភ្នំ",
      "នៅជើងភ្នំ សួរថាជណ្ដើរណាឡើងទៅខ្នងភ្នំជិតព្រះចេតិយជាងគេ។ ចាប់ផ្ដើមពីព្រះចេតិយពីរដែលនៅជិតគ្នា។ ប្រៀបធៀបរាងកំពូលនិងក្បាច់នៅជើងចេតិយ រួចក្រឡេកមើលវាលទំនាប ដើម្បីយល់ថាហេតុអ្វីគេអាចមើលឃើញភ្នំនេះពីចម្ងាយ។",
      "គ្រោងពេលប្រហែលមួយម៉ោងសម្រាប់ដើរទៅមកតាមផ្លូវដដែល ហើយបន្ថែមពេលបើចង់មើលជម្រាលផ្សេង។ ដោយសារមានផ្លូវឡើងច្រើន ថតរូបជណ្ដើរនិងតូបនៅជើងភ្នំផ្ញើឱ្យអ្នកបើកបរ ដើម្បីងាយរកគ្នាពេលចុះ។"]
  },
  "kep-crab-market": {
    en: ["From the basket to your table",
      "Ask the seller to weigh the crab in front of you and agree on a price for that weight. Take the basket to a cook and ask what steaming costs compared with a green pepper stir-fry. Decide where to sit before ordering rice, since the cook and table owner may charge separately.",
      "For example, at 40,000 riel per kilo, three quarters of a kilo costs 30,000 riel. If a cook quotes 6,000 riel for the batch, the subtotal is 36,000 riel. Add any table fee, rice and drinks. Use the prices you hear that morning for the actual calculation."],
    km: ["ពីកន្ត្រកក្ដាមដល់តុបាយ",
      "សុំឱ្យអ្នកលក់ថ្លឹងក្ដាមនៅមុខអ្នក ហើយព្រមព្រៀងតម្លៃតាមទម្ងន់នោះ។ យកក្ដាមទៅសួរអ្នកចម្អិនថា ស្ងោរឬចំហុយអស់ប៉ុន្មាន បើឆាម្រេចខ្ចីវិញអស់ប៉ុន្មាន។ ជ្រើសកន្លែងអង្គុយមុនហៅបាយ ព្រោះអ្នកចម្អិននិងម្ចាស់តុអាចគិតថ្លៃផ្សេងគ្នា។",
      "ឧទាហរណ៍ បើក្ដាមមួយគីឡូថ្លៃ ៤០ ០០០ រៀល ទម្ងន់ ៧៥០ ក្រាមថ្លៃ ៣០ ០០០ រៀល។ បើថ្លៃចម្អិនទាំងអស់ ៦ ០០០ រៀល សរុបបាន ៣៦ ០០០ រៀល។ បូកថ្លៃតុ បាយ និងភេសជ្ជៈបើមាន។ ពេលទិញពិត សូមគិតតាមតម្លៃដែលគេប្រាប់ថ្ងៃនោះ។"]
  },
  "veranda-natural-resort-kep": {
    en: ["Choosing a room on the hillside",
      "A room close to breakfast and reception can be more useful than a higher view if you plan to go out several times a day. Ask for the number of steps from the drop-off to the room, and from the room to the pool. Those are two different walks.",
      "The park circuit begins behind the resort. If you are walking before checkout, leave bags with reception by arrangement. For dinner at the Crab Market, agree on a return pickup at a particular restaurant entrance while you still have your driver."],
    km: ["ជ្រើសបន្ទប់នៅលើជម្រាលភ្នំ",
      "បើចេញចូលច្រើនដងក្នុងមួយថ្ងៃ បន្ទប់ជិតកន្លែងញ៉ាំអាហារពេលព្រឹកនិងកន្លែងទទួលភ្ញៀវអាចងាយស្រួលជាងបន្ទប់នៅខ្ពស់។ សួរចំនួនកាំជណ្ដើរពីចំណតទៅបន្ទប់ និងពីបន្ទប់ទៅអាងហែលទឹកដោយឡែកពីគ្នា។",
      "ផ្លូវដើរជុំឧទ្យានចាប់ផ្ដើមពីក្រោយរមណីយដ្ឋាន។ បើដើរលេងមុនចាកចេញ សុំផ្ញើអីវ៉ាន់នៅកន្លែងទទួលភ្ញៀវ។ បើទៅផ្សារក្ដាមពេលល្ងាច ណាត់អ្នកបើកបរឱ្យមកយកវិញនៅមុខហាងណាមួយឱ្យច្បាស់ មុនគាត់ចេញទៅ។"]
  },
  "kep-national-park": {
    en: ["A viewpoint walk or the full circuit",
      "Start behind Veranda Natural Resort and check the map at the entrance. The main track runs about eight kilometres around the hillside. At three kilometres an hour that is nearly three hours of walking before stops. Allow more time for the steeper paths that leave the main track.",
      "For a short visit, follow the main track to a coastal viewpoint and retrace your steps. Set a turnaround time if you have lunch booked at the Crab Market. Ask the gate staff about the entrance fee and which paths are passable after rain."],
    km: ["ដើរទៅមើលសមុទ្រ ឬដើរជុំភ្នំ",
      "ចាប់ផ្ដើមពីក្រោយរមណីយដ្ឋានវេរ៉ង់ដា ហើយមើលផែនទីនៅច្រកចូល។ ផ្លូវធំជុំចង្កេះភ្នំមានប្រវែងប្រហែល ៨ គីឡូម៉ែត្រ។ បើដើរបាន ៣ គីឡូម៉ែត្រក្នុងមួយម៉ោង ត្រូវចំណាយជិត ៣ ម៉ោង មិនទាន់រាប់ពេលឈប់សម្រាក។ ផ្លូវបំបែកដែលចោតត្រូវការពេលបន្ថែម។",
      "បើមានពេលតិច ដើរតាមផ្លូវធំដល់ចំណុចមើលឆ្នេរ រួចត្រឡប់តាមផ្លូវដដែល។ កំណត់ម៉ោងត្រឡប់បើបានកក់តុនៅផ្សារក្ដាម។ សួរបុគ្គលិកច្រកចូលពីថ្លៃសំបុត្រ និងផ្លូវដែលអាចដើរបានក្រោយភ្លៀង។"]
  },
  "la-plantation-pepper-farm": {
    en: ["Garden entry or a guided tasting?",
      "For a walk among the plants, the farm lists a self-guided ticket at $2.50 per adult or $1.25 per child. Its value can be redeemed at the shop, spice bar or restaurant. Keep the ticket until you pay. The guided pepper tasting is a separate paid experience.",
      "For the guided visit, ask about language and start time before leaving Kampot. The farm lists the last standard tour at 4 pm. With a hired tuk-tuk, agree on waiting time and the return leg. If you arrange your own ride, save the farm entrance pin for pickup."],
    km: ["ដើរមើលសួនដោយខ្លួនឯង ឬភ្លក់ម្រេចជាមួយមគ្គុទ្ទេសក៍?",
      "តាមតម្លៃដែលចម្ការបានផ្សាយ សំបុត្រដើរមើលសួនដោយខ្លួនឯងថ្លៃ ២,៥០ ដុល្លារសម្រាប់មនុស្សធំ និង ១,២៥ ដុល្លារសម្រាប់កុមារ។ អាចប្រើតម្លៃសំបុត្រនេះទូទាត់នៅហាងលក់ទំនិញ បារគ្រឿងទេស ឬភោជនីយដ្ឋាន។ ទុកសំបុត្ររហូតដល់គិតលុយ។ ដំណើរភ្លក់ម្រេចមានមគ្គុទ្ទេសក៍គិតថ្លៃដោយឡែក។",
      "សួរភាសានិងម៉ោងចាប់ផ្ដើមមុនចេញពីក្រុងកំពត។ ចម្ការបញ្ជាក់ថាដំណើរធម្មតាចុងក្រោយចាប់ផ្ដើមម៉ោង ៤ រសៀល។ បើជួលរ៉ឺម៉ក សូមចរចាថ្លៃរង់ចាំនិងជើងត្រឡប់។ បើហៅឡានផ្សេងមកយក សូមរក្សាទុកទីតាំងច្រកចូលចម្ការ។"]
  },
  "rikitikitavi-kampot": {
    en: ["A riverside table before a boat trip",
      "If the view is the reason for coming, ask for a table facing the river and check whether the terrace has cover in wet weather. For an early dinner before a cruise, find the boarding point first. Boats leave from different parts of the waterfront.",
      "Give the server your boarding time. A plate of fried rice and a cold drink may fit a short stop better than a shared meal served in several rounds. For a late return, ask for the last kitchen order, since the bar may still be serving drinks."],
    km: ["តុមាត់ព្រែកមុនចុះទូក",
      "បើមកដើម្បីគយគន់ទេសភាព សុំតុបែរទៅព្រែក ហើយសួរថាមានដំបូលបាំងភ្លៀងឬទេ។ បើគ្រោងញ៉ាំអាហារល្ងាចមុនជិះទូក សូមរកកន្លែងចុះទូកជាមុន ព្រោះទូកនីមួយៗអាចចេញពីកន្លែងផ្សេងគ្នាតាមមាត់ព្រែក។",
      "ប្រាប់អ្នកទទួលកុម្ម៉ង់ពីម៉ោងចុះទូក។ បើពេលខ្លី បាយឆាមួយចាននិងភេសជ្ជៈត្រជាក់មួយកែវអាចងាយជាងរង់ចាំម្ហូបច្រើនមុខ។ បើត្រឡប់មកយប់ សួរម៉ោងផ្ទះបាយឈប់ទទួលកុម្ម៉ង់ ព្រោះបារអាចនៅលក់ភេសជ្ជៈបន្ត។"]
  },
  "bokor-national-park": {
    en: ["Planning around the mountain weather",
      "With only a morning, choose the old hill station and Wat Sampov Pram. Ask the driver to pause at a viewpoint on the way up if the coast is clear. The same view may be hidden in cloud on the way down.",
      "For a longer day, ask locally how much water is flowing at Popokvil before adding the detour. Leave time for the return descent. A pepper farm tasting is easier to enjoy on a second morning than after a late start down the mountain."],
    km: ["រៀបចំដំណើរតាមអាកាសធាតុលើភ្នំ",
      "បើមានពេលតែមួយព្រឹក សូមជ្រើសតំបន់អគារចាស់លើភ្នំ និងវត្តសំពៅប្រាំ។ បើឡើងទៅឃើញឆ្នេរច្បាស់ សុំអ្នកបើកបរឈប់ត្រង់កន្លែងមើលទេសភាព ព្រោះពេលចុះមកវិញ ពពកអាចបាំងអស់។",
      "បើមានពេលពេញមួយថ្ងៃ សួរអ្នកនៅទីនោះពីកម្រិតទឹកនៅទឹកធ្លាក់ពពកវិល មុនសម្រេចបត់ចូល។ ទុកពេលសម្រាប់ចុះភ្នំ។ បើចុះយឺត ផ្លាស់ការទៅភ្លក់ម្រេចនៅចម្ការទៅព្រឹកបន្ទាប់ ដើម្បីមានពេលសាករសជាតិដោយមិនប្រញាប់។"]
  },
  "koh-rong": {
    en: ["What the ferry quote leaves out",
      "Write down three separate legs for each direction. Price the ride to the mainland terminal, the crossing and the trip from the island landing to your room. A cheaper sailing can cost more if it leaves you a paid boat transfer away from your beach.",
      "For two people, two $20 return tickets plus a $12 transfer each way for the group come to $64, or $32 each, before mainland transport. Replace those sample fares with your own quote. Ask who will reconfirm the return departure if the timetable changes."],
    km: ["គិតថ្លៃធ្វើដំណើរដល់មុខបន្ទប់",
      "បែងចែកដំណើរមួយជើងជាបីផ្នែក គឺពីក្រុងទៅកំពង់ផែ ថ្លៃទូកឆ្លងទៅកោះ និងពីផែលើកោះទៅបន្ទប់។ សំបុត្រទូកធូរថ្លៃអាចធ្វើឱ្យចំណាយច្រើន បើត្រូវជួលទូកផ្សេងទៀតទៅឆ្នេរដែលអ្នកស្នាក់នៅ។",
      "ឧទាហរណ៍ សំបុត្រទៅមកពីរសន្លឹកថ្លៃ ២០ ដុល្លារក្នុងមួយសន្លឹក បូកថ្លៃជូនទៅសណ្ឋាគារមួយជើង ១២ ដុល្លារសម្រាប់ពីរនាក់ ទាំងទៅទាំងមកសរុប ៦៤ ដុល្លារ ឬម្នាក់ ៣២ ដុល្លារ មិនទាន់គិតថ្លៃធ្វើដំណើរលើគោក។ ជំនួសតម្លៃគំរូដោយតម្លៃពិត ហើយសួរថាអ្នកណានឹងជូនដំណឹងបើទូកប្ដូរម៉ោង។"]
  },
  "koh-rong-sanloem-saracen-bay": {
    en: ["Getting off at the right pier",
      "Send your accommodation a screenshot of the ferry options before paying. Ask which stop gives the shortest walk along the sand with luggage and whether a pickup meets that sailing. A ticket that says only Koh Rong can put you on the neighbouring island.",
      "For the return, photograph the sign at your arrival pier and check the departure point against it. If the operator uses a different landing, walk the route the evening before. A beach that looks short on the map can take longer with a wheeled suitcase."],
    km: ["ចុះទូកនៅផែដែលជិតកន្លែងស្នាក់នៅ",
      "មុនបង់ប្រាក់ ថតអេក្រង់បញ្ជីជើងទូកផ្ញើទៅកន្លែងស្នាក់នៅ។ សួរថាចុះនៅផែណាដើរលើខ្សាច់ជាមួយអីវ៉ាន់ខ្លីជាងគេ និងមានអ្នកមកទទួលជើងនោះឬទេ។ សំបុត្រដែលសរសេរតែកោះរ៉ុងអាចនាំអ្នកទៅកោះនៅក្បែរកោះរ៉ុងសន្លឹម។",
      "ថតស្លាកផែពេលមកដល់ រួចផ្ទៀងផ្ទាត់ជាមួយឈ្មោះផែសម្រាប់ជើងត្រឡប់។ បើចេញពីផែផ្សេង សាកដើរមើលផ្លូវនៅល្ងាចមុនចេញ។ ឆ្នេរមើលទៅខ្លីលើផែនទី តែពេលអូសវ៉ាលិសលើខ្សាច់អាចចំណាយពេលយូរ។"]
  },
  "tatai-waterfall-koh-kong": {
    en: ["Choosing the river or road approach",
      "A boat trip makes the river part of the outing. Ask the operator near Tatai Bridge to point out the boarding bank and describe the last walk from the landing. For a road visit, ask your driver how close the vehicle can get under current conditions.",
      "After heavy rain, check with the local operator before leaving Koh Kong. If the landing is unusable, postpone the waterfall stop. For a return boat, establish whether the price covers waiting at the falls and agree on a pickup point before disembarking."],
    km: ["ជ្រើសផ្លូវទឹក ឬផ្លូវគោកទៅតាតៃ",
      "បើចង់គយគន់ដងព្រែក សួរអ្នកបើកទូកជិតស្ពានតាតៃថាត្រូវចុះទូកខាងណា ហើយពីកន្លែងឡើងគោកត្រូវដើរឆ្ងាយប៉ុន្មានទៀត។ បើទៅតាមគោក សួរអ្នកបើកបរថាផ្លូវពេលនេះអាចឱ្យឡានចូលដល់ត្រឹមណា។",
      "ក្រោយភ្លៀងខ្លាំង សួរអ្នកផ្ដល់សេវានៅតំបន់នោះមុនចេញពីក្រុងខេមរភូមិន្ទ។ បើមិនអាចឡើងគោកបាន សូមលើកពេលទៅទឹកធ្លាក់។ បើជួលទូកទៅមក ត្រូវដឹងថាតម្លៃរួមបញ្ចូលពេលរង់ចាំឬអត់ ហើយណាត់កន្លែងមកយកវិញមុនចុះពីទូក។"]
  },
  "kirirom-national-park": {
    en: ["A pine walk or a longer trek",
      "For a short stop, ask park staff to mark a return walk through the pines from an accessible parking area. Lonely Planet describes a 14 km trail up Phnom Dat Chivit. Before committing, ask a local guide to mark your starting point and calculate the full return distance from there.",
      "Draw the drive and the walk separately on your plan. A fare to the turnoff on National Road 4 leaves the mountain section unresolved. Agree where the vehicle will wait and check at the entrance for closures before setting a turnaround time."],
    km: ["ដើរក្នុងព្រៃស្រល់ ឬដើរផ្លូវឆ្ងាយ",
      "បើឈប់តែមួយភ្លែត សុំមន្ត្រីឧទ្យានបង្ហាញផ្លូវដើរទៅមកកាត់ព្រៃស្រល់ពីចំណតដែលអាចចូលបាន។ Lonely Planet រៀបរាប់ពីផ្លូវឡើងភ្នំដាច់ជីវិតប្រវែង ១៤ គីឡូម៉ែត្រ។ មុនសម្រេចចិត្ត សុំមគ្គុទ្ទេសក៍មូលដ្ឋានគូសបង្ហាញចំណុចចាប់ផ្ដើម ហើយគិតចម្ងាយសរុបទាំងទៅទាំងមកពីទីនោះ។",
      "គ្រោងពេលជិះឡាននិងពេលដើរដោយឡែកពីគ្នា។ បើទិញសំបុត្រត្រឹមផ្លូវបំបែកលើផ្លូវជាតិលេខ ៤ អ្នកនៅត្រូវរកមធ្យោបាយឡើងភ្នំទៀត។ ណាត់កន្លែងឡានចាំ និងសួរនៅច្រកឧទ្យានពីផ្លូវដែលបិទ មុនកំណត់ម៉ោងត្រឡប់។"]
  },
  "phnom-sampeau-bat-caves": {
    en: ["Two stops at different heights",
      "The hilltop temples and the bat viewing area at the foot of the hill need different timings. If you have only the end of the afternoon, go straight to the viewing area. For both stops, agree on a downhill pickup well before dusk.",
      "Ask whether the uphill ride, any entrance charge and the return to Battambang are included in the quote. The bats emerge on their own schedule. Choose a spot away from traffic and watch how the line changes shape against the fading sky without using flash."],
    km: ["មើលវត្តលើភ្នំ និងប្រចៀវនៅជើងភ្នំ",
      "ដំណើរទៅវត្តលើកំពូលភ្នំ និងការមើលប្រចៀវនៅជើងភ្នំត្រូវការពេលខុសគ្នា។ បើមកដល់ជិតល្ងាច សូមទៅកន្លែងមើលប្រចៀវតែម្ដង។ បើចង់មើលទាំងពីរ ណាត់អ្នកបើកបរមកយកចុះពីភ្នំឱ្យបានមុនព្រលប់។",
      "សួរថាតម្លៃរួមមានថ្លៃជិះឡើងភ្នំ ថ្លៃចូល និងជើងត្រឡប់ទៅក្រុងបាត់ដំបងដែរឬទេ។ ប្រចៀវចេញតាមពេលធម្មជាតិ។ ជ្រើសកន្លែងឈរឆ្ងាយពីផ្លូវឡាន ហើយមើលជួរប្រចៀវផ្លាស់ប្ដូររាងលើផ្ទៃមេឃដោយមិនប្រើពន្លឺហ្វ្លាស។"]
  },
  "bambootrain-battambang": {
    en: ["Which bamboo train are you booking?",
      "Ask your driver to show you the starting point on a map. The original O’Dambang ride and the visitor railway near Phnom Banan are different outings. The choice changes how much time you spend on the road from Battambang and which stops fit afterwards.",
      "At the platform, ask whether the quote is per person or for the whole norry. Check how long it runs each way, how long the stop lasts and whether you return to the same platform. Keep your road transport fare separate when comparing prices."],
    km: ["អ្នកចង់ជិះណូរីនៅទីណា?",
      "សុំអ្នកបើកបរបង្ហាញចំណុចចេញដំណើរលើផែនទី។ ណូរីដើមនៅអូរដំបង និងរថភ្លើងទេសចរណ៍ជិតភ្នំបាណន់នៅទីតាំងផ្សេងគ្នា។ ការជ្រើសទីតាំងប៉ះពាល់ដល់ពេលធ្វើដំណើរពីក្រុងបាត់ដំបង និងកន្លែងដែលអាចចូលលេងបន្ត។",
      "នៅចំណត សួរថាគិតថ្លៃតាមមនុស្សម្នាក់ ឬតាមណូរីមួយ។ សួរថាជិះមួយជើងប៉ុន្មាននាទី ឈប់នៅចុងផ្លូវយូរប៉ុនណា ហើយត្រឡប់មកចំណតដដែលឬទេ។ ពេលប្រៀបធៀបតម្លៃ គិតថ្លៃឡានមកចំណតដោយឡែក។"]
  },
  "jaan-bai-restaurant": {
    en: ["Lunch on Street 2",
      "Walk through Phsar Nat before lunch and look for green papaya at the stalls. For an idea of cost, Jaan Bai’s Foodpanda menu on 29 December 2026 listed papaya salad at $3.25 and fish amok at $6. That’s $9.25 before extras. Check the dining room menu as delivery prices can differ.",
      "The Cambodian Children’s Trust explains the restaurant’s training and employment work. If that is part of why you came, read its account before you visit. For an afternoon trip out of town, arrange your driver pickup on Street 2 and leave time to settle the bill."],
    km: ["អាហារថ្ងៃត្រង់នៅផ្លូវលេខ ២",
      "ដើរមើលល្ហុងខ្ចីនៅតូបក្នុងផ្សារណាត់មុនអាហារថ្ងៃត្រង់។ តាមបញ្ជីម្ហូបចានបាយនៅលើ Foodpanda ថ្ងៃទី ២៩ ធ្នូ ២០២៦ បុកល្ហុងមួយចានថ្លៃ ៣,២៥ ដុល្លារ និងអាម៉ុកត្រីមួយមុខថ្លៃ ៦ ដុល្លារ។ សរុប ៩,២៥ ដុល្លារមុនថ្លៃបន្ថែម។ សូមពិនិត្យបញ្ជីនៅហាង ព្រោះតម្លៃដឹកជញ្ជូនអាចខុសពីតម្លៃអង្គុយញ៉ាំនៅហាង។",
      "អង្គការ Cambodian Children’s Trust មានពន្យល់ពីការបណ្ដុះបណ្ដាលនិងការផ្ដល់ការងារនៅភោជនីយដ្ឋាននេះ។ បើចាប់អារម្មណ៍ អាចអានមុនមកដល់។ បើទៅក្រៅក្រុងពេលរសៀល ណាត់ឡាននៅផ្លូវលេខ ២ ហើយទុកពេលគិតលុយផង។"]
  },
  "banteay-chhmar": {
    en: ["Reading the galleries with a local guide",
      "Check the latest border guidance before booking. When access is permitted, ask the community tourism team which galleries and satellite temples are open. Give them your available time and language so they can match you with a guide.",
      "For a short visit, ask to follow one narrative relief and learn how to recognise the figures. With a longer visit, compare the central complex with one smaller shrine. Request separate figures for guiding, entry and transport so that everyone knows which costs are shared."],
    km: ["មើលចម្លាក់តាមថែវជាមួយមគ្គុទ្ទេសក៍មូលដ្ឋាន",
      "ពិនិត្យព័ត៌មានព្រំដែនថ្មីបំផុតមុនកក់។ បើអនុញ្ញាតឱ្យចូល សួរសហគមន៍ទេសចរណ៍ថាថែវណានិងប្រាសាទរណបណាខ្លះបើក។ ប្រាប់ពេលដែលអ្នកមាន និងភាសាដែលចង់ស្ដាប់ ដើម្បីឱ្យសហគមន៍ជួយរកមគ្គុទ្ទេសក៍។",
      "បើមានពេលតិច សុំឱ្យមគ្គុទ្ទេសក៍ពន្យល់រឿងលើផ្ទាំងចម្លាក់មួយ និងរបៀបសម្គាល់តួអង្គ។ បើមានពេលច្រើន សាកប្រៀបធៀបប្រាសាទធំនឹងប្រាសាទតូចមួយ។ សុំតម្លៃមគ្គុទ្ទេសក៍ សំបុត្រ និងការធ្វើដំណើរដាច់ពីគ្នា ដើម្បីងាយចែកគ្នាបង់។"]
  },
  "wat-phnom-yat": {
    en: ["Climbing from Pailin",
      "From the bottom of the hill, identify the stairs and the road separately. If one person wants to climb and another prefers a ride, agree on a landmark at the top and show it to the driver. Confirm vehicle access that day before splitting up.",
      "Give the walk and the hilltop a full hour between them. Look for the line where the town gives way to farmland. Leave time to see the shrines as well as the viewpoint and keep the stairway clear when worshippers arrive."],
    km: ["ឡើងភ្នំយ៉ាតពីក្រុងប៉ៃលិន",
      "នៅជើងភ្នំ រកមើលច្រកជណ្ដើរ និងផ្លូវឡានឱ្យច្បាស់។ បើម្នាក់ចង់ដើរឡើង ឯម្នាក់ទៀតចង់ជិះឡាន សូមកំណត់កន្លែងណាត់លើកំពូល និងបង្ហាញអ្នកបើកបរ។ សួរជាមុនថាថ្ងៃនោះឡានអាចឡើងបានឬទេ មុនបែកក្រុម។",
      "គ្រោងពេលមួយម៉ោងសម្រាប់ដើរឡើងនិងទស្សនាលើភ្នំ។ រកមើលព្រំប្រទល់រវាងផ្ទះក្នុងក្រុងនិងដីចម្ការ។ ទុកពេលមើលទីសក្ការៈផង ហើយទុកផ្លូវជណ្ដើរឱ្យអ្នកមកបន់ស្រន់ដើរបានស្រួល។"]
  },
  "kampong-chhnang-floating-villages": {
    en: ["What a boat quote covers",
      "At the town port, ask the boat owner to point out the route on a map. At different water levels the trip to the first houses can take a different share of the hour. Ask how much time the boat spends among the channels and where it turns back.",
      "Write the agreed price and passenger count together. A price per boat can be divided among your group. A price per seat cannot. Ask before photographing residents or approaching a house, and leave the landing clear for people bringing goods ashore."],
    km: ["សួរឱ្យច្បាស់ពីតម្លៃជួលទូក",
      "នៅកំពង់ផែក្រុងកំពង់ឆ្នាំង សុំឱ្យម្ចាស់ទូកចង្អុលផ្លូវលើផែនទី។ តាមកម្រិតទឹក ពេលជិះពីផែទៅដល់ផ្ទះដំបូងអាចខុសគ្នា។ សួរថាក្នុងមួយម៉ោងនោះ អាចជិះមើលតាមច្រកទឹកបានយូរប៉ុនណា ហើយបត់ត្រឡប់នៅត្រឹមណា។",
      "កត់តម្លៃនិងចំនួនភ្ញៀវជាមួយគ្នា។ បើគិតមួយទូក អាចចែកថ្លៃគ្នាក្នុងក្រុមបាន។ បើគិតម្នាក់ៗ ត្រូវគុណនឹងចំនួនមនុស្ស។ សុំការអនុញ្ញាតមុនថតរូបអ្នកស្រុក ឬចូលជិតផ្ទះ ហើយទុកច្រកឡើងគោកសម្រាប់អ្នកដឹកទំនិញ។"]
  },
  "kampong-luang-floating-village": {
    en: ["A lake stop from Krakor",
      "This outing suits a journey through Pursat. Compare the time from your bus stop in Krakor to the current waterline with the time you have before your onward bus. The point where you board a boat can shift as the lake rises and falls.",
      "If you have already taken a boat in Kampong Chhnang, ask what is different on today’s route. A flooded forest excursion depends on water levels. For a late sailing, agree on the return ride from the landing to the main road before you board."],
    km: ["ចូលលេងបឹងពីស្រុកក្រគរ",
      "កន្លែងនេះសមសម្រាប់អ្នកធ្វើដំណើរកាត់ខេត្តពោធិ៍សាត់។ គិតពេលពីចំណតឡាននៅក្រគរទៅដល់មាត់ទឹកពេលនោះ ធៀបនឹងម៉ោងឡានបន្ត។ ទីតាំងចុះទូកអាចប្រែប្រួលតាមទឹកបឹងឡើងចុះ។",
      "បើធ្លាប់ជិះទូកនៅកំពង់ឆ្នាំង សួរថាផ្លូវជិះថ្ងៃនេះមានអ្វីប្លែក។ ការចូលមើលព្រៃលិចទឹកអាស្រ័យលើកម្រិតទឹក។ បើចេញយឺត ណាត់យានជំនិះមកទទួលពីមាត់ទឹកទៅផ្លូវជាតិវិញមុនចុះទូក។"]
  },
  "sambor-prei-kuk": {
    en: ["Finding the octagonal towers",
      "Ask for a map showing the north, central and south groups. If you have an hour, ask a guide to concentrate on the southern group, Prasat Yeai Poan. Walk around an octagonal brick tower and count how many sides have a real opening.",
      "With a second hour, compare the brickwork with the stone lions of the central group. Check the walking distance and pickup point on the map before sending your driver ahead. An unhurried walk between two groups leaves time to see the small details in the brick."],
    km: ["រកមើលប្រាង្គប្រាំបីជ្រុង",
      "សុំផែនទីបង្ហាញក្រុមប្រាសាទខាងជើង កណ្ដាល និងខាងត្បូង។ បើមានមួយម៉ោង សុំមគ្គុទ្ទេសក៍នាំមើលក្រុមប្រាសាទយាយព័ន្ធនៅខាងត្បូង។ ដើរជុំវិញប្រាង្គឥដ្ឋប្រាំបីជ្រុងមួយ ហើយរាប់មើលថាមានប៉ុន្មានជ្រុងដែលមានទ្វារចូលពិត។",
      "បើមានពេលមួយម៉ោងទៀត សាកប្រៀបធៀបសំណង់ឥដ្ឋនឹងសិង្ហថ្មនៅក្រុមកណ្ដាល។ មើលចម្ងាយផ្លូវដើរនិងកន្លែងណាត់លើផែនទី មុនឱ្យអ្នកបើកបរទៅចាំ។ ដើរយឺតៗរវាងក្រុមទាំងពីរ ទើបមានពេលមើលក្បាច់តូចៗលើឥដ្ឋ។"]
  },
  "prasat-preah-vihear": {
    en: ["Reading the temple plan from home",
      "In UNESCO’s plan of this sanctuary dedicated to Shiva, follow the long axis from one gateway to the next. Nearly 800 metres of paved paths and stairs connect the buildings. Compare that line with the concentric galleries at Angkor Wat to see how the plateau shaped the design.",
      "While access is restricted, use the heritage photographs and plan for study. Leave this stop off your driving itinerary. An online ticket listing or an old route on a map cannot confirm that a border site has reopened."],
    km: ["ស្វែងយល់ពីប្លង់ប្រាសាទពីផ្ទះ",
      "តាមប្លង់ប្រាសាទដែលឧទ្ទិសដល់ព្រះសិវៈរបស់អង្គការយូណេស្កូ សូមមើលតាមអ័ក្សពីគោបុរៈមួយទៅគោបុរៈមួយទៀត។ ផ្លូវក្រាលថ្មនិងជណ្ដើរភ្ជាប់សំណង់តាមបណ្ដោយប្រវែងប្រមាណ ៨០០ ម៉ែត្រ។ ប្រៀបធៀបនឹងថែវព័ទ្ធជុំវិញប្រាសាទអង្គរវត្ត ដើម្បីយល់ពីឥទ្ធិពលនៃសណ្ឋានដីលើប្លង់ប្រាសាទ។",
      "ពេលការចូលទស្សនានៅមានកម្រិត សូមមើលរូបថតនិងប្លង់បេតិកភណ្ឌ ហើយដកកន្លែងនេះចេញពីគម្រោងធ្វើដំណើរ។ ការឃើញសំបុត្រលើអ៊ីនធឺណិត ឬផ្លូវចាស់លើផែនទី មិនអាចបញ្ជាក់ថាតំបន់ព្រំដែនបើកវិញទេ។"]
  },
  "ta-moan-thom": {
    en: ["A channel cut into the rock",
      "One feature to look for in photographs of the central shrine is the channel beside the natural rock linga. Water used in ceremonies could flow out along this channel. It shows how the builders incorporated a feature of the mountain into the sanctuary.",
      "For a different perspective, look up inscription K.1186. The Old Khmer text records land boundaries and payments in goods and precious metals. Explore the history remotely while the temple remains restricted. Check current official advice before considering any border journey."],
    km: ["រន្ធបង្ហូរទឹកលើថ្មធម្មជាតិ",
      "ពេលមើលរូបថតប្រាង្គកណ្ដាល សាករកមើលបង្ហូរទឹកនៅក្បែរលិង្គថ្មធម្មជាតិ។ ទឹកដែលប្រើក្នុងពិធីអាចហូរចេញតាមបង្ហូរនេះ។ សំណង់នេះបង្ហាញថាជាងបុរាណបានប្រើថ្មភ្នំដែលមានស្រាប់ជាផ្នែកនៃទីសក្ការៈ។",
      "បើចង់ស្គាល់ជីវភាពសម័យនោះ សូមស្វែងរកសិលាចារឹក K.1186។ អត្ថបទជាភាសាខ្មែរបុរាណកត់ត្រាព្រំដី និងការទូទាត់ដោយទំនិញ មាស និងប្រាក់។ សូមសិក្សាពីចម្ងាយក្នុងពេលមានការរឹតបន្តឹង ហើយពិនិត្យសេចក្ដីជូនដំណឹងផ្លូវការមុនគ្រោងទៅតំបន់ព្រំដែន។"]
  },
  "koh-ker-pyramid": {
    en: ["Beyond the pyramid steps",
      "Start at the entrance of Prasat Thom and follow the marked passage through the enclosures. As the view opens, look for the stepped outline behind the earlier structures. This approach makes the scale of the pyramid much clearer than a close-up photograph.",
      "Angkor Enterprise lists a separate $15 one-day Koh Ker pass. Ask staff whether the stairs are open. Even if access to the top is limited, you can study the terraces from ground level. With a half day on site, ask a guide to include a second sanctuary such as Prasat Pram."],
    km: ["មុនឡើងជណ្ដើរប្រាសាទប្រាង្គ",
      "ចាប់ផ្ដើមពីច្រកប្រាសាទធំ រួចដើរតាមផ្លូវមានស្លាកឆ្លងកាត់កំពែង។ ពេលទិដ្ឋភាពបើកចំហ សង្កេតមើលរាងជាថ្នាក់ៗនៅពីក្រោយសំណង់ខាងមុខ។ ពីចម្ងាយនេះ អ្នកងាយយល់ពីទំហំប្រាសាទប្រាង្គជាងមើលរូបថតពីជិត។",
      "តាមតារាងគ្រឹះស្ថានអង្គរ បណ្ណកោះកេរមួយថ្ងៃថ្លៃ ១៥ ដុល្លារ ដាច់ដោយឡែកពីបណ្ណអង្គរ។ សួរបុគ្គលិកថាជណ្ដើរបើកឱ្យឡើងឬទេ។ ទោះឡើងមិនបាន ក៏អាចមើលថ្នាក់នីមួយៗពីដីបាន។ បើមានកន្លះថ្ងៃនៅទីនោះ សុំមគ្គុទ្ទេសក៍នាំមើលប្រាសាទមួយទៀតដូចជាប្រាសាទប្រាំ។"]
  },
  "elephant-valley-project-mondulkiri": {
    en: ["One forest walk or two?",
      "The Quick Trip includes a morning walk, lunch and a return to Sen Monorom around 2 pm. The full elephant day adds an afternoon walk and returns around 5.30 pm. Both leave town at 7.30 am. Save Bou Sra for another day if you choose the longer visit.",
      "On 29 December 2026 the operator listed $60 and $100 respectively for foreign visitors, or $30 and $50 for eligible Cambodian national residents. A K visa alone does not qualify. Confirm your date, rate and meeting point directly. The visit is on foot, observing elephants in the forest."],
    km: ["ដើរមើលដំរីមួយលើក ឬពីរលើក?",
      "កម្មវិធី Quick Trip រួមមានការដើរពេលព្រឹក អាហារថ្ងៃត្រង់ និងត្រឡប់ដល់សែនមនោរម្យប្រហែលម៉ោង ២ រសៀល។ កម្មវិធីពេញមួយថ្ងៃមានការដើរបន្ថែមពេលរសៀល ហើយត្រឡប់ប្រហែលម៉ោង ៥ កន្លះល្ងាច។ ទាំងពីរចេញម៉ោង ៧ កន្លះព្រឹក។ បើជ្រើសពេញមួយថ្ងៃ ទុកប៊ូស្រាសម្រាប់ថ្ងៃផ្សេង។",
      "តាមតម្លៃពិនិត្យថ្ងៃទី ២៩ ធ្នូ ២០២៦ ភ្ញៀវបរទេសបង់ ៦០ ឬ ១០០ ដុល្លារ ចំណែកពលរដ្ឋខ្មែររស់នៅក្នុងស្រុកដែលមានសិទ្ធិបង់ ៣០ ឬ ៥០ ដុល្លារតាមលំដាប់។ ទិដ្ឋាការ K តែឯងមិនគ្រប់លក្ខខណ្ឌទេ។ បញ្ជាក់ថ្ងៃ តម្លៃ និងកន្លែងជួបជាមួយគម្រោង។ ភ្ញៀវដើរមើលដំរីក្នុងព្រៃ។"]
  },
  "bou-sra-waterfall": {
    en: ["Give the falls their own half day",
      "Use Sen Monorom as the starting point for a return ride. If you have booked a full day with the elephants, schedule the falls for another morning. For a shorter excursion, choose one signed viewing area rather than counting on access to every tier.",
      "At the entrance ask which paths are open after recent rain. Agree with your driver how much time you have at the falls and whether the return price covers a stop for lunch. Bring a bag for any picnic waste on the ride back."],
    km: ["ទុកពេលកន្លះថ្ងៃសម្រាប់ប៊ូស្រា",
      "ចេញពីក្រុងសែនមនោរម្យ ហើយរៀបចំជើងទៅមកជាមុន។ បើកក់កម្មវិធីមើលដំរីពេញមួយថ្ងៃ ទុកពេលទៅទឹកធ្លាក់នៅព្រឹកផ្សេង។ បើពេលតិច ជ្រើសកន្លែងមើលទឹកធ្លាក់ដែលមានស្លាកបង្ហាញមួយកន្លែង ព្រោះផ្លូវទៅជាន់ខ្លះអាចបិទ។",
      "នៅច្រកចូល សួរថាក្រោយភ្លៀងមានផ្លូវណាខ្លះបើក។ ព្រមព្រៀងជាមួយអ្នកបើកបរថាអាចនៅទឹកធ្លាក់យូរប៉ុនណា ហើយតម្លៃទៅមករួមទាំងការឈប់ញ៉ាំបាយឬទេ។ យកថង់សម្រាប់ប្រមូលសំរាមពីអាហារត្រឡប់មកវិញ។"]
  },
  "yeak-laom-lake": {
    en: ["Walking the lakeshore with a local guide",
      "At the community entrance, ask whether a Tampuan guide is available to walk with you. Ask how the lake is used today and which parts of the shore have particular significance. Let your guide explain where visitors can stop and when to put the camera away.",
      "If you arrive late from Mondulkiri, choose a short walk to a permitted viewing platform. Leave the full circuit for daylight. Check the condition of the path after rain and ask which facilities are open before carrying picnic supplies around the lake."],
    km: ["ដើរតាមមាត់បឹងជាមួយមគ្គុទ្ទេសក៍មូលដ្ឋាន",
      "នៅច្រកសហគមន៍ សួរថាមានមគ្គុទ្ទេសក៍ជនជាតិដើមភាគតិចទំពួនអាចនាំដើរឬទេ។ សួរពីការប្រើប្រាស់បឹងសព្វថ្ងៃ និងទីតាំងដែលមានអត្ថន័យពិសេសតាមមាត់បឹង។ ស្ដាប់ការណែនាំពីកន្លែងដែលអាចឈប់ និងពេលដែលគួរទុកម៉ាស៊ីនថត។",
      "បើមកពីមណ្ឌលគិរីដល់យឺត សូមដើរត្រឹមកន្លែងមើលទេសភាពដែលអនុញ្ញាតឱ្យចូល។ ទុកការដើរជុំបឹងសម្រាប់ពេលមានពន្លឺថ្ងៃគ្រប់គ្រាន់។ ក្រោយភ្លៀង សួរពីស្ថានភាពផ្លូវ និងកន្លែងដែលអាចប្រើបាន មុនយកអាហារដើរជុំបឹង។"]
  },
  "kampi-dolphins-kratie": {
    en: ["Working out the boat fare",
      "A visitor report checked on 29 December 2026 lists foreign adult fares of 40,000 riel each for one or two people and 32,000 each for three or more. Three adults would pay 96,000 riel. Check the rate board and trip length at the Kampi community ticket office before boarding.",
      "Bring binoculars and ask the boatman to leave space for the animals to surface. Watch for movement where the current changes and give everyone a turn on the side with a view. A sighting is never guaranteed. Ask what happens if weather cuts the trip short."],
    km: ["គិតថ្លៃទូកមើលផ្សោត",
      "តាមកំណត់ហេតុអ្នកទេសចរដែលបានពិនិត្យថ្ងៃទី ២៩ ធ្នូ ២០២៦ ភ្ញៀវបរទេសពេញវ័យមួយឬពីរនាក់បង់ម្នាក់ ៤០ ០០០ រៀល។ ចាប់ពីបីនាក់ឡើង បង់ម្នាក់ ៣២ ០០០ រៀល។ ដូច្នេះបីនាក់អស់ ៩៦ ០០០ រៀល។ ពិនិត្យតារាងតម្លៃនិងសួររយៈពេលជិះនៅបញ្ជរសហគមន៍កាំពីមុនឡើងទូក។",
      "យកកែវយឹតតាមខ្លួន ហើយសុំឱ្យអ្នកបើកទូកទុកចន្លោះឱ្យផ្សោតងើបដកដង្ហើម។ មើលត្រង់កន្លែងចរន្តទឹកប្រែប្រួល ហើយប្ដូរវេនគ្នាមើល។ គ្មានការធានាថានឹងឃើញផ្សោតទេ។ សួរជាមុនថាបើអាកាសធាតុមិនល្អហើយត្រូវត្រឡប់មុន តើគេដោះស្រាយយ៉ាងណា។"]
  },
  "stung-treng-ramsar-site": {
    en: ["Choose a route for the water level",
      "Show a local boat operator what you hope to see, whether that is birds on exposed islands or trees rising out of the river. Ask what is visible at the present water level. A photograph from the wet season can be a poor guide to a dry-season trip.",
      "Mark both the boarding and landing points before arranging a driver. For a short outing, request a return to the same bank. Find out whether the quoted time includes stops to watch birds and whether the local guide travels in the boat with you."],
    km: ["ជ្រើសផ្លូវតាមកម្រិតទឹក",
      "ប្រាប់អ្នកបើកទូកថាចង់មើលសត្វស្លាបតាមកោះដែលលេចពីទឹក ឬដើមឈើដុះក្នុងទន្លេ។ សួរថាកម្រិតទឹកពេលនេះអាចមើលឃើញអ្វីខ្លះ។ ទិដ្ឋភាពក្នុងរូបថតរដូវវស្សាអាចខុសពីពេលអ្នកទៅនៅរដូវប្រាំង។",
      "សម្គាល់កន្លែងចុះទូកនិងឡើងគោក មុនណាត់ឡាន។ បើជិះរយៈពេលខ្លី សុំឱ្យទូកត្រឡប់មកច្រាំងដដែល។ សួរថាពេលដែលគេប្រាប់នោះរួមទាំងការឈប់មើលសត្វស្លាបឬទេ និងមានមគ្គុទ្ទេសក៍មូលដ្ឋានជិះទៅជាមួយដែរឬទេ។"]
  },
  "wat-nokor-bachey": {
    en: ["Where the old walls meet the pagoda",
      "Stand just inside the older stone entrance and look towards the painted building beyond. Follow the change in materials along the passage. The stone doorframes and the decoration of the active pagoda tell different parts of the history of worship on this site.",
      "Plan half an hour for a quiet circuit before heading back into Kampong Cham. If a ceremony is in progress, stay in the outer grounds and ask a caretaker where visitors can enter. Remove shoes at the prayer hall and ask before photographing people."],
    km: ["ពីកំពែងថ្មចាស់ដល់ព្រះវិហារ",
      "ឈរខាងក្នុងទ្វារថ្មចាស់បន្តិច ហើយមើលទៅអគារដែលមានលាបពណ៌នៅខាងមុខ។ សង្កេតការផ្លាស់ប្ដូរសម្ភារៈសំណង់នៅតាមផ្លូវ។ ស៊ុមទ្វារថ្មនិងក្បាច់លម្អព្រះវិហារដែលប្រើសព្វថ្ងៃ បង្ហាញពីការគោរពបូជានៅទីនេះតាមសម័យផ្សេងៗ។",
      "ទុកពេលកន្លះម៉ោងដើរមើលមុនត្រឡប់ទៅក្រុងកំពង់ចាម។ បើកំពុងមានពិធី សូមនៅទីធ្លាខាងក្រៅ ហើយសួរអ្នកថែវត្តថាអាចចូលតាមណា។ ដោះស្បែកជើងមុនចូលព្រះវិហារ និងសុំការអនុញ្ញាតមុនថតរូបមនុស្ស។"]
  },
  "wat-preah-theat-thmor-da": {
    en: ["A walk from the pond to the hall",
      "Ask the caretaker to point out the older temple area, the pond and the hall dating from the colonial period. Start by the water to see how the buildings are spaced. Then compare the materials used around the shrine with those of the later hall.",
      "Before leaving the paved road, check the final stretch with someone who has made the trip that day. Allow for a slower return after rain. If the hall is locked, ask about the next visiting time and enjoy the open grounds without disturbing worshippers."],
    km: ["ពីមាត់ស្រះទៅសាលា",
      "សុំអ្នកថែវត្តបង្ហាញទីតាំងប្រាសាទចាស់ ស្រះទឹក និងសាលាសម័យអាណានិគម។ ចាប់ផ្ដើមពីមាត់ស្រះដើម្បីមើលចន្លោះរវាងសំណង់នីមួយៗ។ បន្ទាប់មកប្រៀបធៀបសម្ភារៈសំណង់នៅជុំវិញទីសក្ការៈនឹងសាលាដែលសាងសង់ក្រោយ។",
      "មុនចេញពីផ្លូវក្រាលកៅស៊ូ សួរអ្នកដែលទើបធ្វើដំណើរថ្ងៃនោះពីផ្លូវចុងក្រោយ។ ទុកពេលត្រឡប់បន្ថែមក្រោយភ្លៀង។ បើសាលាបិទទ្វារ សួរពេលអាចចូលបានលើកក្រោយ ហើយដើរមើលទីធ្លាដោយមិនរំខានអ្នកមកបូជា។"]
  },
  "phnom-da": {
    en: ["A canal journey or a short road transfer",
      "From Takeo, ask the boat operator about the water level and the landing closest to the hill. If you are already in Angkor Borei, compare the short journey by road. Ask how far you will have to walk from either drop-off before choosing.",
      "Pair the hill with the museum in Angkor Borei. Seeing the objects in the museum first gives you details to look for in the stonework. If your return depends on a boat, agree whether it waits during both visits and which landing it will use."],
    km: ["ជិះទូកតាមព្រែក ឬធ្វើដំណើរតាមផ្លូវគោក",
      "ពីក្រុងតាកែវ សួរអ្នកបើកទូកអំពីកម្រិតទឹក និងកំពង់ដែលនៅជិតភ្នំជាងគេ។ បើនៅអង្គរបុរីស្រាប់ សាកប្រៀបធៀបនឹងផ្លូវគោកខ្លីពីទីនោះ។ មុនជ្រើស សួរថាពីចំណុចចុះនីមួយៗត្រូវដើរប៉ុន្មានទៀត។",
      "អាចចូលសារមន្ទីរអង្គរបុរីជាមួយដំណើរទៅភ្នំដា។ ការមើលវត្ថុបុរាណជាមុនជួយឱ្យស្គាល់ក្បាច់លើថ្មពេលឡើងភ្នំ។ បើត្រូវត្រឡប់តាមទូក ណាត់ថាតើទូកចាំនៅពេលចូលទាំងពីរកន្លែងឬអត់ និងត្រូវឡើងទូកវិញនៅកំពង់ណា។"]
  },
  "ba-phnom-resort": {
    en: ["A hill outing in Prey Veng",
      "Here the word resort describes a local recreation area. Plan a visit to the hills, temple grounds and viewpoints. Arrange accommodation separately if you intend to stay overnight. Tell the driver you want Wat Ba Phnom to distinguish the stop from the wider district.",
      "Begin at the temple grounds and ask which path is open towards the viewpoint. Look back across the rice fields to see how the hills rise from the surrounding plain. If time is short, return by the same path so you finish near your transport."],
    km: ["ដើរលេងបាភ្នំនៅព្រៃវែង",
      "ពាក្យរមណីយដ្ឋាននៅទីនេះសំដៅលើតំបន់កម្សាន្តដែលមានភ្នំ វត្ត និងកន្លែងមើលទេសភាព។ បើចង់ស្នាក់មួយយប់ ត្រូវរកកន្លែងស្នាក់នៅដោយឡែក។ ប្រាប់អ្នកបើកបរថាចង់ទៅវត្តបាភ្នំ ដើម្បីឱ្យច្បាស់ថាទៅត្រង់ណាក្នុងស្រុកបាភ្នំ។",
      "ចាប់ផ្ដើមពីបរិវេណវត្ត ហើយសួរថាផ្លូវណាបើកឱ្យឡើងទៅមើលទេសភាព។ ក្រឡេកមើលវាលស្រែជុំវិញ ដើម្បីឃើញទម្រង់ភ្នំផុសពីដីទំនាប។ បើមានពេលតិច ត្រឡប់តាមផ្លូវដដែលដើម្បីងាយជួបអ្នកបើកបរ។"]
  },
  "prey-ba-sak": {
    en: ["Finding the remains among the trees",
      "Start by asking a caretaker which features belong to the old temple and which are part of worship today. Look at how the surviving stone and brick sit in the wooded grounds. A small site like this makes more sense with a local explanation than with a quick photograph.",
      "Ask your host in Svay Rieng to check access before you set out. Save the place name in Khmer for the last turn and agree on the return fare in town. If the grounds are in use for a ceremony, wait for an invitation to approach."],
    km: ["រកមើលសំណល់ប្រាសាទក្នុងព្រៃ",
      "សួរអ្នកថែទីនោះថាផ្នែកណាជាសំណល់ប្រាសាទចាស់ ហើយផ្នែកណាប្រើសម្រាប់គោរពបូជាសព្វថ្ងៃ។ មើលទីតាំងថ្មនិងឥដ្ឋដែលនៅសល់ក្រោមម្លប់ឈើ។ ការស្ដាប់អ្នកស្រុកពន្យល់ជួយឱ្យយល់ពីអត្ថន័យនៃទីតាំងតូចនេះកាន់តែច្បាស់។",
      "សុំអ្នកនៅក្រុងស្វាយរៀងដែលអ្នកស្នាក់នៅជាមួយជួយសួរពេលអាចចូលមើលបាន។ រក្សាឈ្មោះទីតាំងជាភាសាខ្មែរសម្រាប់សួរផ្លូវបត់ចុងក្រោយ ហើយចរចាថ្លៃធ្វើដំណើរទៅមកតាំងពីក្នុងក្រុង។ បើមានពិធី សូមចាំការអនុញ្ញាតមុនចូលជិត។"]
  },
} satisfies Record<string, FieldGuide>;

export function fieldGuide(slug: string, lang: "en" | "km"): Reading | undefined {
  return Object.hasOwn(fieldGuides, slug) ? fieldGuides[slug as keyof typeof fieldGuides][lang] : undefined;
}
