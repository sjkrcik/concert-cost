"use client";

import { useRouter } from "next/navigation";
import { AlertBanner } from "./ui/AlertBanner";

export function DashboardErrorBanner({ message }: { message: string }) {
  const router = useRouter();

  return (
    <AlertBanner
      type="error"
      title="Could not load concerts"
      message={message}
      action={
        <button
          type="button"
          className="btn btn-sm btn-outline"
          onClick={() => router.refresh()}
        >
          Try again
        </button>
      }
    />
  );
}
