import { type ReactNode } from "react";

type Props = {
  label: string;
  htmlFor: string;
  children: ReactNode;
  hint?: ReactNode;
  required?: boolean;
};

export function AlignedFormField({
  label,
  htmlFor,
  children,
  hint,
  required,
}: Props) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-[9.5rem_1fr] gap-1 sm:gap-3 items-start sm:items-center">
      <label htmlFor={htmlFor} className="label sm:justify-end py-0 sm:py-2">
        <span className="label-text font-medium">
          {label}
          {required && <span className="text-error ml-0.5">*</span>}
        </span>
      </label>
      <div className="min-w-0 w-full relative overflow-visible">
        {children}
        {hint && (
          <p className="text-xs text-base-content/60 mt-1">{hint}</p>
        )}
      </div>
    </div>
  );
}
