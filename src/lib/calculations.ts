import type { ConcertRow, CostFields } from "./types";
import { COST_CATEGORIES } from "./types";

export function toNumber(value: number | string | null | undefined): number {
  const n = typeof value === "string" ? parseFloat(value) : Number(value ?? 0);
  return Number.isFinite(n) ? n : 0;
}

export function getCostFields(concert: ConcertRow | CostFields): CostFields {
  return {
    ticket_cost: toNumber(concert.ticket_cost),
    ticket_fees: toNumber(concert.ticket_fees),
    parking_cost: toNumber(concert.parking_cost),
    food_drink_cost: toNumber(concert.food_drink_cost),
    merchandise_cost: toNumber(concert.merchandise_cost),
    lodging_cost: toNumber(concert.lodging_cost),
    travel_cost: toNumber(concert.travel_cost),
    other_cost: toNumber(concert.other_cost),
  };
}

export function totalCost(concert: ConcertRow | CostFields): number {
  const costs = getCostFields(concert);
  return Object.values(costs).reduce((sum, v) => sum + v, 0);
}

export function costPerHour(concert: ConcertRow): number | null {
  const hours = toNumber(concert.hours_at_event);
  const total = totalCost(concert);
  if (hours <= 0) return null;
  return total / hours;
}

export function funPointsPer100(concert: ConcertRow): number | null {
  const total = totalCost(concert);
  const fun = toNumber(concert.fun_rating);
  if (total <= 0) return null;
  return (fun / total) * 100;
}

export function formatCurrency(amount: number): string {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);
}

export function formatNumber(amount: number, decimals = 2): string {
  return amount.toFixed(decimals);
}

export function formatDate(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function topCostCategories(
  concert: ConcertRow,
  limit = 3
): { label: string; amount: number }[] {
  const costs = getCostFields(concert);
  return COST_CATEGORIES.map(({ key, label }) => ({
    label,
    amount: costs[key],
  }))
    .filter((c) => c.amount > 0)
    .sort((a, b) => b.amount - a.amount)
    .slice(0, limit);
}

export function categoryTotals(concerts: ConcertRow[]) {
  const totals: Record<string, number> = {};
  for (const { key, label } of COST_CATEGORIES) {
    totals[label] = concerts.reduce(
      (sum, c) => sum + getCostFields(c)[key],
      0
    );
  }
  return Object.entries(totals)
    .filter(([, v]) => v > 0)
    .map(([name, value]) => ({ name, value }));
}

export type DashboardStats = {
  totalConcerts: number;
  totalSpent: number;
  avgCostPerConcert: number;
  avgFunRating: number;
  avgCostPerHour: number | null;
  bestValue: ConcertRow | null;
  mostExpensive: ConcertRow | null;
  highestFun: ConcertRow | null;
};

export function computeDashboardStats(concerts: ConcertRow[]): DashboardStats {
  if (concerts.length === 0) {
    return {
      totalConcerts: 0,
      totalSpent: 0,
      avgCostPerConcert: 0,
      avgFunRating: 0,
      avgCostPerHour: null,
      bestValue: null,
      mostExpensive: null,
      highestFun: null,
    };
  }

  const totals = concerts.map(totalCost);
  const totalSpent = totals.reduce((a, b) => a + b, 0);
  const cphValues = concerts
    .map(costPerHour)
    .filter((v): v is number => v !== null);

  let bestValue: ConcertRow | null = null;
  let bestFpp100 = -1;
  let mostExpensive: ConcertRow | null = null;
  let maxCost = -1;
  let highestFun: ConcertRow | null = null;
  let maxFun = -1;

  for (const c of concerts) {
    const fpp = funPointsPer100(c);
    if (fpp !== null && fpp > bestFpp100) {
      bestFpp100 = fpp;
      bestValue = c;
    }
    const tc = totalCost(c);
    if (tc > maxCost) {
      maxCost = tc;
      mostExpensive = c;
    }
    if (c.fun_rating > maxFun) {
      maxFun = c.fun_rating;
      highestFun = c;
    }
  }

  return {
    totalConcerts: concerts.length,
    totalSpent,
    avgCostPerConcert: totalSpent / concerts.length,
    avgFunRating:
      concerts.reduce((s, c) => s + c.fun_rating, 0) / concerts.length,
    avgCostPerHour:
      cphValues.length > 0
        ? cphValues.reduce((a, b) => a + b, 0) / cphValues.length
        : null,
    bestValue,
    mostExpensive,
    highestFun,
  };
}

export function funRatingLabel(rating: number): string {
  if (rating <= 2) return "Terrible Time";
  if (rating <= 4) return "Not Great";
  if (rating <= 6) return "Okay";
  if (rating <= 8) return "Good Time";
  return "Best Time Ever";
}
