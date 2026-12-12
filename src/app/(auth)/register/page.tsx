import type { Metadata } from "next";
import { RedirectIfAuthenticated } from "@/components/auth/redirect-if-authenticated";
import { RegisterForm } from "@/components/auth/register-form";
import { authCopy } from "@/data/auth";

export const metadata: Metadata = {
  title: "Register",
  description: authCopy.registerIntro,
};

export default function RegisterPage() {
  return (
    <RedirectIfAuthenticated>
      <RegisterForm />
    </RedirectIfAuthenticated>
  );
}
