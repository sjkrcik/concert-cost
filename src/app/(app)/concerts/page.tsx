import { getConcerts } from "@/lib/concerts";
import { ConcertList } from "@/components/ConcertList";
import { EmptyState } from "@/components/EmptyState";
import { PageHeader } from "@/components/ui/PageHeader";
import { DashboardErrorBanner } from "@/components/DashboardErrorBanner";

export default async function MyConcertsPage() {
  const { concerts, error } = await getConcerts();

  return (
    <div className="page-section">
      <PageHeader
        title="My Concerts"
        subtitle="Every show you have logged, with costs and fun scores."
      />

      {error && <DashboardErrorBanner message={error} />}

      {concerts.length === 0 && !error ? (
        <EmptyState />
      ) : (
        concerts.length > 0 && <ConcertList concerts={concerts} />
      )}
    </div>
  );
}
