import { AuthBrand } from "@/components/auth/auth-brand";
import { AuthPanel } from "@/components/auth/auth-panel";
import { OfflineBanner } from "@/components/layout/offline-banner";
import { PageTransition } from "@/components/layout/page-transition";

export default function AuthLayout({ children }: LayoutProps<"/">) {
  return (
    <div className="flex min-h-dvh flex-1 flex-col bg-card">
      <OfflineBanner />
      <div className="grid flex-1 lg:grid-cols-2">
        <AuthPanel />
        <div id="main-content" tabIndex={-1} className="flex outline-none">
          <div className="m-auto w-full max-w-md px-5 py-10 sm:px-8">
            <AuthBrand className="mb-8 lg:hidden" />
            <PageTransition>{children}</PageTransition>
          </div>
        </div>
      </div>
    </div>
  );
}
