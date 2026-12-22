export const initialBudget = {
  people: 2, days: 7, nights: 6, rooms: 1, room: 25, food: 12, transport: 45, activities: 37,
};

export type TravelBudget = typeof initialBudget;
export const budgetFields = Object.keys(initialBudget) as (keyof TravelBudget)[];

export function calculateBudget(input: TravelBudget) {
  const { people, days, nights, rooms, room, food, transport, activities } = input;
  const lodging = nights * rooms * Math.round(room * 100);
  const meals = people * days * Math.round(food * 100);
  const extras = people * (Math.round(transport * 100) + Math.round(activities * 100));
  const cents = lodging + meals + extras;
  return { total: cents / 100, person: cents / people / 100, daily: cents / people / days / 100 };
}
