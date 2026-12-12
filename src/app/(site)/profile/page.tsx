import type { Metadata } from "next";
import { RequireAccount } from "@/components/auth/require-account";
import { Container } from "@/components/layout/container";
import { ProfileHome } from "@/components/profile/profile-home";
import { Breadcrumb } from "@/components/learning/breadcrumb";
import { authCopy } from "@/data/auth";
import { getCourseModules } from "@/lib/course-content";

export const metadata: Metadata = {
  title: "Profile",
  description: authCopy.profileIntro,
};

export default async function ProfilePage() {
  const modules = (await getCourseModules())
    .map(({ id, title, order }) => ({ id, title, order }))
    .sort((left, right) => left.order - right.order);

  return (
    <RequireAccount>
      <main className="py-8 sm:py-12">
        <Container className="flex flex-col gap-6">
          <Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: authCopy.profileTitle }]} />
          <ProfileHome modules={modules} />
        </Container>
      </main>
    </RequireAccount>
  );
}
