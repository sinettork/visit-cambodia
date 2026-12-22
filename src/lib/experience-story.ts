import type { ActivitySlug } from "../data/experiences";
import type { Story } from "./share-story";

// Use the displayed result, including the shorter route suggested when time runs out.
// Only the card sees these values. No form data is included in a URL.
export function currentStory(slug: ActivitySlug, km: boolean, includeDays: boolean): Story {
  const t = (en: string, kh: string) => km ? kh : en;
  const text = (selector: string) => document.querySelector(selector)?.textContent?.trim() ?? "";
  const title = text(".quest h1");
  const card = (photo: string, heading: string, message: string, label = t("Cambodia", "កម្ពុជា")) =>
    ({ photo: covers[photo] ?? photo, heading, message, label });
  const finished = text("[data-finish]:not([hidden]) h2");
  switch (slug) {
    case "travel-style": {
      const result = document.querySelector<HTMLElement>("[data-result]:not([hidden])");
      if (!result) return card("angkor-dawn", title, t("Where would you start your trip?", "តើអ្នកចង់ចាប់ផ្ដើមដំណើរពីណា?"));
      const [style, place] = text("[data-result]:not([hidden]) h2").split(" · ");
      return card(result.dataset.result!, place, t("I found my Cambodia trip. What’s yours?", "ខ្ញុំរកឃើញដំណើរដែលខ្ញុំចូលចិត្តហើយ។ ចុះអ្នកវិញ?"), style);
    }
    case "after-angkor": {
      const stop = document.querySelector<HTMLElement>("[data-stop]:not([hidden])")!;
      return card(stop.dataset.stop!, text("[data-stop]:not([hidden]) h2"),
        text("[data-stop]:not([hidden]) [data-length]") + t(" · Want to come along?", " · ចង់ទៅជាមួយគ្នាទេ?"), title);
    }
    case "surprise":
    case "today": {
      const pick = document.querySelector<HTMLElement>("[data-discovery] [data-id]:not([hidden])")!;
      return card(pick.dataset.id!, text("[data-discovery] [data-id]:not([hidden]) h2"),
        slug === "today" ? t("What did you discover today?", "ថ្ងៃនេះអ្នកបានរកឃើញអ្វីខ្លះ?") : t("Where will your turn take you?", "ចុះវេនអ្នក តើអ្នកនឹងបានទៅណា?"),
        slug === "today" ? title : t("My surprise stop", "គោលដៅចៃដន្យរបស់ខ្ញុំ"));
    }
    case "budget": {
      const question = t("How long could we stay?", "តើយើងអាចស្នាក់នៅបានប៉ុន្មានថ្ងៃ?");
      if (!includeDays || !document.querySelector(".budget-results:not([hidden])")) {
        return card("phnom-penh-river", question, t("A hostel or a hotel? Let’s plan a trip to Cambodia.", "ផ្ទះសំណាក់ ឬសណ្ឋាគារ? តោះរៀបគម្រោងមកកម្ពុជា។"));
      }
      const rows = [...document.querySelectorAll(".cost-row")].map(row =>
        [...row.querySelectorAll("strong")].map(item => item.textContent!.trim()).join("   ·   "));
      return card("phnom-penh-river", t("Days in Cambodia", "ចំនួនថ្ងៃនៅកម្ពុជា"), rows.join("\n"), t("My estimate", "ការប៉ាន់ស្មានរបស់ខ្ញុំ"));
    }
    case "passport": {
      const total = text("[data-total]");
      const count = total + " / " + document.querySelectorAll("[data-seal]").length;
      return card("angkor-wat", count + t(" stamps", " ត្រា"), t("Which stamp will you collect first?", "តើអ្នកចង់ប្រមូលត្រាមួយណាមុនគេ?"), title);
    }
    case "taste": {
      const dish = text("[data-order]:not([hidden]) [data-track]:not([hidden]) h2");
      return card("market", dish || title, dish ? t("What would you order?", "ចុះអ្នកចង់កុម្ម៉ង់អ្វី?") : t("Let’s pick something to share.", "តោះជ្រើសម្ហូបញ៉ាំជាមួយគ្នា។"),
        dish ? t("My Khmer dish", "ម្ហូបខ្មែររបស់ខ្ញុំ") : undefined);
    }
    case "sounds": {
      const clip = document.querySelector<HTMLElement>("[data-sounds] figure:not([hidden])")!;
      return card(clip.dataset.sound!, text("[data-sounds] figure:not([hidden]) strong"),
        t("Close your eyes. What do you hear first?", "បិទភ្នែកស្តាប់។ តើអ្នកឮអ្វីមុនគេ?"), title);
    }
    case "first-day":
      return card("siem-reap", finished || t("សួស្ដី · Suos sdei", "សួស្ដី"), t("Try a morning at the market in Khmer.", "សាកនិយាយភាសាខ្មែរនៅផ្សារពេលព្រឹក។"));
    case "riel":
      return card("kep-crab-market", finished || title, t("Can you count your change in riel?", "តើអ្នកអាចគណនាប្រាក់អាប់ជារៀលបានទេ?"), t("Market challenge","ល្បែងគណនានៅផ្សារ"));
    case "etiquette":
      return card("royal-palace", finished || title, t("What would you do as a guest in a Khmer home?", "តើអ្នកនឹងធ្វើអ្វីពេលទៅលេងផ្ទះខ្មែរ?"));
    case "angkor":
      return card("bayon-temple", title, t("Can you find all three clues at Bayon?", "តើអ្នកអាចរកតម្រុយទាំងបីនៅបាយ័នឃើញទេ?"), text("[data-tally]") + t(" found"," បានរកឃើញ"));
    case "krama":
      return card("postcard", t("Wish you were here", "ចង់ឱ្យអ្នកនៅទីនេះដែរ"), t("Send me a postcard back!", "ផ្ញើកាតប៉ុស្តាល់មកខ្ញុំវិញផង!"), t("My krama","ក្រមារបស់ខ្ញុំ"));
    case "local-stories":
      return card("illustration",
        text(".local-stories article:not([hidden]) h2"), t("Which childhood memory would you pass on?", "តើអ្នកចង់ប្រាប់អនុស្សាវរីយ៍កុមារភាពមួយណា?"), title);
    case "seasons":
      return card("lake", "Tonlé Sap · ទន្លេសាប", t("One lake, two seasons. Watch the water change.", "បឹងតែមួយ រដូវពីរ។ មើលកម្រិតទឹកប្រែប្រួល។"), t("Wet 2002 · Dry 2003","វស្សា ២០០២ · ប្រាំង ២០០៣"));
  }
}

// Use only local images cleared for this format. Some activities use a different
// photo on the page, with its own separate credits.
const covers: Record<string, string> = {
  "la-plantation-pepper-farm": "kampot", "bambootrain-battambang": "market",
  "bou-sra-waterfall": "mondulkiri",
};
