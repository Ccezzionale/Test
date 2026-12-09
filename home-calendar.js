import { supabase } from "./supabase.js";

// Fixtures are separate from played results. Never add pending matches to standings.
export async function loadHomeCalendar() {
  const { data, error } = await supabase.from("fantacalcio_fixtures")
    .select("conference,phase,gw,home_team,away_team")
    .in("conference", ["Conf A", "Conf B", "Unificata"])
    .eq("phase", "Regular")
    .order("gw", { ascending: true });
  if (error) throw error;
  return Array.isArray(data) ? data : [];
}
export function calendarRound(calendar, conference, lastCompleted) {
  return calendar.filter(f => f.conference === conference && Number(f.gw) > lastCompleted)
    .reduce((first, f) => first === null ? Number(f.gw) : Math.min(first, Number(f.gw)), null);
}
export function calendarFixtures(calendar, conference, gw, canonical) {
  if (!gw) return [];
  return calendar.filter(f => f.conference === conference && Number(f.gw) === Number(gw))
    .map(f => ({ home: canonical(f.home_team), away: canonical(f.away_team) }));
}
