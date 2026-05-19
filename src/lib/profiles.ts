import { createClient } from "@/lib/supabase/server";
import type { ProfileRow } from "@/lib/types";

export async function getProfile(userId: string): Promise<{
  profile: ProfileRow | null;
  error: string | null;
}> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", userId)
    .maybeSingle();

  if (error) {
    return { profile: null, error: error.message };
  }

  return { profile: (data as ProfileRow | null) ?? null, error: null };
}
