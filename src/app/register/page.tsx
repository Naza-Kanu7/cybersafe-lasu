import type { Metadata } from "next";
import { RedirectIfAuthenticated } from "@/components/auth/redirect-if-authenticated";
import { RegisterForm } from "@/components/auth/register-form";
import { Container } from "@/components/layout/container";
import { Breadcrumb } from "@/components/learning/breadcrumb";
import { authCopy } from "@/data/auth";

export const metadata: Metadata = {
  title: "Register",
  description: authCopy.registerIntro,
};

export default function RegisterPage() {
  return (
    <main className="py-8 sm:py-12">
      <Container className="flex max-w-xl flex-col gap-6">
        <Breadcrumb items={[{ label: authCopy.registerTitle }]} />
        <header className="max-w-xl">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{authCopy.registerTitle}</h1>
          <p className="mt-3 text-base leading-7 text-muted-foreground">{authCopy.registerIntro}</p>
        </header>
        <RedirectIfAuthenticated>
          <RegisterForm />
        </RedirectIfAuthenticated>
      </Container>
    </main>
  );
}
