import { type ReactNode } from "react";

type Props = {
  title: string;
  subtitle?: string;
  action?: ReactNode;
};

export function PageHeader({ title, subtitle, action }: Props) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4 mb-6 page-enter">
      <div>
        <h2 className="text-page-title">{title}</h2>
        {subtitle && (
          <p className="text-body-muted mt-1">{subtitle}</p>
        )}
      </div>
      {action}
    </div>
  );
}
