import { CallToAction } from "@/components/landing/call-to-action";
import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { ModuleGrid } from "@/components/landing/module-grid";
import { TrustStrip } from "@/components/landing/trust-strip";

export default function Home() {
  return (
    <main>
      <Hero />
      <TrustStrip />
      <ModuleGrid />
      <HowItWorks />
      <CallToAction />
    </main>
  );
}
