import { createClient } from "@/lib/supabase/server";
import { DAY_TARGETS, HOME_STAPLES, LOCAL_DEFAULTS } from "@/lib/nutrition";
import { TrackerClient, type MealEntry, type BodyEntry } from "@/components/tracker-client";

export default async function Home() {
  const hasSupabase = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);
  let userEmail: string | null = null;
  let meals: MealEntry[] = [];
  let body: BodyEntry[] = [];

  if (hasSupabase) {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    userEmail = user?.email ?? null;

    if (user) {
      const today = new Date().toISOString().slice(0, 10);
      const [{ data: mealRows }, { data: bodyRows }] = await Promise.all([
        supabase.from("meal_entries").select("id, log_date, meal, item, calories, protein, carbs, fat, notes, created_at").eq("log_date", today).order("created_at", { ascending: true }),
        supabase.from("body_measurements").select("id, measured_on, weight_lbs, withings_bf_percent, waist_in, neck_in, navy_bf_percent, notes").order("measured_on", { ascending: false }).limit(8),
      ]);
      meals = (mealRows ?? []) as MealEntry[];
      body = (bodyRows ?? []) as BodyEntry[];
    }
  }

  return <TrackerClient hasSupabase={hasSupabase} userEmail={userEmail} initialMeals={meals} initialBody={body} targets={DAY_TARGETS} localDefaults={LOCAL_DEFAULTS} homeStaples={HOME_STAPLES} />;
}
