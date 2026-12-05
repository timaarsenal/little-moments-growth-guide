import type { Json, TablesInsert } from "@/integrations/supabase/types";
import { supabase } from "@/integrations/supabase/client";
import { shiftISO } from "./age";

/** Demo child for the "try without signing up" path. */
export const DEMO_AGE_MONTHS = 18;

/** Birth date that makes the child exactly `months` old today (day clamped to 28). */
export function birthDateFor(today: string, months: number): string {
  const [y, m, d] = today.split("-").map(Number) as [number, number, number];
  const total = y * 12 + (m - 1) - months;
  const by = Math.floor(total / 12);
  const bm = (total % 12) + 1;
  return `${by}-${String(bm).padStart(2, "0")}-${String(Math.min(d, 28)).padStart(2, "0")}`;
}

export function demoProfile(userId: string, today: string, name: string): TablesInsert<"child_profiles"> {
  return {
    user_id: userId,
    child_name: name,
    birth_date: birthDateFor(today, DEMO_AGE_MONTHS),
    interests: "",
    interest_tags: ["music", "dancing", "books"],
    wake_time: "07:00",
    naps: [{ start: "13:00", end: "15:00" }] as unknown as NonNullable<Json>,
    nap_start: "13:00",
    nap_end: "15:00",
    // Parents' free time 18:00–20:00: the evening window ends 15 min before bedtime.
    bed_time: "20:15",
    morning_minutes: 15,
    evening_minutes: 120,
    weekend_minutes: 60,
    // The demo child grows up in two languages, like every new profile.
    bilingual: true,
  };
}

const DEMO_LOGS = [
  { days: 1, activity_key: "sp-02", title: "Читаем и показываем", category: "speech", duration_min: 10, reaction: "liked" },
  { days: 1, activity_key: "gm-03", title: "Мячик в корзину", category: "gross_motor", duration_min: 10, reaction: "liked" },
  { days: 2, activity_key: "sp-03", title: "Песенка с паузой", category: "speech", duration_min: 5, reaction: "ok" },
  { days: 3, activity_key: "fm-04", title: "Открой баночку", category: "fine_motor", duration_min: 5, reaction: "liked" },
] as const;

export function demoLogs(userId: string, today: string): TablesInsert<"activity_logs">[] {
  return DEMO_LOGS.map(({ days, ...l }) => ({ ...l, user_id: userId, plan_date: shiftISO(today, -days), status: "done" }));
}

/** Signs in anonymously and fills the demo profile and a few past activities. */
export async function startGuest(today: string, name: string) {
  const { data, error } = await supabase.auth.signInAnonymously();
  if (error) throw error;
  if (!data.user) throw new Error("Guest session unavailable");
  const userId = data.user.id;
  const { error: pErr } = await supabase.from("child_profiles").upsert(demoProfile(userId, today, name), { onConflict: "user_id" });
  if (pErr) throw pErr;
  const { error: lErr } = await supabase.from("activity_logs").insert(demoLogs(userId, today));
  if (lErr) throw lErr;
}
