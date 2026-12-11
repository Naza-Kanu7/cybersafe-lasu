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
        <Container className="flex flex-col gap-8">
          <Breadcrumb items={[{ label: "Dashboard", href: "/dashboard" }, { label: authCopy.profileTitle }]} />
          <header className="max-w-2xl">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{authCopy.profileTitle}</h1>
            <p className="mt-3 text-base leading-7 text-muted-foreground">{authCopy.profileIntro}</p>
          </header>
          <ProfileHome modules={modules} />
        </Container>
      </main>
    </RequireAccount>
  );
}
