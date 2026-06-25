"use client";

import { motion } from "framer-motion";

interface SectionTitleProps {
  title: string;
  action?: React.ReactNode;
  kicker?: string;
}

export function SectionTitle({ title, action, kicker }: SectionTitleProps) {
  return (
    <motion.div
      initial={{ opacity: 0, x: -8 }}
      animate={{ opacity: 1, x: 0 }}
      className="mb-3 flex items-end justify-between"
    >
      <div>
        {kicker && (
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-cyan-300/70">
            {kicker}
          </p>
        )}
        <h2 className="text-lg font-bold text-foreground">{title}</h2>
      </div>
      {action}
    </motion.div>
  );
}
