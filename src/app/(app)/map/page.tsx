import { ConcertMapLoader } from "@/components/ConcertMapLoader";
import { PageHeader } from "@/components/ui/PageHeader";

export default function MapPage() {
  return (
    <div className="page-section">
      <PageHeader
        title="Concert map"
        subtitle="See how far each show was from your home — lines and pins show the distance."
      />
      <ConcertMapLoader />
    </div>
  );
}
