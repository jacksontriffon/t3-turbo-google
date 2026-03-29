import { redirect } from "next/navigation";

import { SignInButtons } from "~/app/_components/auth/sign-in-buttons";
import { getSession } from "~/auth/server";

export default async function LoginPage() {
  const session = await getSession();
  if (session) {
    redirect("/dashboard");
  }

  return (
    <main className="container flex min-h-[60vh] flex-col items-center justify-center gap-6 py-16">
      <h1 className="text-2xl font-semibold">Log in</h1>
      <p className="text-muted-foreground max-w-md text-center text-sm">
        Continue with your Google account.
      </p>
      <div className="w-full max-w-sm">
        <SignInButtons redirectUrl="/dashboard" />
      </div>
    </main>
  );
}
