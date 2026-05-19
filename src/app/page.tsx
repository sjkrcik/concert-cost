import { Music } from "lucide-react";
import { LoginForm } from "@/components/LoginForm";
import { ThemeSelector } from "@/components/ThemeSelector";

export default function LoginPage() {
  return (
    <div className="min-h-screen relative overflow-hidden">
      <div
        className="absolute inset-0 bg-gradient-to-br from-primary/20 via-base-200 to-secondary/20"
        aria-hidden
      />
      <div
        className="absolute -top-24 -right-24 h-48 sm:h-72 w-48 sm:w-72 rounded-full bg-primary/30 blur-3xl animate-float-blob"
        aria-hidden
      />
      <div
        className="absolute -bottom-32 -left-24 h-64 sm:h-96 w-64 sm:w-96 rounded-full bg-secondary/25 blur-3xl animate-float-blob"
        style={{ animationDelay: "1.5s" }}
        aria-hidden
      />

      <div className="relative z-10 page-container py-8 min-h-screen flex flex-col">
        <header className="flex flex-wrap items-center justify-between gap-4 mb-8 page-enter">
          <div className="flex items-center gap-3">
            <div className="rounded-2xl bg-primary text-primary-content p-3 shadow-lg">
              <Music className="h-8 w-8" />
            </div>
            <div>
              <h1 className="text-page-title font-[family-name:var(--font-jakarta)]">
                Concert Cost Tracker
              </h1>
              <p className="text-sm text-base-content/70 max-w-md hidden sm:block">
                See what concerts really cost — and which ones were worth it.
              </p>
            </div>
          </div>
          <div className="hidden sm:block">
            <ThemeSelector />
          </div>
        </header>

        <main className="flex-1 flex flex-col lg:flex-row items-center justify-center gap-10 lg:gap-16 pb-12">
          <section className="text-center lg:text-left max-w-lg page-enter">
            <p className="badge badge-primary badge-outline mb-4">
              Your concert diary
            </p>
            <h2 className="text-3xl sm:text-4xl font-extrabold leading-tight mb-4 font-[family-name:var(--font-jakarta)]">
              Log every show.
              <br />
              <span className="text-primary">Know your spend.</span>
            </h2>
            <p className="text-body-muted text-lg">
              Add tickets, travel, food, and merch. Rate the fun. Get charts
              that show your best (and priciest) nights out.
            </p>
          </section>
          <div className="w-full max-w-md space-y-4">
            <LoginForm />
            <div className="sm:hidden flex justify-center">
              <ThemeSelector />
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
