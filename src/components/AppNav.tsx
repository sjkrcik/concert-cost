"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { BarChart3, ListMusic, MapPin, PlusCircle, User } from "lucide-react";

const links = [
  { href: "/dashboard", label: "Dashboard", short: "Home", icon: BarChart3 },
  { href: "/map", label: "Map", short: "Map", icon: MapPin },
  { href: "/add", label: "Add Concert", short: "Add", icon: PlusCircle },
  { href: "/concerts", label: "My Concerts", short: "Shows", icon: ListMusic },
  { href: "/profile", label: "Profile", short: "You", icon: User },
];

export function AppNav() {
  const pathname = usePathname();

  return (
    <>
      <nav className="hidden md:block border-b border-base-300 bg-base-100">
        <div className="page-container">
          <div role="tablist" className="tabs tabs-lg">
            {links.map(({ href, label, icon: Icon }) => {
              const active = pathname === href;
              return (
                <Link
                  key={href}
                  href={href}
                  role="tab"
                  className={`tab gap-2 border-b-2 rounded-none ${
                    active
                      ? "tab-active border-primary font-semibold text-primary"
                      : "border-transparent"
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  {label}
                </Link>
              );
            })}
          </div>
        </div>
      </nav>

      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 bg-base-100/95 backdrop-blur border-t border-base-300 safe-area-pb"
        aria-label="Main navigation"
      >
        <div className="flex justify-between px-1 py-2 max-w-lg mx-auto">
          {links.map(({ href, label, short, icon: Icon }) => {
            const active = pathname === href;
            return (
              <Link
                key={href}
                href={href}
                aria-label={label}
                className={`flex flex-col items-center gap-0.5 px-1 py-1 min-w-0 flex-1 text-[10px] sm:text-xs rounded-xl transition-colors ${
                  active
                    ? "text-primary font-semibold bg-primary/10"
                    : "text-base-content/60"
                }`}
              >
                <Icon className="h-4 w-4 sm:h-5 sm:w-5 shrink-0" />
                <span className="truncate w-full text-center">{short}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
