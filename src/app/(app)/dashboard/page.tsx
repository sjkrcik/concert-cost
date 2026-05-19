import Link from "next/link";
import { getConcerts } from "@/lib/concerts";
import { DashboardStats } from "@/components/DashboardStats";
import { DashboardCharts } from "@/components/DashboardCharts";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { DashboardErrorBanner } from "@/components/DashboardErrorBanner";

export default async function DashboardPage() {
  const { concerts, error } = await getConcerts();

  return (
    <div className="page-section">
      <PageHeader
        title="Dashboard"
        subtitle="Your concert spending and fun at a glance."
        action={
          concerts.length > 0 ? (
            <Link href="/add" className="btn btn-primary btn-sm">
              Add concert
            </Link>
          ) : undefined
        }
      />

      {error && <DashboardErrorBanner message={error} />}

      {concerts.length === 0 && !error ? (
        <EmptyState />
      ) : (
        concerts.length > 0 && (
          <>
            <DashboardStats concerts={concerts} />
            <DashboardCharts concerts={concerts} />
          </>
        )
      )}
    </div>
  );
}
