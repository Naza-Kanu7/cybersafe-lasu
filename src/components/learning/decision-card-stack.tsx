"use client";

import { useId, type ReactNode, type RefObject } from "react";
import { motion, useMotionValue, useReducedMotion, useTransform, type PanInfo } from "framer-motion";
import { ShieldCheck, ShieldX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type DecisionSide<T extends string> = {
  value: T;
  label: string;
};

type DecisionCardStackProps<T extends string> = {
  eyebrow: string;
  headingId: string;
  headingRef: RefObject<HTMLHeadingElement | null>;
  title: string;
  index: number;
  total: number;
  legend: string;
  choice: T | null;
  left: DecisionSide<T>;
  right: DecisionSide<T>;
  onChoose: (choice: T) => void;
  children: ReactNode;
};

const swipeDistance = 96;

const focusableHeading =
  "scroll-mt-20 outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

export function DecisionCardStack<T extends string>({
  eyebrow,
  headingId,
  headingRef,
  title,
  index,
  total,
  legend,
  choice,
  left,
  right,
  onChoose,
  children,
}: DecisionCardStackProps<T>) {
  const reduce = useReducedMotion() === true;
  const hintId = useId();
  const dragX = useMotionValue(0);
  const leftOpacity = useTransform(dragX, [-140, -48, 0], [1, 0, 0]);
  const rightOpacity = useTransform(dragX, [0, 48, 140], [0, 0, 1]);
  const behind = total - index - 1;
  const chosen = choice === null ? null : choice === left.value ? left : right;
  const canSwipe = choice === null && !reduce;

  function handleDragEnd(_event: MouseEvent | TouchEvent | PointerEvent, info: PanInfo) {
    if (choice) {
      return;
    }

    if (info.offset.x >= swipeDistance) {
      onChoose(right.value);
      return;
    }

    if (info.offset.x <= -swipeDistance) {
      onChoose(left.value);
      return;
    }

    dragX.set(0);
  }

  return (
    <div className="flex flex-col gap-4 overflow-x-clip">
      <div className={cn("relative", behind > 0 && "pt-3")}>
        {behind > 1 ? (
          <div
            aria-hidden="true"
            className="absolute inset-x-8 top-0 h-4 rounded-t-2xl border border-border bg-neutral-200 shadow-sm"
          />
        ) : null}
        {behind > 0 ? (
          <div
            aria-hidden="true"
            className="absolute inset-x-4 top-1.5 h-4 rounded-t-2xl border border-border bg-neutral-100 shadow-sm"
          />
        ) : null}

        <motion.article
          aria-labelledby={headingId}
          aria-describedby={canSwipe ? hintId : undefined}
          drag={canSwipe ? "x" : false}
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.78}
          dragMomentum={false}
          dragSnapToOrigin
          dragDirectionLock
          onDrag={(_event, info) => {
            dragX.set(info.offset.x);
          }}
          onDragEnd={handleDragEnd}
          animate={
            choice === null
              ? undefined
              : {
                  x: reduce ? 0 : choice === right.value ? 16 : -16,
                  rotate: reduce ? 0 : choice === right.value ? 2.5 : -2.5,
                }
          }
          transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 380, damping: 28 }}
          className={cn(
            "relative z-10 overflow-hidden rounded-2xl border border-border bg-card shadow-lg",
            canSwipe && "cursor-grab active:cursor-grabbing",
          )}
        >
          <div className="flex items-start justify-between gap-3 border-b border-border px-4 py-4 sm:px-5">
            <div className="min-w-0">
              <p className="flex items-center gap-2 text-xs font-semibold tracking-wide text-primary uppercase">
                <span aria-hidden="true" className="h-4 w-1 rounded-full bg-lasu-gold" />
                {eyebrow}
              </p>
              <h2
                id={headingId}
                ref={headingRef}
                tabIndex={-1}
                className={cn("mt-2 text-xl font-semibold tracking-tight text-balance", focusableHeading)}
              >
                {title}
              </h2>
            </div>
            {chosen ? (
              <motion.span
                initial={reduce ? false : { opacity: 0, scale: 0.8, rotate: chosen === left ? -8 : 8 }}
                animate={{ opacity: 1, scale: 1, rotate: chosen === left ? -6 : 6 }}
                transition={reduce ? { duration: 0 } : { type: "spring", stiffness: 420, damping: 16 }}
                className={cn(
                  "shrink-0 rounded-lg border-[3px] bg-card px-2.5 py-1 font-heading text-sm font-semibold tracking-wide uppercase shadow-sm",
                  chosen === left ? "border-danger text-danger" : "border-primary text-primary",
                )}
              >
                {chosen.label}
              </motion.span>
            ) : null}
          </div>

          <div className="px-4 py-4 sm:px-5">{children}</div>

          <div aria-hidden="true" className="pointer-events-none absolute inset-0">
            <motion.span
              style={{ opacity: choice ? 0 : leftOpacity }}
              className="absolute top-16 left-4 -rotate-12 rounded-lg border-[3px] border-danger bg-card/95 px-3 py-1 font-heading text-2xl font-semibold tracking-wide text-danger uppercase shadow-md"
            >
              {left.label}
            </motion.span>
            <motion.span
              style={{ opacity: choice ? 0 : rightOpacity }}
              className="absolute top-16 right-4 rotate-12 rounded-lg border-[3px] border-primary bg-card/95 px-3 py-1 font-heading text-2xl font-semibold tracking-wide text-primary uppercase shadow-md"
            >
              {right.label}
            </motion.span>
          </div>
        </motion.article>
      </div>

      {choice ? null : (
        <fieldset className="m-0 min-w-0 border-0 p-0">
          <legend className="text-base font-semibold">{legend}</legend>
          {canSwipe ? (
            <p id={hintId} className="mt-1 text-sm leading-6 text-muted-foreground">
              Swipe the card right for {right.label}, or left for {left.label}.
            </p>
          ) : null}
          <div className="mt-3 grid grid-cols-2 gap-3">
            <Button
              type="button"
              variant="destructive"
              className="min-h-12 px-3 text-base"
              onClick={() => {
                onChoose(left.value);
              }}
            >
              <ShieldX aria-hidden="true" />
              {left.label}
            </Button>
            <Button
              type="button"
              className="min-h-12 px-3 text-base"
              onClick={() => {
                onChoose(right.value);
              }}
            >
              <ShieldCheck aria-hidden="true" />
              {right.label}
            </Button>
          </div>
        </fieldset>
      )}
    </div>
  );
}
