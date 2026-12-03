import { Suspense } from "react";
import type { Metadata } from "next";
import ResetPasswordForm from "@/app/components/auth/ResetPasswordForm";

export const metadata: Metadata = {
  title: "Reset password | SHOP.CO",
};

export default function ResetPasswordPage() {
  return (
    <main className="px-4 py-12 sm:py-20">
      <Suspense fallback={null}>
        <ResetPasswordForm />
      </Suspense>
    </main>
  );
}
