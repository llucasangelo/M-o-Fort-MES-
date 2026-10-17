import { Suspense } from "react";
import { LoginPage } from "@/ui/features/auth/login-page";

export default function Page() {
  return (
    <Suspense fallback={null}>
      <LoginPage />
    </Suspense>
  );
}
