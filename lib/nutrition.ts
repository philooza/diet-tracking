export type DayType = "rest" | "active" | "training" | "refeed";

export const DAY_TARGETS: Record<DayType, { label: string; calories: number; proteinMin: number; proteinMax: number; fatMin: number; fatMax: number; notes: string }> = {
  rest: { label: "Rest day", calories: 1700, proteinMin: 130, proteinMax: 155, fatMin: 50, fatMax: 60, notes: "No formal training. Keep protein high and use volume foods if hungry." },
  active: { label: "Active day", calories: 1900, proteinMin: 130, proteinMax: 155, fatMin: 50, fatMax: 60, notes: "Light cardio, lots of walking, no formal training." },
  training: { label: "Training day", calories: 1950, proteinMin: 130, proteinMax: 155, fatMin: 50, fatMax: 60, notes: "Lift or run. Never push deficit deeper than ~750 kcal." },
  refeed: { label: "Refeed day", calories: 2400, proteinMin: 130, proteinMax: 155, fatMin: 50, fatMax: 70, notes: "Programmed maintenance day on hardest training day; carbs fill the gap." },
};

export const LOCAL_DEFAULTS = [
  { place: "GYG", order: "Single chicken bowl with cheese", kcal: 690, protein: 44, carbs: 65, fat: 25, note: "standard cut order; restaurant estimate ±100 kcal" },
  { place: "Tori-Q", order: "Chicken skewers + rice", kcal: 620, protein: 38, carbs: 72, fat: 18, note: "sauce/rice portion drives variance" },
  { place: "Subway", order: "6-inch chicken teriyaki / roast chicken", kcal: 430, protein: 28, carbs: 55, fat: 10, note: "depends on sauce and cheese" },
  { place: "Tamoya", order: "Udon + lean protein", kcal: 650, protein: 32, carbs: 92, fat: 16, note: "tempura adds quickly" },
  { place: "Qin Ji", order: "Liangpi / rougamo style meal", kcal: 720, protein: 28, carbs: 95, fat: 24, note: "oil is the dominant uncertainty" },
  { place: "Omnivore", order: "Protein bowl", kcal: 600, protein: 42, carbs: 55, fat: 20, note: "good default if dressing controlled" },
  { place: "McDonald's", order: "Grilled chicken wrap", kcal: 430, protein: 28, carbs: 45, fat: 14, note: "cleaner-cheat option; no moralizing" },
  { place: "Chick-fil-A Bugis+", order: "Grilled option", kcal: 450, protein: 35, carbs: 42, fat: 14, note: "avoid fried default when cutting" },
];

export const HOME_STAPLES = ["Red Tractor protein oats", "Rokeby/Kobrey high-protein milk", "low-fat cottage cheese", "Chobani Fit", "whey", "PBfit", "kiwi", "papaya", "banana", "Baker & Cook sourdough", "lean ground beef", "chicken breast", "fusilli", "white rice", "air-fried potato", "avocado", "olive oil"];

export function navyBodyFat(waistIn: number, neckIn: number) {
  return Math.round((86.01 * Math.log10(waistIn - neckIn) - 70.041 * Math.log10(69) + 36.76) * 10) / 10;
}

export function macroCalories(protein: number, carbs: number, fat: number) {
  return protein * 4 + carbs * 4 + fat * 9;
}
