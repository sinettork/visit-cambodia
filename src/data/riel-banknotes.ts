// Latest issue per denomination in the NBC gallery, checked 22 December 2026.
// Use the circulation date. The year printed on a note can be different.
// Temporary NBC-hosted previews. Replace each preview(...) with an owned
// /images/riel/... path when the permanent photography is available.
function preview(file: string) {
  const original = "https://www.nbc.gov.kh/files/pages/" + file;
  return "https://nbc.gov.kh/_next/image?url=" + encodeURIComponent(original) + "&w=640&q=75";
}

export const rielBanknotes = [
  {
    value: 50, issued: "2002-08-29",
    front: preview("gjEYSYvPxiob0ivuZHjmTSGzQDx2Agizqm9TXsMd.jpg"),
    back: preview("HVKMeVvmUN9lhxTPoTwfKtJy1bIldR299OzEgSTf.jpg"),
    en: { front: "A gateway at Banteay Srei temple.", back: "The Teuk Thla water gate on National Road 3." },
    km: { front: "ក្លោងទ្វារប្រាសាទបន្ទាយស្រី។", back: "ទ្វារទឹកទឹកថ្លានៅតាមបណ្តោយផ្លូវជាតិលេខ៣។" },
  },
  {
    value: 100, issued: "2015-01-14",
    front: preview("tEJU1QwMmOIybzNMBewkpqkxoMOVjZpyfv9302TM.jpg"),
    back: preview("6KKt4QC4Z7KYA0EWwpBxJ9EmWU8JYEJ9hjq78HOU.jpg"),
    en: { front: "King Norodom Sihanouk as a Buddhist monk.", back: "The Silver Pagoda and the Emerald Buddha." },
    km: { front: "ព្រះបាទនរោត្តម សីហនុ កាលព្រះអង្គទ្រង់ព្រះផ្នួស។", back: "ព្រះវិហារព្រះកែវមរកត និងព្រះបដិមាព្រះកែវមរកត។" },
  },
  {
    value: 200, issued: "2022-11-14",
    front: preview("ZcEJMBxSbJuOpuVh8PLWp6wQCZ9ouQub7ybskfVy.jpg"),
    back: preview("A132kN3sCawi1XFX8JdQj7nZxgP6oTDY8XdfiWot.jpg"),
    en: { front: "King Norodom Sihamoni as a young man.", back: "The Moonlight Pavilion and a statue of King Sisowath." },
    km: { front: "ព្រះបាទនរោត្តម សីហមុនី កាលពីវ័យក្មេង។", back: "ព្រះពន្លាចន្ទឆាយា និងព្រះបរមរូបព្រះបាទស៊ីសុវត្ថិ។" },
  },
  {
    value: 500, issued: "2015-01-14",
    front: preview("z25smy2LWfIQfnbEAAoBGcufFiVeKmuU4b4xX1st.jpg"),
    back: preview("fBvcExPpGWwJOB9zsaFp0Bhxbz5gXBjOgRQw6jJM.jpg"),
    en: { front: "King Norodom Sihamoni.", back: "Kizuna Bridge across the Mekong in Kampong Cham." },
    km: { front: "ព្រះបាទនរោត្តម សីហមុនី។", back: "ស្ពានគីហ្សូណាឆ្លងកាត់ទន្លេមេគង្គនៅក្រុងកំពង់ចាម។" },
  },
  {
    value: 1000, issued: "2017-10-25",
    front: preview("dtM7CW7xqpGVs7AwD2irJwVQKJZG1tbDQ3VO37lf.jpg"),
    back: preview("XouUw72nQm8gc9Nui63iAzeWyaZJknEeZDKKEM53.jpg"),
    en: { front: "King Norodom Sihanouk and a Royal Palace gable.", back: "The Royal Palace Throne Hall with a Garuda on the right." },
    km: { front: "ព្រះបាទនរោត្តម សីហនុ និងក្បាច់ហោជាងនៅព្រះបរមរាជវាំង។", back: "ព្រះទីនាំងទេវាវិនិច្ឆ័យ និងរូបគ្រុឌនៅខាងស្តាំ។" },
  },
  {
    value: 2000, issued: "2022-11-14",
    front: preview("3uRVaM77PM0gECm1xIhL2C4UwDUM5Qczy1KeQW9M.jpg"),
    back: preview("qDiKMxQ0KpHJRe2HRZslXvN0OcZXkbzPKs6w4YjS.jpg"),
    en: { front: "King Norodom Sihamoni and decorative carvings from the Royal Palace.", back: "A lion from the Sambor Prei Kuk temple complex." },
    km: { front: "ព្រះបាទនរោត្តម សីហមុនី និងក្បាច់ចម្លាក់នៅព្រះបរមរាជវាំង។", back: "រូបតោនៅតំបន់ប្រាសាទសំបូរព្រៃគុក។" },
  },
  {
    value: 5000, issued: "2017-10-25",
    front: preview("690R06CyS3JJpSqWYOGwZr0w78SLCshCbwJR231o.jpg"),
    back: preview("kHToXUg29GgfCybhmtTCzL12RlviyAa2xjISVzJs.jpg"),
    en: { front: "King Norodom Sihanouk and a five-headed naga.", back: "The nine-headed naga and the ancient bridge at Kampong Kdei." },
    km: { front: "ព្រះបាទនរោត្តម សីហនុ និងនាគក្បាល៥។", back: "នាគក្បាល៩ និងស្ពានបុរាណកំពង់ក្តី។" },
  },
  {
    value: 10000, issued: "2015-05-07",
    front: preview("kPG21LXfCc8yTSU6Lr5jj6HDQaKK3IGCzgZWDAOt.jpg"),
    back: preview("o4ceq5UVuDyPOqgsAhNCXo1QZNiEYdmBdVfESKmC.jpg"),
    en: { front: "King Norodom Sihamoni and carvings from Banteay Srei temple.", back: "Neak Pean temple and its stone horse." },
    km: { front: "ព្រះបាទនរោត្តម សីហមុនី និងក្បាច់ចម្លាក់ប្រាសាទបន្ទាយស្រី។", back: "ប្រាសាទនាគព័ន្ធ និងចម្លាក់សេះពលហៈ។" },
  },
  {
    value: 15000, issued: "2019-10-07",
    front: preview("UxdPudNZkZECljMYjmJ5XAJ1iYb1BsJUaKzaaDt2.jpg"),
    back: preview("mFs79zplr1YlfO4J8oezrzQ1EmyaiSGg8fkFmqLQ.jpg"),
    en: { front: "King Norodom Sihamoni in royal regalia.", back: "King Norodom Sihamoni with his parents and the Win-Win Monument." },
    km: { front: "ព្រះបាទនរោត្តម សីហមុនី ទ្រង់គ្រឿងព្រះមហាក្សត្រ។", back: "ព្រះករុណា ព្រះបាទនរោត្តម សីហមុនី ជាមួយព្រះវររាជបិតា និងព្រះវររាជមាតា ព្រមទាំងវិមានឈ្នះឈ្នះ។" },
  },
  {
    value: 20000, issued: "2018-05-16",
    front: preview("Fga5Fl0b1sIePRpVZPI3D5YeskqnVjW3gyvmKjsu.jpg"),
    back: preview("ixPMSV54i2ScmqKtwXwNSBXfpOcPsm4VWPI2qiBX.jpg"),
    en: { front: "King Norodom Sihamoni and carvings from Banteay Srei temple.", back: "Banteay Srei temple and a stone carving of Narasimha." },
    km: { front: "ព្រះបាទនរោត្តម សីហមុនី និងក្បាច់ចម្លាក់ប្រាសាទបន្ទាយស្រី។", back: "ប្រាសាទបន្ទាយស្រី និងចម្លាក់ថ្មនរសឹង្ហ។" },
  },
  {
    value: 30000, issued: "2021-10-18",
    front: preview("5s78VusYYYzQ9GNFfUfVHf6UafxJN837zjdLEdmP.jpg"),
    back: preview("EvPX0lZML0YGjUhny8NfMFjBd7Ghy278g948lEoF.jpg"),
    en: { front: "King Norodom Sihanouk.", back: "The Independence Monument and the Eiffel Tower on the right." },
    km: { front: "ព្រះបាទនរោត្តម សីហនុ។", back: "វិមានឯករាជ្យ និងប៉មអេហ្វែលនៅខាងស្តាំ។" },
  },
  {
    value: 50000, issued: "2026-09-25",
    front: preview("cc49101b-20ea-4f3f-bf79-4f1448c352a3.webp"),
    back: preview("14eb90d6-1c80-437b-a2df-9eccc99a84bd.webp"),
    en: { front: "King Norodom Sihanouk and a seven-headed naga.", back: "Bakong Temple and a young elephant." },
    km: { front: "ព្រះបាទនរោត្តម សីហនុ និងនាគក្បាល៧។", back: "ប្រាសាទបាគង និងកូនដំរី។" },
  },
  {
    value: 100000, issued: "2026-09-25",
    front: preview("2eab84c1-a4ce-463c-a80d-7032290f5747.webp"),
    back: preview("09ec4ecb-77a8-485d-a62a-57deb97acc58.webp"),
    en: { front: "King Norodom Sihanouk and Queen Mother Norodom Monineath Sihanouk.", back: "The royal family and a standing Garuda." },
    km: { front: "ព្រះបាទនរោត្តម សីហនុ និងសម្តេចព្រះមហាក្សត្រី នរោត្តម មុនិនាថ សីហនុ។", back: "ព្រះឆាយាលក្ខណ៍ព្រះរាជវង្ស និងរូបគ្រុឌ។" },
  },
  {
    value: 200000, issued: "2024-10-16",
    front: preview("28NZa2etRgd9z1y9tmpTlrf1aN9MszCrXHr1Yb2t.jpg"),
    back: preview("7c07Z9mi9mDJNnz6GJy0hTADDN6tXdNOSrf5SxLF.jpg"),
    en: { front: "King Norodom Sihamoni and Queen Mother Norodom Monineath Sihanouk.", back: "King Norodom Sihamoni in royal regalia." },
    km: { front: "ព្រះបាទនរោត្តម សីហមុនី និងសម្តេចព្រះមហាក្សត្រី នរោត្តម មុនិនាថ សីហនុ។", back: "ព្រះករុណា ព្រះបាទនរោត្តម សីហមុនី ទ្រង់គ្រឿងព្រះមហាក្សត្រ។" },
  },
];
