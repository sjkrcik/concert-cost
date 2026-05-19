import Image from "next/image";
import type { ConcertRow } from "@/lib/types";
import {
  costPerHour,
  formatCurrency,
  formatDate,
  formatNumber,
  funPointsPer100,
  funRatingLabel,
  topCostCategories,
  totalCost,
} from "@/lib/calculations";
import { Clock, DollarSign, Sparkles } from "lucide-react";

function funBadgeClass(rating: number) {
  if (rating <= 4) return "badge-error badge-outline";
  if (rating <= 7) return "badge-ghost";
  return "badge-success badge-outline";
}

export function ConcertCard({ concert }: { concert: ConcertRow }) {
  const total = totalCost(concert);
  const cph = costPerHour(concert);
  const fpp100 = funPointsPer100(concert);
  const categories = topCostCategories(concert);

  return (
    <article className="card-elevated border-l-4 border-l-primary hover:-translate-y-0.5 hover:shadow-lg transition-all duration-200 h-full flex flex-col overflow-hidden">
      {concert.artist_image_url && (
        <div className="relative h-36 w-full bg-base-300">
          <Image
            src={concert.artist_image_url}
            alt={concert.artist}
            fill
            className="object-cover object-top"
            sizes="(max-width: 768px) 100vw, 50vw"
            unoptimized
          />
          <div className="absolute inset-0 bg-gradient-to-t from-base-100/90 to-transparent" />
        </div>
      )}
      <div className="card-body gap-3 flex-1">
        <div className="flex justify-between gap-2 items-start">
          <div>
            <h2 className="card-title text-lg leading-tight">
              {concert.concert_name}
            </h2>
            <p className="text-primary font-medium">{concert.artist}</p>
            <p className="text-sm text-base-content/70">
              {concert.venue} · {concert.city}, {concert.state}
            </p>
          </div>
          <span className="badge badge-outline shrink-0">
            {formatDate(concert.concert_date)}
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Metric
            icon={DollarSign}
            label="Total cost"
            value={formatCurrency(total)}
          />
          <Metric
            icon={Sparkles}
            label="Fun rating"
            value={`${concert.fun_rating}/10`}
            sub={funRatingLabel(concert.fun_rating)}
            badgeClass={funBadgeClass(concert.fun_rating)}
          />
          <Metric
            icon={Clock}
            label="Cost / hour"
            value={cph !== null ? formatCurrency(cph) : "—"}
          />
          <Metric
            icon={Sparkles}
            label="Fun Pts / $100"
            value={fpp100 !== null ? formatNumber(fpp100, 2) : "—"}
            highlight
          />
        </div>
        {categories.length > 0 && (
          <div className="flex flex-wrap gap-1.5">
            {categories.map((c) => (
              <span key={c.label} className="badge badge-outline badge-sm">
                {c.label}: {formatCurrency(c.amount)}
              </span>
            ))}
          </div>
        )}
        {concert.notes && (
          <p className="text-sm text-base-content/75 border-t border-base-300 pt-2 mt-auto">
            {concert.notes}
          </p>
        )}
      </div>
    </article>
  );
}

function Metric({
  icon: Icon,
  label,
  value,
  sub,
  highlight,
  badgeClass,
}: {
  icon: typeof DollarSign;
  label: string;
  value: string;
  sub?: string;
  highlight?: boolean;
  badgeClass?: string;
}) {
  return (
    <div className="rounded-xl bg-base-200/60 p-2.5">
      <div className="flex items-center gap-1 text-micro mb-0.5">
        <Icon className="h-3.5 w-3.5" />
        {label}
      </div>
      <p
        className={`font-semibold text-sm ${highlight ? "text-secondary" : ""}`}
      >
        {value}
      </p>
      {sub && (
        <span className={`badge badge-xs mt-1 ${badgeClass ?? ""}`}>{sub}</span>
      )}
    </div>
  );
}
