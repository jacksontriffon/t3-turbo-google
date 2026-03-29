"use client";

import { useTranslations } from "next-intl";
import { useCallback, useEffect, useState } from "react";

import { cn } from "@acme/ui";

import { SignInButtons } from "~/app/_components/auth/sign-in-buttons";

import type { AuthRequiredDetail } from "./auth-events";
import { AUTH_REQUIRED_EVENT } from "./auth-events";

export function LoginPopup() {
  const t = useTranslations("auth.unauthorized");
  const [open, setOpen] = useState(false);
  const [redirectUrl, setRedirectUrl] = useState("/dashboard");

  const handleAuthRequired = useCallback((event: Event) => {
    const e = event as CustomEvent<AuthRequiredDetail>;
    const next = e.detail.redirectUrl;
    if (typeof next === "string" && next.startsWith("/") && !next.startsWith("//")) {
      setRedirectUrl(next);
    } else {
      setRedirectUrl("/dashboard");
    }
    setOpen(true);
  }, []);

  useEffect(() => {
    window.addEventListener(AUTH_REQUIRED_EVENT, handleAuthRequired);
    return () => window.removeEventListener(AUTH_REQUIRED_EVENT, handleAuthRequired);
  }, [handleAuthRequired]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <button
        type="button"
        aria-label="Close"
        className="absolute inset-0 bg-black/50"
        onClick={() => setOpen(false)}
      />
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="login-popup-title"
        className={cn(
          "bg-background border-border relative z-10 w-full max-w-md rounded-lg border p-6 shadow-lg",
        )}
      >
        <h2 id="login-popup-title" className="mb-2 text-lg font-semibold">
          {t("title")}
        </h2>
        <p className="text-muted-foreground mb-4 text-sm">{t("description")}</p>
        <SignInButtons redirectUrl={redirectUrl} />
        <button
          type="button"
          className="text-muted-foreground mt-4 text-sm underline-offset-4 hover:underline"
          onClick={() => setOpen(false)}
        >
          {t("cancel")}
        </button>
      </div>
    </div>
  );
}
