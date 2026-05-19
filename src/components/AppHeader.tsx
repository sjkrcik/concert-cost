"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { LogOut, Music, User } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { ThemeSelector } from "./ThemeSelector";

export function AppHeader({
  email,
  profileImageUrl,
}: {
  email: string;
  profileImageUrl: string | null;
}) {
  const router = useRouter();

  async function handleLogout() {
    const supabase = createClient();
    await supabase.auth.signOut();
    router.push("/");
    router.refresh();
  }

  return (
    <header className="bg-base-100/95 backdrop-blur border-b border-base-300 shadow-sm sticky top-0 z-30">
      <div className="page-container py-4">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-3 min-w-0">
            <div className="rounded-xl bg-primary text-primary-content p-2.5 shrink-0">
              <Music className="h-6 w-6" />
            </div>
            <div className="min-w-0">
              <h1 className="text-xl sm:text-2xl font-bold font-[family-name:var(--font-jakarta)] truncate">
                Concert Cost Tracker
              </h1>
              <p className="text-sm text-base-content/70 hidden sm:block">
                Track spending, rate the fun, and spot your best-value shows.
              </p>
            </div>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <ThemeSelector className="max-w-[10rem]" />
            <Link
              href="/profile"
              className="flex items-center gap-2 rounded-full pr-3 pl-1 py-1 hover:bg-base-200 transition-colors"
              title="My profile"
            >
              <div className="relative h-9 w-9 rounded-full overflow-hidden bg-base-200 ring-2 ring-primary/30 shrink-0">
                {profileImageUrl ? (
                  <Image
                    src={profileImageUrl}
                    alt=""
                    fill
                    className="object-cover"
                    sizes="36px"
                    unoptimized
                  />
                ) : (
                  <div className="flex h-full w-full items-center justify-center text-base-content/50">
                    <User className="h-5 w-5" />
                  </div>
                )}
              </div>
              <span className="text-sm text-base-content/70 truncate max-w-[8rem] sm:max-w-xs hidden sm:inline">
                {email}
              </span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="btn btn-outline btn-sm gap-1"
            >
              <LogOut className="h-4 w-4" />
              Log out
            </button>
          </div>
        </div>
      </div>
    </header>
  );
}
