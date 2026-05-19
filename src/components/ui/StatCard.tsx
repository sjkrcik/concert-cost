type Props = {
  title: string;
  value: string;
  sub?: string;
  variant?: "hero" | "default";
  className?: string;
};

export function StatCard({
  title,
  value,
  sub,
  variant = "default",
  className = "",
}: Props) {
  if (variant === "hero") {
    return (
      <div
        className={`stat-card-enter card-elevated p-4 sm:p-5 bg-gradient-to-br from-primary/10 to-base-100 border-primary/20 ${className}`}
      >
        <p className="text-micro uppercase tracking-wide">{title}</p>
        <p className="text-2xl sm:text-3xl font-bold text-primary truncate mt-1">
          {value}
        </p>
        {sub && <p className="text-sm text-base-content/70 mt-1">{sub}</p>}
      </div>
    );
  }

  return (
    <div
      className={`stat-card-enter stat bg-base-100 border border-base-300 rounded-2xl shadow-sm ${className}`}
    >
      <div className="stat-title text-xs">{title}</div>
      <div className="stat-value text-lg sm:text-xl truncate">{value}</div>
      {sub && <div className="stat-desc text-xs">{sub}</div>}
    </div>
  );
}
