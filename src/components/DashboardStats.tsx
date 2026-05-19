import type { ConcertRow } from "@/lib/types";
import {
  computeDashboardStats,
  formatCurrency,
  formatNumber,
  funPointsPer100,
  totalCost,
} from "@/lib/calculations";
import { StatCard } from "@/components/ui/StatCard";

export function DashboardStats({ concerts }: { concerts: ConcertRow[] }) {
  const stats = computeDashboardStats(concerts);

  if (concerts.length === 0) {
    return null;
  }

  return (
    <div className="space-y-4 page-enter">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          className="stagger-1"
          variant="hero"
          title="Total concerts"
          value={String(stats.totalConcerts)}
        />
        <StatCard
          className="stagger-2"
          variant="hero"
          title="Total spent"
          value={formatCurrency(stats.totalSpent)}
        />
        <StatCard
          className="stagger-3"
          variant="hero"
          title="Avg fun rating"
          value={formatNumber(stats.avgFunRating, 1)}
        />
        <StatCard
          className="stagger-4"
          variant="hero"
          title="Best value"
          value={stats.bestValue?.concert_name ?? "—"}
          sub={
            stats.bestValue
              ? `${formatNumber(funPointsPer100(stats.bestValue) ?? 0, 2)} Fun Pts / $100`
              : undefined
          }
        />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Avg cost / concert"
          value={formatCurrency(stats.avgCostPerConcert)}
        />
        <StatCard
          title="Avg cost / hour"
          value={
            stats.avgCostPerHour !== null
              ? formatCurrency(stats.avgCostPerHour)
              : "—"
          }
        />
        <StatCard
          title="Most expensive"
          value={stats.mostExpensive?.concert_name ?? "—"}
          sub={
            stats.mostExpensive
              ? formatCurrency(totalCost(stats.mostExpensive))
              : undefined
          }
        />
        <StatCard
          title="Highest fun"
          value={stats.highestFun?.concert_name ?? "—"}
          sub={
            stats.highestFun
              ? `${stats.highestFun.fun_rating}/10`
              : undefined
          }
        />
      </div>
    </div>
  );
}
