import { forwardRef } from "react";
import type { ButtonHTMLAttributes } from "react";
import { cn } from "@/lib/utils/cn";

type ButtonVariant = "primary" | "secondary" | "outline" | "ghost" | "danger";
type ButtonSize = "sm" | "md" | "lg";

export type ButtonProps = ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
};

const variantClasses: Record<ButtonVariant, string> = {
  primary:
    "bg-[var(--store-primary)] text-[var(--store-primary-foreground)] hover:opacity-90 focus-visible:ring-[var(--store-primary)]",
  secondary:
    "bg-[var(--store-secondary)] text-[var(--store-secondary-foreground)] hover:opacity-90 focus-visible:ring-[var(--store-secondary)]",
  outline:
    "border border-[var(--sand-line)] text-[var(--ink)] hover:bg-[var(--sand)] focus-visible:ring-[var(--muted)]",
  ghost: "text-[var(--ink-soft)] hover:bg-[var(--sand)] focus-visible:ring-[var(--muted)]",
  danger: "bg-red-600 text-white hover:bg-red-700 focus-visible:ring-red-500",
};

const sizeClasses: Record<ButtonSize, string> = {
  sm: "text-sm px-3.5 py-1.5 rounded-full gap-1.5",
  md: "text-sm px-4.5 py-2.5 rounded-full gap-2",
  lg: "text-base px-6 py-3 rounded-full gap-2",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center font-medium transition-colors disabled:opacity-50 disabled:pointer-events-none focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2",
          variantClasses[variant],
          sizeClasses[size],
          className
        )}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
