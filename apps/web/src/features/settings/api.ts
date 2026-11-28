import { createClient } from "@/lib/supabase/client";
import type { FocusAreaId } from "@/lib/focus-areas";
import { fetchAll } from "@/lib/supabase/fetch-all";

export type Profile = {
  id: string;
  display_name: string | null;
  timezone: string;
  focus_areas: FocusAreaId[];
  interests: string | null;
  reminders_enabled: boolean;
  theme: "light" | "dark";
  is_adult_confirmed: boolean;
  onboarded_at: string | null;
};

const COLUMNS =
  "id,display_name,timezone,focus_areas,interests,reminders_enabled,theme,is_adult_confirmed,onboarded_at";

export async function fetchProfile(): Promise<Profile> {
  const { data, error } = await createClient().from("profiles").select(COLUMNS).single();
  if (error) throw new Error(error.message);
  return data as Profile;
}

export type ProfileUpdate = Partial<
  Pick<Profile, "display_name" | "timezone" | "focus_areas" | "interests" | "reminders_enabled" | "theme">
>;

export async function updateProfile(id: string, values: ProfileUpdate) {
  const { error } = await createClient().from("profiles").update(values).eq("id", id);
  if (error) throw new Error(error.message);
}

/** Kept out of the profile query so the app still loads before its migration has run. */
export async function fetchEmailReminders(): Promise<boolean> {
  const { data, error } = await createClient().from("profiles").select("email_reminders_enabled").single();
  if (error) throw new Error(error.message);
  return Boolean(data.email_reminders_enabled);
}

export async function setEmailReminders(id: string, on: boolean) {
  const { error } = await createClient().from("profiles").update({ email_reminders_enabled: on }).eq("id", id);
  if (error) throw new Error(error.message);
}

const EXPORT_TABLES = [
  "profiles",
  "tasks",
  "habits",
  "habit_logs",
  "goals",
  "goal_milestones",
  "goal_logs",
  "workout_logs",
  "fitness_sessions",
  "daily_activity",
  "body_logs",
  "checkins",
  "focus_sessions",
  "expenses",
  "incomes",
  "bills",
  "budgets",
  "savings_goals",
  "time_blocks",
  "journal_keys",
  "journal_entries",
  "period_logs",
  "meals",
  "mind_logs",
] as const;

/**
 * Everything Dovie stores for this account, as JSON. Journal pages are
 * included as written; pages from the older encrypted journal stay as ciphertext.
 */
export async function exportMyData(): Promise<Blob> {
  const supabase = createClient();
  const out: Record<string, unknown> = {
    exported_at: new Date().toISOString(),
    note: "Journal pages written in the older encrypted journal are exported as ciphertext and cannot be read.",
  };
  for (const table of EXPORT_TABLES) {
    // Every row, not just the first 1,000; ordered by the primary key so pages
    // don't overlap.
    const key = table === "journal_keys" ? "user_id" : "id";
    const { data, error } = await fetchAll((from, to) => supabase.from(table).select("*").order(key).range(from, to));
    // A table whose migration hasn't run yet simply has nothing to export.
    if (error && (error.code === "42P01" || error.code === "PGRST205")) continue;
    if (error) throw new Error(`${table}: ${error.message}`);
    out[table] = data;
  }
  return new Blob([JSON.stringify(out, null, 2)], { type: "application/json" });
}

export async function clearMyData() {
  const { error } = await createClient().rpc("clear_my_data");
  if (error) throw new Error(error.message);
}

export async function deleteMyAccount() {
  const supabase = createClient();
  const { error } = await supabase.rpc("delete_my_account");
  if (error) throw new Error(error.message);
  // The account is gone, so only the local session needs clearing.
  await supabase.auth.signOut({ scope: "local" });
}
