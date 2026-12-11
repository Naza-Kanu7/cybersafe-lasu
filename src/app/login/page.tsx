import type { Metadata } from "next";
import { LoginForm } from "@/components/auth/login-form";
import { RedirectIfAuthenticated } from "@/components/auth/redirect-if-authenticated";
import { Container } from "@/components/layout/container";
import { Breadcrumb } from "@/components/learning/breadcrumb";
import { authCopy } from "@/data/auth";

export const metadata: Metadata = {
  title: "Login",
  description: authCopy.loginIntro,
};

export default function LoginPage() {
  return (
    <main className="py-8 sm:py-12">
      <Container className="flex max-w-xl flex-col gap-6">
        <Breadcrumb items={[{ label: authCopy.loginTitle }]} />
        <header className="max-w-xl">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{authCopy.loginTitle}</h1>
          <p className="mt-3 text-base leading-7 text-muted-foreground">{authCopy.loginIntro}</p>
        </header>
        <RedirectIfAuthenticated>
          <LoginForm />
        </RedirectIfAuthenticated>
      </Container>
    </main>
  );
}
