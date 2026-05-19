import type { LatLng } from "./geo";

const NOMINATIM_URL = "https://nominatim.openstreetmap.org/search";
const PHOTON_URL = "https://photon.komoot.io/api/";
const USER_AGENT = "ConcertCostTracker/1.0 (local student app)";

type PhotonFeature = {
  properties: Record<string, string | undefined>;
  geometry: { coordinates: [number, number] };
};

type NominatimHit = {
  place_id?: number;
  display_name: string;
  lat: string;
  lon: string;
};

export type AddressSuggestion = {
  id: string;
  label: string;
  lat: number;
  lng: number;
};

function nominatimHeaders(): HeadersInit {
  return { "User-Agent": USER_AGENT };
}

function formatPhotonLabel(props: Record<string, string | undefined>): string {
  const street = [props.housenumber, props.street].filter(Boolean).join(" ");
  const locality = [props.city || props.town || props.village, props.state, props.postcode]
    .filter(Boolean)
    .join(", ");
  const parts = [street || props.name, locality, props.country].filter(Boolean);
  return parts.join(", ");
}

async function searchAddressesPhoton(
  query: string,
  limit: number
): Promise<AddressSuggestion[]> {
  const params = new URLSearchParams({
    q: query,
    limit: String(limit),
    lang: "en",
  });

  const res = await fetch(`${PHOTON_URL}?${params}`, { cache: "no-store" });
  if (!res.ok) return [];

  const data = (await res.json()) as { features?: PhotonFeature[] };

  return (data.features ?? [])
    .map((feature, index) => {
      const [lng, lat] = feature.geometry.coordinates;
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
      const label = formatPhotonLabel(feature.properties);
      if (!label) return null;
      return {
        id: String(feature.properties.osm_id ?? `photon-${index}-${label}`),
        label,
        lat,
        lng,
      };
    })
    .filter((item): item is AddressSuggestion => item !== null);
}

async function searchAddressesNominatim(
  query: string,
  limit: number
): Promise<AddressSuggestion[]> {
  const params = new URLSearchParams({
    q: query,
    format: "json",
    limit: String(limit),
    addressdetails: "0",
  });

  const res = await fetch(`${NOMINATIM_URL}?${params}`, {
    headers: nominatimHeaders(),
    cache: "no-store",
  });

  if (!res.ok) return [];

  const data = (await res.json()) as NominatimHit[];

  return data
    .map((hit, index) => {
      const lat = parseFloat(hit.lat);
      const lng = parseFloat(hit.lon);
      if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
      return {
        id: String(hit.place_id ?? `${index}-${hit.display_name}`),
        label: hit.display_name,
        lat,
        lng,
      };
    })
    .filter((item): item is AddressSuggestion => item !== null);
}

export async function searchAddresses(
  query: string,
  limit = 5
): Promise<AddressSuggestion[]> {
  const q = query.trim();
  if (q.length < 2) return [];

  const photon = await searchAddressesPhoton(q, limit);
  if (photon.length > 0) return photon;

  return searchAddressesNominatim(q, limit);
}

export async function geocodeAddress(query: string): Promise<LatLng | null> {
  const results = await searchAddresses(query, 1);
  const hit = results[0];
  if (!hit) return null;
  return { lat: hit.lat, lng: hit.lng };
}

export function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
