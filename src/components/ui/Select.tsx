import { forwardRef, type SelectHTMLAttributes } from "react";
import { cn } from "@/lib/cn";

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(
  function Select({ className, children, ...rest }, ref) {
    return (
      <select
        ref={ref}
        className={cn(
          "h-10 rounded-md border border-slate-300 bg-white px-3 text-sm shadow-sm focus-ring",
          className
        )}
        {...rest}
      >
        {children}
      </select>
    );
  }
);
