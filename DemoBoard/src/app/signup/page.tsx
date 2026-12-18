import { Suspense } from "react";
import { PageLoading } from "@/components/page-loading";
import { redirect } from "next/navigation";
import { AuthForm } from "@/components/auth-form";
import { getCurrentUser } from "@/lib/auth";

async function SignupPageContent() {
  if (await getCurrentUser()) redirect("/");

  return (
    <div className="flex justify-center pt-10">
      <AuthForm mode="signup" />
    </div>
  );
}

export default function SignupPage() {
  return (
    <Suspense fallback={<PageLoading />}>
      <SignupPageContent />
    </Suspense>
  );
}
