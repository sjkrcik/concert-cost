import { AddConcertForm } from "@/components/AddConcertForm";
import { PageHeader } from "@/components/ui/PageHeader";

export default function AddConcertPage() {
  return (
    <div className="page-section">
      <PageHeader
        title="Add Concert"
        subtitle="Log a show you attended — costs and fun rating included."
      />
      <AddConcertForm />
    </div>
  );
}
