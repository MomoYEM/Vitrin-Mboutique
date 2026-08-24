"use client";

import { useActionState, useState } from "react";
import { useSearchParams } from "next/navigation";
import { loginAction, requestPasswordResetAction } from "@/lib/auth/actions";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";

export default function AdminLoginPage() {
  const searchParams = useSearchParams();
  const redirectTo = searchParams.get("redirectTo") ?? "/admin";

  const [loginState, loginFormAction, loginPending] = useActionState(loginAction, {});
  const [resetState, resetFormAction, resetPending] = useActionState(
    requestPasswordResetAction,
    {}
  );
  const [showReset, setShowReset] = useState(false);

  return (
    <main className="flex min-h-screen items-center justify-center bg-[var(--sand)]/50 px-4">
      <div className="w-full max-w-sm rounded-2xl border border-[var(--sand-line)] bg-[var(--surface)] p-8 shadow-[0_1px_2px_rgba(34,27,23,0.06),0_8px_24px_rgba(34,27,23,0.07)]">
        <h1 className="font-display text-xl font-semibold text-[var(--ink)]">
          Administration Vitrin
        </h1>
        <p className="mt-1 text-sm text-[var(--muted)]">
          Connectez-vous pour gérer votre catalogue.
        </p>

        {!showReset ? (
          <form action={loginFormAction} className="mt-6 flex flex-col gap-4">
            <input type="hidden" name="redirectTo" value={redirectTo} />
            <Input
              label="Email"
              name="email"
              type="email"
              autoComplete="username"
              required
            />
            <Input
              label="Mot de passe"
              name="password"
              type="password"
              autoComplete="current-password"
              required
            />
            {loginState.error && (
              <p className="text-sm text-red-600" role="alert">
                {loginState.error}
              </p>
            )}
            <Button type="submit" disabled={loginPending} className="mt-2">
              {loginPending ? "Connexion..." : "Se connecter"}
            </Button>
            <button
              type="button"
              onClick={() => setShowReset(true)}
              className="text-sm text-[var(--muted)] underline hover:text-[var(--store-accent)]"
            >
              Mot de passe oublié ?
            </button>
          </form>
        ) : (
          <form action={resetFormAction} className="mt-6 flex flex-col gap-4">
            <p className="text-sm text-[var(--ink-soft)]">
              Renseignez votre email : si un compte existe, un lien de réinitialisation
              vous sera envoyé.
            </p>
            <Input label="Email" name="email" type="email" required />
            {resetState.success && (
              <p className="text-sm text-green-600" role="status">
                Si un compte existe pour cet email, un lien vient d&apos;être envoyé.
              </p>
            )}
            {resetState.error && (
              <p className="text-sm text-red-600" role="alert">
                {resetState.error}
              </p>
            )}
            <Button type="submit" disabled={resetPending}>
              {resetPending ? "Envoi..." : "Envoyer le lien"}
            </Button>
            <button
              type="button"
              onClick={() => setShowReset(false)}
              className="text-sm text-[var(--muted)] underline hover:text-[var(--store-accent)]"
            >
              Retour à la connexion
            </button>
          </form>
        )}
      </div>
    </main>
  );
}
