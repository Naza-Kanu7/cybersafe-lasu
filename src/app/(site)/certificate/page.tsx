import type { Metadata } from "next";
import { RequireLearner } from "@/components/auth/require-learner";
import { CertificateHome } from "@/components/certificate/certificate-home";
import { Container } from "@/components/layout/container";
import { Breadcrumb } from "@/components/learning/breadcrumb";
import { certificateCopy } from "@/data/certificate";
import { getCourseModules } from "@/lib/course-content";

export const metadata: Metadata = {
  title: certificateCopy.title,
  description: certificateCopy.description,
};

export default async function CertificatePage() {
  const modules = (await getCourseModules())
    .map(({ id, title, order }) => ({ id, title, order }))
    .sort((left, right) => left.order - right.order);

  return (
    <RequireLearner>
      <main className="py-8 sm:py-12 print:bg-card print:py-0">
        <Container className="flex flex-col gap-8 print:max-w-none print:px-0">
          <div className="print:hidden">
            <Breadcrumb
              items={[{ label: "Dashboard", href: "/dashboard" }, { label: certificateCopy.title }]}
            />
          </div>
          <CertificateHome modules={modules} />
        </Container>
      </main>
    </RequireLearner>
  );
}
