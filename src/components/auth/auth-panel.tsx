import { AuthBrand } from "@/components/auth/auth-brand";
import { authCopy } from "@/data/auth";

/** Desktop-only brand panel. The form column carries the logo on small screens. */
export function AuthPanel() {
  return (
    <aside className="relative hidden overflow-hidden bg-gradient-to-br from-lasu-blue-700 via-lasu-blue to-lasu-blue-950 text-primary-foreground lg:sticky lg:top-0 lg:flex lg:h-dvh lg:flex-col">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0">
        <div className="absolute inset-x-0 top-0 h-1 bg-lasu-gold" />
        <div className="absolute -top-20 -left-16 size-80 rounded-full bg-lasu-gold/25 blur-3xl" />
        <div className="absolute -right-16 bottom-0 size-96 rounded-full bg-primary-foreground/10 blur-3xl" />
        <div className="absolute top-[16%] right-[14%] size-40 rounded-full border border-primary-foreground/20" />
        <div className="absolute bottom-[18%] left-[12%] size-28 rotate-12 rounded-3xl border border-lasu-gold/60" />
        <div className="absolute top-[46%] left-[30%] size-3 rounded-full bg-lasu-gold" />
        <div className="absolute top-[58%] right-[22%] size-2 rounded-full bg-primary-foreground/70" />
        <div className="absolute inset-0 opacity-30 [background-image:radial-gradient(circle,var(--primary-foreground)_1px,transparent_1px)] [background-size:22px_22px] [mask-image:radial-gradient(ellipse_at_center,black,transparent_72%)]" />
      </div>
      <div className="relative z-10 flex flex-1 flex-col items-center justify-center px-12 text-center">
        <AuthBrand tone="inverse" />
        <p className="mt-8 max-w-xs text-lg leading-8 text-balance text-primary-foreground/90">
          {authCopy.tagline}
        </p>
      </div>
    </aside>
  );
}
