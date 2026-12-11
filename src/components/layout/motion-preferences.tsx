"use client";

import type { ReactNode } from "react";
import { MotionConfig } from "framer-motion";

type MotionPreferencesProps = {
  children: ReactNode;
};

/** Follows the operating system setting for reduced motion. */
export function MotionPreferences({ children }: MotionPreferencesProps) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
