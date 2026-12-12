import Image from "next/image";
import Link from "next/link";
import { siteName } from "@/lib/site";
import { cn } from "@/lib/utils";

type AuthBrandProps = {
  tone?: "default" | "inverse";
  className?: string;
};

export function AuthBrand({ tone = "default", className }: AuthBrandProps) {
  const inverse = tone === "inverse";

  return (
    <Link
      href="/"
      className={cn(
        "inline-flex min-h-11 items-center gap-3 rounded-xl outline-none focus-visible:outline-2 focus-visible:outline-offset-4",
        inverse ? "focus-visible:outline-lasu-gold" : "focus-visible:outline-ring",
        className,
      )}
    >
      <Image
        src="/lasu-logo.png"
        alt=""
        width={48}
        height={48}
        priority
        className={cn(
          "size-12 shrink-0 rounded-full",
          inverse && "ring-2 ring-white/80",
        )}
      />
      <span
        className={cn(
          "text-lg font-semibold tracking-tight",
          inverse ? "text-primary-foreground" : "text-foreground",
        )}
      >
        {siteName}
      </span>
    </Link>
  );
}
