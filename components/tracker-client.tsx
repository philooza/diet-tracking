"use client";

import { useMemo, useState, useTransition } from "react";
import { Activity, Beef, CalendarDays, Dumbbell, LogIn, Scale, Sparkles, Utensils } from "lucide-react";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";
import { navyBodyFat, type DayType } from "@/lib/nutrition";

type Targets = Record<DayType, { label: string; calories: number; proteinMin: number; proteinMax: number; fatMin: number; fatMax: number; notes: string }>;
type LocalDefault = { place: string; order: string; kcal: number; protein: number; carbs: number; fat: number; note: string };
export type MealEntry = { id: string; log_date: string; meal: string; item: string; calories: number; protein: number; carbs: number; fat: number; notes: string | null; created_at?: string };
export type BodyEntry = { id: string; measured_on: string; weight_lbs: number; withings_bf_percent: number | null; waist_in: number; neck_in: number; navy_bf_percent: number; notes: string | null };
type ParsedFood = { meal: string; item: string; calories: number; protein: number; carbs: number; fat: number; notes: string; confidence: "low" | "medium" | "high"; caveat?: string };

function todaySgt() {
  return new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Singapore", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
}

export function TrackerClient({ hasSupabase, userEmail, initialMeals, initialBody, targets, localDefaults, homeStaples }: { hasSupabase: boolean; userEmail: string | null; initialMeals: MealEntry[]; initialBody: BodyEntry[]; targets: Targets; localDefaults: LocalDefault[]; homeStaples: string[] }) {
  const [dayType, setDayType] = useState<DayType>("training");
  const [meals, setMeals] = useState(initialMeals);
  const [body, setBody] = useState(initialBody);
  const [mealForm, setMealForm] = useState({ meal: "Lunch", item: "", calories: "", protein: "", carbs: "", fat: "", notes: "" });
  const [foodDescription, setFoodDescription] = useState("");
  const [parsedFood, setParsedFood] = useState<ParsedFood | null>(null);
  const [bodyForm, setBodyForm] = useState({ weight: "", withings: "", waist: "", neck: "", notes: "" });
  const [message, setMessage] = useState("");
  const [pending, startTransition] = useTransition();
  const target = targets[dayType];
  const totals = useMemo(() => meals.reduce((acc, row) => ({ calories: acc.calories + Number(row.calories || 0), protein: acc.protein + Number(row.protein || 0), carbs: acc.carbs + Number(row.carbs || 0), fat: acc.fat + Number(row.fat || 0) }), { calories: 0, protein: 0, carbs: 0, fat: 0 }), [meals]);

  async function login() { window.location.href = "/login"; }
  async function logout() { const supabase = createClient(); await supabase.auth.signOut(); window.location.reload(); }

  async function parseFoodDescription() {
    if (!foodDescription.trim()) { setMessage("Describe what you ate first."); return; }
    setMessage("Parsing food description...");
    try {
      const response = await fetch("/api/parse-food", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ description: foodDescription, meal: mealForm.meal }),
      });
      const data = await response.json();
      if (!response.ok || data.error) throw new Error(data.error || "Parser failed");
      const parsed = data.parsed as ParsedFood;
      setParsedFood(parsed);
      setMealForm({
        meal: parsed.meal || mealForm.meal,
        item: parsed.item,
        calories: String(parsed.calories),
        protein: String(parsed.protein),
        carbs: String(parsed.carbs),
        fat: String(parsed.fat),
        notes: [parsed.notes, parsed.caveat, data.source ? `Parser: ${data.source}` : ""].filter(Boolean).join(" "),
      });
      setMessage("Parsed estimate ready. Review it, then log.");
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Parser failed");
    }
  }

  function addMeal() {
    const row: MealEntry = { id: crypto.randomUUID(), log_date: todaySgt(), meal: mealForm.meal, item: mealForm.item, calories: Number(mealForm.calories || 0), protein: Number(mealForm.protein || 0), carbs: Number(mealForm.carbs || 0), fat: Number(mealForm.fat || 0), notes: mealForm.notes || null };
    if (!row.item || !row.calories) { setMessage("Add at least an item and calories."); return; }
    startTransition(async () => {
      if (hasSupabase && userEmail) {
        const supabase = createClient();
        const { error } = await supabase.from("meal_entries").insert(row);
        if (error) { setMessage(error.message); return; }
      }
      setMeals([...meals, row]); setMealForm({ ...mealForm, item: "", calories: "", protein: "", carbs: "", fat: "", notes: "" }); setMessage("Meal logged.");
    });
  }

  function addBody() {
    const waist = Number(bodyForm.waist); const neck = Number(bodyForm.neck); const bf = waist && neck ? navyBodyFat(waist, neck) : 0;
    const row: BodyEntry = { id: crypto.randomUUID(), measured_on: todaySgt(), weight_lbs: Number(bodyForm.weight), withings_bf_percent: bodyForm.withings ? Number(bodyForm.withings) : null, waist_in: waist, neck_in: neck, navy_bf_percent: bf, notes: bodyForm.notes || null };
    if (!row.weight_lbs || !waist || !neck) { setMessage("Weight, waist, and neck are required for body check-ins."); return; }
    startTransition(async () => {
      if (hasSupabase && userEmail) {
        const supabase = createClient();
        const { error } = await supabase.from("body_measurements").insert(row);
        if (error) { setMessage(error.message); return; }
      }
      setBody([row, ...body]); setBodyForm({ weight: "", withings: "", waist: "", neck: "", notes: "" }); setMessage(`Body check-in added. Navy BF: ${bf}%`);
    });
  }

  const remaining = target.calories - totals.calories;
  return <main className="min-h-screen bg-[#0d1110] text-stone-50">
    <div className="mx-auto max-w-7xl px-5 py-8">
      <header className="flex flex-col gap-5 rounded-[2rem] border border-lime-300/20 bg-gradient-to-br from-stone-900 to-emerald-950 p-7 shadow-2xl md:flex-row md:items-center md:justify-between">
        <div><p className="text-sm uppercase tracking-[0.35em] text-lime-300">Ed's Nutrition Tracker</p><h1 className="mt-3 text-4xl font-semibold tracking-tight">Lean by July 4, without white-knuckling hunger.</h1><p className="mt-3 max-w-3xl text-stone-300">Singapore-localized food logging, day-type targets, body-comp check-ins, and honest restaurant caveats. Muscle preservation outranks speed.</p></div>
        <div className="rounded-2xl bg-black/25 p-4 text-sm text-stone-200">{hasSupabase ? (userEmail ? <><p>Signed in as {userEmail}</p><Button className="mt-3" onClick={logout}>Sign out</Button></> : <><p>Supabase configured. Sign in to persist logs.</p><Button className="mt-3" onClick={login}><LogIn className="mr-2 h-4 w-4"/>Sign in</Button></>) : <p>Supabase project blocked/not configured yet. Local demo mode is active.</p>}</div>
      </header>

      <section className="mt-6 grid gap-4 md:grid-cols-4">{(Object.keys(targets) as DayType[]).map((key) => <button key={key} onClick={() => setDayType(key)} className={`rounded-2xl border p-4 text-left transition ${dayType===key ? "border-lime-300 bg-lime-300/10" : "border-white/10 bg-white/5 hover:bg-white/10"}`}><CalendarDays className="h-5 w-5 text-lime-300"/><p className="mt-2 font-semibold">{targets[key].label}</p><p className="text-sm text-stone-300">{targets[key].calories} kcal</p></button>)}</section>

      <section className="mt-6 grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6"><div className="flex items-center gap-2"><Activity className="text-lime-300"/><h2 className="text-2xl font-semibold">Today so far ({target.label})</h2></div><div className="mt-5 grid gap-4 sm:grid-cols-4">{[["Calories", totals.calories, target.calories, "kcal"], ["Protein", totals.protein, target.proteinMin, "g min"], ["Carbs", totals.carbs, null, "g"], ["Fat", totals.fat, target.fatMax, "g cap"]].map(([label, val, cap, unit]) => <div key={String(label)} className="rounded-2xl bg-black/25 p-4"><p className="text-sm text-stone-400">{label}</p><p className="mt-1 text-2xl font-semibold">{Math.round(Number(val))}</p><p className="text-xs text-stone-400">{cap ? `/ ${cap} ${unit}` : unit}</p></div>)}</div><p className="mt-4 text-stone-300">Remaining: <b className={remaining < 0 ? "text-amber-300" : "text-lime-300"}>{remaining} kcal</b>. Protein remaining to floor: <b>{Math.max(0, target.proteinMin - totals.protein)}g</b>. {totals.protein < 65 ? "⚠️ If this is after lunch, protein is behind pace." : "Protein pacing looks workable."}</p></div>
        <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6"><div className="flex items-center gap-2"><Dumbbell className="text-lime-300"/><h2 className="text-2xl font-semibold">Rules baked in</h2></div><ul className="mt-4 space-y-3 text-sm text-stone-300"><li>• Restaurant entries are shown as one best estimate, but trend analysis treats them as ±100 kcal.</li><li>• Lower-ab fat is last-depot biology, not age or failure.</li><li>• Assessments bias 14-day and 30-day deltas, not single readings.</li><li>• Refeed = programmed 2,400 kcal maintenance day, not a cheat.</li></ul></div>
      </section>

      <section className="mt-6 rounded-3xl border border-lime-300/20 bg-lime-300/[0.06] p-6">
        <div className="flex items-center gap-2"><Sparkles className="text-lime-300"/><h2 className="text-2xl font-semibold">Natural-language meal parser</h2></div>
        <p className="mt-2 text-sm text-stone-300">Type it like a chat message — e.g. “GYG chicken bowl with cheese” or “2 eggs, sourdough toast, whey shake”. The parser estimates one best macro line, then pre-fills the manual log for review.</p>
        <div className="mt-4 grid gap-3 lg:grid-cols-[1fr_auto]">
          <textarea className="input min-h-28" value={foodDescription} onChange={e=>setFoodDescription(e.target.value)} placeholder="Describe what you ate..." />
          <Button className="h-fit lg:mt-8" disabled={pending} onClick={parseFoodDescription}>Parse food</Button>
        </div>
        {parsedFood && <div className="mt-4 rounded-2xl bg-black/25 p-4 text-sm text-stone-200"><b>{parsedFood.item}</b> — ~{parsedFood.calories} kcal | P: {parsedFood.protein}g C: {parsedFood.carbs}g F: {parsedFood.fat}g <span className="text-stone-400">({parsedFood.confidence} confidence)</span>{parsedFood.caveat && <p className="mt-1 text-amber-200">{parsedFood.caveat}</p>}</div>}
      </section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2"><div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6"><div className="flex items-center gap-2"><Utensils className="text-lime-300"/><h2 className="text-2xl font-semibold">Log meal</h2></div><div className="mt-4 grid gap-3 sm:grid-cols-2"><input className="input" value={mealForm.meal} onChange={e=>setMealForm({...mealForm, meal:e.target.value})} placeholder="Meal"/><input className="input" value={mealForm.item} onChange={e=>setMealForm({...mealForm, item:e.target.value})} placeholder="Item"/><input className="input" value={mealForm.calories} onChange={e=>setMealForm({...mealForm, calories:e.target.value})} placeholder="Calories" type="number"/><input className="input" value={mealForm.protein} onChange={e=>setMealForm({...mealForm, protein:e.target.value})} placeholder="Protein g" type="number"/><input className="input" value={mealForm.carbs} onChange={e=>setMealForm({...mealForm, carbs:e.target.value})} placeholder="Carbs g" type="number"/><input className="input" value={mealForm.fat} onChange={e=>setMealForm({...mealForm, fat:e.target.value})} placeholder="Fat g" type="number"/><input className="input sm:col-span-2" value={mealForm.notes} onChange={e=>setMealForm({...mealForm, notes:e.target.value})} placeholder="Notes / estimate basis"/></div><Button className="mt-4" disabled={pending} onClick={addMeal}>Log meal</Button>{message && <p className="mt-3 text-sm text-lime-200">{message}</p>}</div>
      <div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6"><div className="flex items-center gap-2"><Scale className="text-lime-300"/><h2 className="text-2xl font-semibold">Body check-in</h2></div><div className="mt-4 grid gap-3 sm:grid-cols-2"><input className="input" value={bodyForm.weight} onChange={e=>setBodyForm({...bodyForm, weight:e.target.value})} placeholder="Weight lbs" type="number"/><input className="input" value={bodyForm.withings} onChange={e=>setBodyForm({...bodyForm, withings:e.target.value})} placeholder="Withings BF %" type="number"/><input className="input" value={bodyForm.waist} onChange={e=>setBodyForm({...bodyForm, waist:e.target.value})} placeholder="Waist in" type="number"/><input className="input" value={bodyForm.neck} onChange={e=>setBodyForm({...bodyForm, neck:e.target.value})} placeholder="Neck in" type="number"/><input className="input sm:col-span-2" value={bodyForm.notes} onChange={e=>setBodyForm({...bodyForm, notes:e.target.value})} placeholder="Notes"/></div><Button className="mt-4" disabled={pending} onClick={addBody}>Add check-in</Button></div></section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2"><div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6"><h2 className="text-2xl font-semibold">Meal log</h2><div className="mt-4 overflow-x-auto"><table className="w-full text-left text-sm"><thead className="text-stone-400"><tr><th>Meal</th><th>Item</th><th>Cal</th><th>P</th><th>C</th><th>F</th></tr></thead><tbody>{meals.map(m=><tr key={m.id} className="border-t border-white/10"><td className="py-2">{m.meal}</td><td>{m.item}</td><td>{m.calories}</td><td>{m.protein}</td><td>{m.carbs}</td><td>{m.fat}</td></tr>)}</tbody></table></div><p className="mt-4 text-xs text-stone-400">CSV-ready columns: Log Date, Meal, Item, Calories, Protein, Carbs, Fat, Notes.</p></div><div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6"><h2 className="text-2xl font-semibold">Recent body readings</h2><div className="mt-4 space-y-2">{body.map(b=><div key={b.id} className="rounded-xl bg-black/20 p-3 text-sm"><b>{b.measured_on}</b>: {b.weight_lbs} lb, waist {b.waist_in} in, neck {b.neck_in} in, Navy BF {b.navy_bf_percent}%</div>)}</div></div></section>

      <section className="mt-6 grid gap-6 lg:grid-cols-2"><div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6"><div className="flex items-center gap-2"><Beef className="text-lime-300"/><h2 className="text-2xl font-semibold">Singapore defaults</h2></div><div className="mt-4 grid gap-3">{localDefaults.map(d=><button key={d.place+d.order} onClick={()=>setMealForm({...mealForm, meal:"Meal", item:`${d.place}: ${d.order}`, calories:String(d.kcal), protein:String(d.protein), carbs:String(d.carbs), fat:String(d.fat), notes:d.note})} className="rounded-2xl bg-black/20 p-3 text-left hover:bg-black/35"><b>{d.place}</b> — {d.order}<p className="text-sm text-stone-400">~{d.kcal} kcal | P {d.protein} C {d.carbs} F {d.fat}. {d.note}</p></button>)}</div></div><div className="rounded-3xl border border-white/10 bg-white/[0.04] p-6"><h2 className="text-2xl font-semibold">Home staples</h2><div className="mt-4 flex flex-wrap gap-2">{homeStaples.map(s=><span key={s} className="rounded-full bg-lime-300/10 px-3 py-1 text-sm text-lime-100">{s}</span>)}</div><p className="mt-5 text-stone-300">When hungry in a deficit, bias dinner toward cottage cheese, Greek yogurt, egg whites, leafy greens, cucumber, berries, and lean protein before adding calorie-dense fats.</p></div></section>
    </div>
  </main>;
}
