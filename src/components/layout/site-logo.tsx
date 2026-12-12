import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";

type SiteLogoProps = {
  className?: string;
};

export function SiteLogo({ className }: SiteLogoProps) {
  return (
    <Link
      href="/"
      className={cn(
        "flex min-h-11 min-w-0 items-center gap-2.5 rounded-xl text-foreground outline-none hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring active:bg-neutral-200",
        className,
      )}
    >
      <Image
        src="/lasu-logo.png"
        alt=""
        width={40}
        height={40}
        loading="eager"
        className="size-10 shrink-0 rounded-full"
      />
      <span className="truncate font-heading text-sm font-semibold tracking-tight sm:text-base">
        CyberSafe LASU
      </span>
    </Link>
  );
}
