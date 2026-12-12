import type { Metadata } from "next";
import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";
import { RedirectIfAuthenticated } from "@/components/auth/redirect-if-authenticated";
import { authCopy } from "@/data/auth";

export const metadata: Metadata = {
  title: "Forgot password",
  description: authCopy.forgotIntro,
};

export default function ForgotPasswordPage() {
  return (
    <RedirectIfAuthenticated>
      <ForgotPasswordForm />
    </RedirectIfAuthenticated>
  );
}
