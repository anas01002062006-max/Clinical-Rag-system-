import * as React from "react";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const badgeVariants = cva(
  "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium",
  {
    variants: {
      variant: {
        default: "bg-clinical-50 text-clinical-700 dark:bg-clinical-900/40 dark:text-clinical-200",
        high: "bg-success-bg text-success dark:bg-success-bgDark dark:text-emerald-300",
        medium: "bg-warn-bg text-warn dark:bg-warn-bgDark dark:text-amber-300",
        low: "bg-[rgb(var(--fg)/0.06)] text-[rgb(var(--fg-muted))]",
        danger: "bg-danger-bg text-danger dark:bg-danger-bgDark dark:text-red-300",
        outline: "border border-[rgb(var(--border))] text-[rgb(var(--fg-muted))]",
      },
    },
    defaultVariants: { variant: "default" },
  }
);

export interface BadgeProps
  extends React.HTMLAttributes<HTMLSpanElement>,
    VariantProps<typeof badgeVariants> {}

export function Badge({ className, variant, ...props }: BadgeProps) {
  return <span className={cn(badgeVariants({ variant }), className)} {...props} />;
}
