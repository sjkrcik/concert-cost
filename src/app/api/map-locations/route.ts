import { createClient } from "@/lib/supabase/server";
import { getConcerts } from "@/lib/concerts";
import { getProfile } from "@/lib/profiles";
import {
  concertLocationQuery,
  haversineMiles,
  type MapLocationsResponse,
} from "@/lib/geo";
import { delay, geocodeAddress } from "@/lib/geocode";

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  const [{ profile }, { concerts }] = await Promise.all([
    getProfile(user.id),
    getConcerts(),
  ]);

  const geocodeErrors: string[] = [];
  let home: MapLocationsResponse["home"] = null;

  if (profile?.home_address?.trim()) {
    const coords = await geocodeAddress(profile.home_address);
    if (coords) {
      home = { ...coords, label: profile.home_address.trim() };
    } else {
      geocodeErrors.push("Could not find your home address on the map.");
    }
    await delay(1100);
  }

  const mapConcerts: MapLocationsResponse["concerts"] = [];

  for (const concert of concerts) {
    const query = concertLocationQuery(concert.venue, concert.city, concert.state);
    const coords = await geocodeAddress(query);

    if (!coords) {
      geocodeErrors.push(`Could not locate: ${concert.concert_name} (${concert.city})`);
      await delay(1100);
      continue;
    }

    const distanceMiles = home ? haversineMiles(home, coords) : null;

    mapConcerts.push({
      id: concert.id,
      lat: coords.lat,
      lng: coords.lng,
      concertName: concert.concert_name,
      artist: concert.artist,
      venue: concert.venue,
      city: concert.city,
      state: concert.state,
      concertDate: concert.concert_date,
      distanceMiles,
      loggedDistance: Number(concert.distance_from_home) || 0,
    });

    await delay(1100);
  }

  return Response.json({
    home,
    concerts: mapConcerts,
    geocodeErrors,
  } satisfies MapLocationsResponse);
}
