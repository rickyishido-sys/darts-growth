"use client";

import { forwardRef } from "react";
import { cn } from "@/lib/utils";

type Variant = "primary" | "ghost" | "outline" | "danger" | "gold";
type Size = "sm" | "md" | "lg";

interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
}

const variants: Record<Variant, string> = {
  primary:
    "bg-gradient-to-br from-cyan-400 to-sky-500 text-black font-semibold shadow-[0_8px_30px_-8px_rgba(34,211,238,0.6)] hover:brightness-110",
  gold: "bg-gradient-to-br from-amber-300 to-amber-500 text-black font-semibold shadow-[0_8px_30px_-8px_rgba(245,196,81,0.6)] hover:brightness-110",
  ghost: "bg-white/5 text-foreground hover:bg-white/10 border border-white/10",
  outline:
    "bg-transparent text-foreground border border-white/15 hover:bg-white/5",
  danger:
    "bg-gradient-to-br from-rose-500 to-red-600 text-white font-semibold hover:brightness-110",
};

const sizes: Record<Size, string> = {
  sm: "h-9 px-4 text-sm rounded-xl",
  md: "h-11 px-5 text-sm rounded-2xl",
  lg: "h-14 px-6 text-base rounded-2xl",
};

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "primary", size = "md", ...props }, ref) => {
    return (
      <button
        ref={ref}
        className={cn(
          "inline-flex items-center justify-center gap-2 transition-all duration-200 active:scale-[0.97] disabled:opacity-40 disabled:pointer-events-none select-none",
          variants[variant],
          sizes[size],
          className,
        )}
        {...props}
      />
    );
  },
);
Button.displayName = "Button";
