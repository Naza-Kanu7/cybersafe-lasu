import type { Metadata } from "next";
import { Container } from "@/components/layout/container";
import { Breadcrumb } from "@/components/learning/breadcrumb";
import { ResourcesHome } from "@/components/resources/resources-home";
import { resourcesContent } from "@/data/resources";

export const metadata: Metadata = {
  title: resourcesContent.title,
  description: resourcesContent.description,
};

export default function ResourcesPage() {
  return (
    <main className="py-8 sm:py-12">
      <Container className="flex max-w-3xl flex-col gap-6">
        <Breadcrumb items={[{ label: resourcesContent.title }]} />
        <ResourcesHome />
      </Container>
    </main>
  );
}
