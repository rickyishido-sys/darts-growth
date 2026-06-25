"use client";

import { motion, type HTMLMotionProps } from "framer-motion";
import { cn } from "@/lib/utils";

type GlassCardProps = HTMLMotionProps<"div"> & {
  strong?: boolean;
  interactive?: boolean;
};

export function GlassCard({
  className,
  strong,
  interactive,
  children,
  ...props
}: GlassCardProps) {
  return (
    <motion.div
      className={cn(
        strong ? "glass-strong" : "glass",
        "rounded-3xl",
        interactive && "transition-transform active:scale-[0.98]",
        className,
      )}
      {...props}
    >
      {children}
    </motion.div>
  );
}
