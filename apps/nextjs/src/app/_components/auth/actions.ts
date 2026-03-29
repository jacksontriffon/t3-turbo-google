"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";

import { auth } from "~/auth/server";

function safeCallbackPath(raw: unknown): string {
  if (typeof raw !== "string" || raw.length === 0) return "/dashboard";
  if (!raw.startsWith("/") || raw.startsWith("//")) return "/dashboard";
  return raw;
}

export async function signInWithGoogleAction(formData: FormData) {
  const callbackURL = safeCallbackPath(formData.get("redirect"));

  const res = await auth.api.signInSocial({
    body: { provider: "google", callbackURL },
    headers: await headers(),
  });

  if (!res.url) {
    throw new Error("No URL returned from signInSocial");
  }

  redirect(res.url);
}
