export type LatLng = {
  lat: number;
  lng: number;
};

export type MapConcertPoint = {
  id: string;
  lat: number;
  lng: number;
  concertName: string;
  artist: string;
  venue: string;
  city: string;
  state: string;
  concertDate: string;
  distanceMiles: number | null;
  loggedDistance: number;
};

export type MapLocationsResponse = {
  home: (LatLng & { label: string }) | null;
  concerts: MapConcertPoint[];
  geocodeErrors: string[];
};

const EARTH_RADIUS_MI = 3958.8;

export function haversineMiles(a: LatLng, b: LatLng): number {
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const dLat = toRad(b.lat - a.lat);
  const dLng = toRad(b.lng - a.lng);
  const lat1 = toRad(a.lat);
  const lat2 = toRad(b.lat);

  const h =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1) * Math.cos(lat2) * Math.sin(dLng / 2) ** 2;

  return 2 * EARTH_RADIUS_MI * Math.asin(Math.sqrt(h));
}

export function formatMiles(miles: number): string {
  if (miles < 10) return `${miles.toFixed(1)} mi`;
  return `${Math.round(miles)} mi`;
}

export function concertLocationQuery(venue: string, city: string, state: string): string {
  return [venue, city, state].filter(Boolean).join(", ");
}
