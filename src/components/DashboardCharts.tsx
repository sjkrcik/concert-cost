"use client";

import { useEffect, useState } from "react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { ConcertRow } from "@/lib/types";
import {
  categoryTotals,
  formatCurrency,
  formatNumber,
  funPointsPer100,
  totalCost,
} from "@/lib/calculations";

const CHART_COLORS = [
  "oklch(var(--p))",
  "oklch(var(--s))",
  "oklch(var(--a))",
  "oklch(var(--in))",
  "oklch(var(--su))",
  "oklch(var(--wa))",
  "oklch(var(--er))",
  "oklch(var(--n))",
];

function truncate(name: string, max = 14) {
  return name.length > max ? `${name.slice(0, max)}…` : name;
}

export function DashboardCharts({ concerts }: { concerts: ConcertRow[] }) {
  const [animateCharts, setAnimateCharts] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    setAnimateCharts(!mq.matches);
    const handler = () => setAnimateCharts(!mq.matches);
    mq.addEventListener("change", handler);
    return () => mq.removeEventListener("change", handler);
  }, []);

  if (concerts.length === 0) return null;

  const categoryData = categoryTotals(concerts);
  const byConcert = concerts.map((c) => ({
    name: truncate(c.concert_name),
    fullName: c.concert_name,
    totalCost: totalCost(c),
    funRating: c.fun_rating,
    funPer100: funPointsPer100(c) ?? 0,
  }));

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 mt-8 page-enter">
      <ChartCard title="Spending by cost category">
        <ResponsiveContainer width="100%" height={280}>
          <PieChart>
            <Pie
              data={categoryData}
              dataKey="value"
              nameKey="name"
              cx="50%"
              cy="50%"
              outerRadius={90}
              isAnimationActive={animateCharts}
              animationDuration={800}
              label={({ name, percent }) =>
                `${name} ${(percent * 100).toFixed(0)}%`
              }
            >
              {categoryData.map((_, i) => (
                <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
              ))}
            </Pie>
            <Tooltip formatter={(v: number) => formatCurrency(v)} />
            <Legend />
          </PieChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Total cost by concert">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={byConcert} margin={{ bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis
              dataKey="name"
              angle={-35}
              textAnchor="end"
              interval={0}
              height={70}
              tick={{ fontSize: 11 }}
            />
            <YAxis tickFormatter={(v) => `$${v}`} />
            <Tooltip
              formatter={(v: number) => formatCurrency(v)}
              labelFormatter={(_, payload) =>
                payload?.[0]?.payload?.fullName ?? ""
              }
            />
            <Bar dataKey="totalCost" name="Total cost" fill="oklch(var(--p))" radius={[4, 4, 0, 0]} isAnimationActive={animateCharts} animationDuration={800} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Fun rating by concert">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={byConcert} margin={{ bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis
              dataKey="name"
              angle={-35}
              textAnchor="end"
              interval={0}
              height={70}
              tick={{ fontSize: 11 }}
            />
            <YAxis domain={[0, 10]} />
            <Tooltip
              labelFormatter={(_, payload) =>
                payload?.[0]?.payload?.fullName ?? ""
              }
            />
            <Bar dataKey="funRating" name="Fun rating" fill="oklch(var(--s))" radius={[4, 4, 0, 0]} isAnimationActive={animateCharts} animationDuration={800} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>

      <ChartCard title="Fun Points per $100 by concert">
        <ResponsiveContainer width="100%" height={280}>
          <BarChart data={byConcert} margin={{ bottom: 60 }}>
            <CartesianGrid strokeDasharray="3 3" opacity={0.3} />
            <XAxis
              dataKey="name"
              angle={-35}
              textAnchor="end"
              interval={0}
              height={70}
              tick={{ fontSize: 11 }}
            />
            <YAxis />
            <Tooltip
              formatter={(v: number) => formatNumber(v, 2)}
              labelFormatter={(_, payload) =>
                payload?.[0]?.payload?.fullName ?? ""
              }
            />
            <Bar dataKey="funPer100" name="Fun Pts / $100" fill="oklch(var(--a))" radius={[4, 4, 0, 0]} isAnimationActive={animateCharts} animationDuration={800} />
          </BarChart>
        </ResponsiveContainer>
      </ChartCard>
    </div>
  );
}

function ChartCard({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="card-elevated overflow-hidden">
      <div className="card-body">
        <h3 className="text-section-title">{title}</h3>
        <div className="overflow-x-auto -mx-2 px-2 min-h-[280px]">{children}</div>
      </div>
    </div>
  );
}
