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
        "flex min-h-11 items-center gap-2.5 rounded-md outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lasu-gold",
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
      <span className="text-sm font-semibold tracking-tight sm:text-base">
        CyberSafe LASU
      </span>
    </Link>
  );
}
