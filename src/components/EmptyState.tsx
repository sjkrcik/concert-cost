import Link from "next/link";
import { Music2 } from "lucide-react";

export function EmptyState({
  title = "No concerts yet",
  message = "No concerts logged yet. Add your first concert to start seeing your dashboard.",
  hint = "Example: log your first arena show or local gig.",
  showAddLink = true,
}: {
  title?: string;
  message?: string;
  hint?: string;
  showAddLink?: boolean;
}) {
  return (
    <div className="card-elevated page-enter">
      <div className="card-body items-center text-center py-14 px-6">
        <div className="rounded-full bg-primary/10 p-6 mb-4 empty-icon-pulse">
          <Music2 className="h-12 w-12 text-primary" />
        </div>
        <h3 className="text-section-title mb-2">{title}</h3>
        <p className="text-base-content/80 max-w-md">{message}</p>
        {hint && (
          <p className="text-micro mt-2 max-w-sm">{hint}</p>
        )}
        {showAddLink && (
          <Link href="/add" className="btn btn-primary btn-sm mt-6">
            Add your first concert
          </Link>
        )}
      </div>
    </div>
  );
}
