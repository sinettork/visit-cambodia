// Illustrative daily inputs in USD. A traveler can replace these on the budget page.
export const styles = [
  { en: "Backpacker", km: "សន្សំសំចៃ", sleep: 8, meals: 8, transport: 5 },
  { en: "Comfort", km: "មធ្យម", sleep: 25, meals: 12, transport: 8 },
  { en: "Premium", km: "ប្រណីត", sleep: 90, meals: 30, transport: 25 },
];
export const dailyCost = (style: typeof styles[number]) => style.sleep + style.meals + style.transport;
export const stayCost = (style: typeof styles[number], days: number) =>
  (days - 1) * style.sleep + days * (style.meals + style.transport);

export function tripDays(available: number, reserve: number, daily: number) {
  if (![available, reserve, daily].every(Number.isFinite) || reserve < 0 || daily <= 0) return 0;
  return Math.max(0, Math.floor((available - reserve) / daily));
}

// In a three-way tie the traveler's preferred morning decides.
export function travelMatch(votes: number[]) {
  return votes.find(vote => votes.filter(v => vote === v).length >= 2) ?? votes[0];
}

export function nextChoice(options: string[], previous: string[], random = Math.random()) {
  let remaining = options.filter(option => !previous.includes(option));
  if (!remaining.length) remaining = options.filter(option => option !== previous.at(-1));
  return remaining[Math.floor(random * remaining.length)] ?? options[0];
}

export const cambodiaDay = (time: number) => Math.floor((time + 7 * 3600000) / 86400000);
