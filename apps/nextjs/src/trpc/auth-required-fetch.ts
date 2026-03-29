import { AUTH_REQUIRED_EVENT } from "~/components/auth/auth-events";

let authRequiredCooldown = false;
let authRequiredTimer: ReturnType<typeof setTimeout> | null = null;

const COOLDOWN_MS = 1500;

/**
 * Wraps fetch: on 401 (browser only), dispatches `auth-required` unless the user
 * is on `/` or `/login`. Debounced so batched tRPC calls do not spam the modal.
 */
export function createAuthAwareFetch(
  baseFetch: typeof fetch = fetch,
): typeof fetch {
  return (input, init) =>
    baseFetch(input, init).then((response) => {
      if (typeof window === "undefined") return response;
      if (response.status !== 401) return response;

      const path = window.location.pathname;
      if (path === "/" || path === "/login") return response;

      if (!authRequiredCooldown) {
        authRequiredCooldown = true;
        const redirectUrl = `${window.location.pathname}${window.location.search}`;
        window.dispatchEvent(
          new CustomEvent(AUTH_REQUIRED_EVENT, {
            detail: { redirectUrl },
          }),
        );
        if (authRequiredTimer) clearTimeout(authRequiredTimer);
        authRequiredTimer = setTimeout(() => {
          authRequiredCooldown = false;
        }, COOLDOWN_MS);
      }

      return response;
    });
}
