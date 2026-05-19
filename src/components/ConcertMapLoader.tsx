"use client";

import dynamic from "next/dynamic";
import { Loader2 } from "lucide-react";

const ConcertMapView = dynamic(
  () => import("./ConcertMapView").then((m) => m.ConcertMapView),
  {
    ssr: false,
    loading: () => (
      <div className="card-elevated flex flex-col items-center justify-center gap-3 min-h-[420px]">
        <Loader2 className="h-10 w-10 text-primary animate-spin" />
        <p className="text-body-muted">Loading map…</p>
      </div>
    ),
  }
);

export function ConcertMapLoader() {
  return <ConcertMapView />;
}
