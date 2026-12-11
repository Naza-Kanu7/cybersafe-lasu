import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { RedirectIfAuthenticated } from "@/components/auth/redirect-if-authenticated";
import { Container } from "@/components/layout/container";
import { Breadcrumb } from "@/components/learning/breadcrumb";
import { authCopy } from "@/data/auth";

export const metadata: Metadata = {
  title: "Forgot password",
  description: authCopy.forgotIntro,
};

export default function ForgotPasswordPage() {
  return (
    <main className="py-8 sm:py-12">
      <Container className="flex max-w-xl flex-col gap-6">
        <Breadcrumb
          items={[
            { label: authCopy.loginTitle, href: "/login" },
            { label: authCopy.forgotTitle },
          ]}
        />
        <header className="max-w-xl">
          <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">{authCopy.forgotTitle}</h1>
          <p className="mt-3 text-base leading-7 text-muted-foreground">{authCopy.forgotIntro}</p>
        </header>
        <RedirectIfAuthenticated>
          <ForgotPasswordForm />
        </RedirectIfAuthenticated>
      </Container>
    </main>
  );
}
