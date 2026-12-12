"use client";

import { useEffect, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { usePathname } from "next/navigation";

type PageTransitionProps = {
  children: ReactNode;
};

/** Stays false for the first paint, then later route changes can animate. */
let hasShownAPage = false;

/** Fades and lifts each route in. The first paint stays still so the page does not flash. */
export function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname();
  const reduce = useReducedMotion();
  const animate = hasShownAPage && !reduce;

  useEffect(() => {
    hasShownAPage = true;
  }, []);

  return (
    <motion.div
      key={pathname}
      className="flex w-full flex-col"
      initial={animate ? { opacity: 0, y: 8 } : false}
      animate={{ opacity: 1, y: 0 }}
      transition={reduce ? { duration: 0 } : { duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
