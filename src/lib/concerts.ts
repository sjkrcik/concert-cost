import { createClient } from "@/lib/supabase/server";
import type { ConcertRow } from "@/lib/types";

export async function getConcerts(): Promise<{
  concerts: ConcertRow[];
  error: string | null;
}> {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("concerts")
    .select("*")
    .order("concert_date", { ascending: false });

  if (error) {
    return { concerts: [], error: error.message };
  }

  return { concerts: (data ?? []) as ConcertRow[], error: null };
}
