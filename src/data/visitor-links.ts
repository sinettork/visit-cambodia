// Public actions tied to specific, reviewed URLs. Editable links continue to use isGovernmentLink.
export const visitorLinks = {
  advice: "https://www.gov.uk/foreign-travel-advice/cambodia",
  elephant: "https://elephantvalleyproject.org/visit-options/",
  pepper: "https://laplantation.com/en/visit-us/our-farm-kampot/",
  malis: "https://malis.thalias.com.kh/malis-phnom-penh/",
  breakfast: "https://malis.thalias.com.kh/menu/breakfast-menu/",
  cuisine: "https://www.cuisinewatdamnak.com/siem-reap/",
  bistro: "https://www.rikitikitavi-kampot.com/restaurant-bar/",
  kampotRide: "https://hengtours.com/tours/",
  kampi: "https://darlengcambodia.com/seeing-the-irrawaddy-dolphins-in-kracheh-kratie-cambodia/",
  hiking: "https://www.lonelyplanet.com/articles/best-national-parks-cambodia",
  jaanMenu: "https://www.foodpanda.com.kh/en/restaurant/u1or/jaanbai-restaurant-battambang",
  museum: "https://www.cambodiamuseum.info/en_information_visitors.html",
  community: "https://www.visitbanteaychhmar.org/visitor-activities/tour-guides/",
  tea: "https://www.raffles.com/siem-reap/dining/the-conservatory/",
  jaan: "https://cambodianchildrenstrust.org/jaan-bai-restaurant/",
  unesco: "https://whc.unesco.org/en/list/1224/",
  inscription: "https://khmercivilization.ams.com.kh/detail/33682",
  park: "https://www.angkorenterprise.gov.kh/en/available-tickets?tab=temples",
  boat: "https://ctb.gov.kh/travel-tips/5",
} as const;

type Link = readonly [key: keyof typeof visitorLinks, en: string, km: string];
export const visitorActions: Partial<Record<string, Link>> = {
  "elephant-valley-project-mondulkiri": ["elephant", "Compare visit times and fees", "មើលម៉ោងនិងតម្លៃតាមកម្មវិធី"],
  "la-plantation-pepper-farm": ["pepper", "Farm visits and bookings", "ព័ត៌មាននិងការកក់ទស្សនាចម្ការ"],
  "malis-restaurant-phnom-penh": ["malis", "Malis Phnom Penh reservations", "កក់តុនៅម្លិះ ភ្នំពេញ"],
  "cuisine-wat-damnak": ["cuisine", "Check the Siem Reap menu", "មើលបញ្ជីម្ហូបសាខាសៀមរាប"],
  "rikitikitavi-kampot": ["bistro", "Terrace menu", "មើលបញ្ជីម្ហូប"],
  "national-museum-cambodia": ["museum", "Museum tickets and tours", "សំបុត្រនិងការនាំទស្សនាសារមន្ទីរ"],
  "banteay-chhmar": ["community", "Community guides", "មគ្គុទ្ទេសក៍សហគមន៍"],
  "raffles-grand-hotel-angkor": ["tea", "Afternoon tea reservations", "កក់តុពិសាតែពេលរសៀល"],
  "jaan-bai-restaurant": ["jaan", "The restaurant’s social mission", "បេសកកម្មសង្គមរបស់ភោជនីយដ្ឋាន"],
  "prasat-preah-vihear": ["unesco", "Explore UNESCO’s photographs and maps", "មើលរូបថតនិងផែនទីរបស់យូណេស្កូ"],
  "ta-moan-thom": ["inscription", "Read about K.1186", "អានអំពីសិលាចារឹក K.1186"],
  "bayon-temple": ["park", "Angkor park passes", "បណ្ណចូលទស្សនាអង្គរ"],
  "ta-prohm": ["park", "Angkor park passes", "បណ្ណចូលទស្សនាអង្គរ"],
  "koh-ker-pyramid": ["park", "Koh Ker tickets", "បណ្ណចូលទស្សនាកោះកេរ"],
  "kampi-dolphins-kratie": ["kampi", "Visitor report on fares", "កំណត់ហេតុអ្នកទេសចរនិងតម្លៃទូក"],
  "kirirom-national-park": ["hiking", "Kirirom trail description", "អានអំពីផ្លូវដើរនៅគិរីរម្យ"],
  "koh-rong": ["boat", "Tourism Board ferry estimates", "តម្លៃទូកយោងពីក្រុមប្រឹក្សាភិបាលទេសចរណ៍"],
};

export const menuActions: Partial<Record<string, Link>> = {
  "malis-restaurant-phnom-penh": ["breakfast", "Breakfast menu", "បញ្ជីអាហារពេលព្រឹក"],
  "jaan-bai-restaurant": ["jaanMenu", "Delivery menu prices", "តម្លៃម្ហូបលើកម្មវិធីដឹកជញ្ជូន"],
};
