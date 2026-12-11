import { Hero } from "@/components/landing/hero";
import { HowItWorks } from "@/components/landing/how-it-works";
import { ModuleGrid } from "@/components/landing/module-grid";

export default function Home() {
  return (
    <main>
      <Hero />
      <ModuleGrid />
      <HowItWorks />
    </main>
  );
}
