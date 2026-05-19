"use client";

import { Fragment, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  MapContainer,
  Marker,
  Polyline,
  Popup,
  TileLayer,
  useMap,
} from "react-leaflet";
import L from "leaflet";
import { Home, Loader2, MapPin, Music } from "lucide-react";
import { formatDate } from "@/lib/calculations";
import { formatMiles, type MapLocationsResponse } from "@/lib/geo";
import { AlertBanner } from "./ui/AlertBanner";

import "leaflet/dist/leaflet.css";

const LINE_COLORS = [
  "#0d9488",
  "#7c3aed",
  "#db2777",
  "#ea580c",
  "#2563eb",
  "#ca8a04",
];

function homeIcon() {
  return L.divIcon({
    className: "map-marker-icon",
    html: `<div class="map-pin map-pin-home" title="Home">🏠</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36],
  });
}

function concertIcon(index: number) {
  return L.divIcon({
    className: "map-marker-icon",
    html: `<div class="map-pin map-pin-concert" style="--pin-color:${LINE_COLORS[index % LINE_COLORS.length]}">🎵</div>`,
    iconSize: [36, 36],
    iconAnchor: [18, 36],
    popupAnchor: [0, -36],
  });
}

function FitBounds({ points }: { points: [number, number][] }) {
  const map = useMap();

  useEffect(() => {
    if (points.length === 0) return;
    if (points.length === 1) {
      map.setView(points[0], 10);
      return;
    }
    const bounds = L.latLngBounds(points.map(([lat, lng]) => [lat, lng]));
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 12 });
  }, [map, points]);

  return null;
}

export function ConcertMapView() {
  const [data, setData] = useState<MapLocationsResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/map-locations", { signal: controller.signal })
      .then(async (res) => {
        if (!res.ok) {
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error ?? "Failed to load map data");
        }
        return res.json() as Promise<MapLocationsResponse>;
      })
      .then((json) => {
        setData(json);
        setError(null);
      })
      .catch((err: Error) => {
        if (!controller.signal.aborted) {
          setError(err.message);
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();
  }, []);

  const boundsPoints = useMemo(() => {
    if (!data) return [] as [number, number][];
    const pts: [number, number][] = [];
    if (data.home) pts.push([data.home.lat, data.home.lng]);
    for (const c of data.concerts) pts.push([c.lat, c.lng]);
    return pts;
  }, [data]);

  const defaultCenter: [number, number] = useMemo(() => {
    if (data?.home) return [data.home.lat, data.home.lng];
    if (data?.concerts[0]) return [data.concerts[0].lat, data.concerts[0].lng];
    return [39.8283, -98.5795];
  }, [data]);

  if (loading) {
    return (
      <div className="card-elevated flex flex-col items-center justify-center gap-3 min-h-[420px]">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="text-body-muted text-center max-w-sm">
          Building your map… This can take a moment while we look up addresses.
        </p>
      </div>
    );
  }

  if (error) {
    return <AlertBanner type="error" message={error} />;
  }

  if (!data?.home) {
    return (
      <div className="card-elevated card-body">
        <AlertBanner
          type="info"
          message="Add your home address on your profile so we can show distances from home to each concert."
        />
        <Link href="/profile" className="btn btn-primary btn-sm mt-4 w-fit">
          Go to Profile
        </Link>
      </div>
    );
  }

  if (data.concerts.length === 0) {
    return (
      <div className="card-elevated card-body">
        <AlertBanner
          type="info"
          message="Log at least one concert to see venues on the map."
        />
        <Link href="/add" className="btn btn-primary btn-sm mt-4 w-fit">
          Add a concert
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {data.geocodeErrors.length > 0 && (
        <AlertBanner
          type="info"
          message={`Some locations could not be found: ${data.geocodeErrors.slice(0, 3).join("; ")}${data.geocodeErrors.length > 3 ? "…" : ""}`}
        />
      )}

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_18rem] gap-4">
        <div className="card-elevated overflow-hidden rounded-2xl min-h-[420px] h-[55vh] lg:h-[min(70vh,640px)]">
          <MapContainer
            center={defaultCenter}
            zoom={5}
            className="h-full w-full z-0"
            scrollWheelZoom
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />
            <FitBounds points={boundsPoints} />

            <Marker
              position={[data.home.lat, data.home.lng]}
              icon={homeIcon()}
            >
              <Popup>
                <p className="font-semibold">🏠 Home</p>
                <p className="text-sm">{data.home.label}</p>
              </Popup>
            </Marker>

            {data.concerts.map((concert, index) => (
              <Fragment key={concert.id}>
                <Polyline
                  positions={[
                    [data.home!.lat, data.home!.lng],
                    [concert.lat, concert.lng],
                  ]}
                  pathOptions={{
                    color: LINE_COLORS[index % LINE_COLORS.length],
                    weight: 3,
                    opacity: 0.75,
                    dashArray: "10 8",
                  }}
                />
                <Marker
                  position={[concert.lat, concert.lng]}
                  icon={concertIcon(index)}
                >
                  <Popup>
                    <p className="font-semibold">{concert.concertName}</p>
                    <p className="text-sm">{concert.artist}</p>
                    <p className="text-sm text-base-content/70">
                      {concert.venue}, {concert.city}
                    </p>
                    <p className="text-sm">{formatDate(concert.concertDate)}</p>
                    {concert.distanceMiles != null && (
                      <p className="text-sm font-medium text-primary mt-1">
                        ~{formatMiles(concert.distanceMiles)} from home
                      </p>
                    )}
                  </Popup>
                </Marker>
              </Fragment>
            ))}
          </MapContainer>
        </div>

        <aside className="card-flat card-body space-y-3 max-h-[min(70vh,640px)] overflow-y-auto">
          <h3 className="text-section-title flex items-center gap-2">
            <MapPin className="h-5 w-5 text-primary" />
            Distances
          </h3>
          <p className="text-micro">
            Dashed lines show how far each show was from your home address.
          </p>
          <ul className="space-y-2">
            {data.concerts.map((concert, index) => (
              <li
                key={concert.id}
                className="rounded-xl border border-base-300 p-3 text-sm"
                style={{
                  borderLeftWidth: 4,
                  borderLeftColor: LINE_COLORS[index % LINE_COLORS.length],
                }}
              >
                <p className="font-semibold flex items-center gap-1">
                  <Music className="h-3.5 w-3.5 shrink-0" />
                  {concert.concertName}
                </p>
                <p className="text-base-content/70">{concert.artist}</p>
                {concert.distanceMiles != null ? (
                  <p className="text-primary font-medium mt-1">
                    ~{formatMiles(concert.distanceMiles)} from home
                  </p>
                ) : null}
                {concert.loggedDistance > 0 && (
                  <p className="text-micro mt-0.5">
                    You logged: {formatMiles(concert.loggedDistance)}
                  </p>
                )}
              </li>
            ))}
          </ul>
          <p className="text-micro flex items-center gap-1 pt-2 border-t border-base-300">
            <Home className="h-3.5 w-3.5" />
            Home: {data.home.label}
          </p>
        </aside>
      </div>
    </div>
  );
}
