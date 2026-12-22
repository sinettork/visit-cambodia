// Latest issue per denomination in the NBC gallery, checked 22 December 2026.
// Use the circulation date. The year printed on a note can be different.
export const banknoteGallery = "https://nbc.gov.kh/about/currency-gallery/banknotes-in-circulation";
export const rielBanknotes = [
  {
    value: 50, issued: "2002-08-29",
    en: "The Teuk Thla water gate on National Road 3.",
    km: "ទ្វារទឹកទឹកថ្លានៅតាមបណ្តោយផ្លូវជាតិលេខ៣។",
  },
  {
    value: 100, issued: "2015-01-14",
    en: "The Silver Pagoda and the Emerald Buddha.",
    km: "ព្រះវិហារព្រះកែវមរកត និងព្រះបដិមាព្រះកែវមរកត។",
  },
  {
    value: 200, issued: "2022-11-14",
    en: "The Moonlight Pavilion and a statue of King Sisowath.",
    km: "ព្រះពន្លាចន្ទឆាយា និងព្រះបរមរូបព្រះបាទស៊ីសុវត្ថិ។",
  },
  {
    value: 500, issued: "2015-01-14",
    en: "Kizuna Bridge across the Mekong in Kampong Cham.",
    km: "ស្ពានគីហ្សូណាឆ្លងកាត់ទន្លេមេគង្គនៅក្រុងកំពង់ចាម។",
  },
  {
    value: 1000, issued: "2017-10-25",
    en: "The Royal Palace Throne Hall with a Garuda on the right.",
    km: "ព្រះទីនាំងទេវាវិនិច្ឆ័យ និងរូបគ្រុឌនៅខាងស្តាំ។",
  },
  {
    value: 2000, issued: "2022-11-14",
    en: "A lion from the Sambor Prei Kuk temple complex.",
    km: "រូបតោនៅតំបន់ប្រាសាទសំបូរព្រៃគុក។",
  },
  {
    value: 5000, issued: "2017-10-25",
    en: "The nine-headed naga and the ancient bridge at Kampong Kdei.",
    km: "នាគក្បាល៩ និងស្ពានបុរាណកំពង់ក្តី។",
  },
  {
    value: 10000, issued: "2015-05-07",
    en: "Neak Pean temple and its stone horse.",
    km: "ប្រាសាទនាគព័ន្ធ និងចម្លាក់សេះពលហៈ។",
  },
  {
    value: 15000, issued: "2019-10-07",
    en: "King Norodom Sihamoni with his parents and the Win-Win Monument.",
    km: "ព្រះករុណា ព្រះបាទនរោត្តម សីហមុនី ជាមួយព្រះវររាជបិតា និងព្រះវររាជមាតា ព្រមទាំងវិមានឈ្នះឈ្នះ។",
  },
  {
    value: 20000, issued: "2018-05-16",
    en: "Banteay Srei temple and a stone carving of Narasimha.",
    km: "ប្រាសាទបន្ទាយស្រី និងចម្លាក់ថ្មនរសឹង្ហ។",
  },
  {
    value: 30000, issued: "2021-10-18",
    en: "The Independence Monument and the Eiffel Tower on the right.",
    km: "វិមានឯករាជ្យ និងប៉មអេហ្វែលនៅខាងស្តាំ។",
  },
  {
    value: 50000, issued: "2026-09-25",
    en: "Bakong Temple and a young elephant.",
    km: "ប្រាសាទបាគង និងកូនដំរី។",
  },
  {
    value: 100000, issued: "2026-09-25",
    en: "The royal family and a standing Garuda.",
    km: "ព្រះឆាយាលក្ខណ៍ព្រះរាជវង្ស និងរូបគ្រុឌ។",
  },
  {
    value: 200000, issued: "2024-10-16",
    en: "King Norodom Sihamoni in royal regalia.",
    km: "ព្រះករុណា ព្រះបាទនរោត្តម សីហមុនី ទ្រង់គ្រឿងព្រះមហាក្សត្រ។",
  },
].map(({ value, issued, en, km }) => ({
  value, issued, en, km,
  href: banknoteGallery + "/" + value + "-" + issued.slice(0, 4),
}));
