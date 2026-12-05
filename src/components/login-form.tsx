"use client";
import { useState, useTransition } from "react";
import { CookingPot } from "lucide-react";
import { signIn } from "@/app/actions";
import { ErrorMessage, Spinner } from "./ui";

export function LoginForm({ configured }: { configured: boolean }) {
  const [error, setError] = useState("");
  const [pending, startTransition] = useTransition();
  return (
    <main id="main" className="auth-page" tabIndex={-1}>
      <div className="login-card">
        <div className="brand">
          <span className="brand-mark">
            <CookingPot size={23} aria-hidden="true" />
          </span>
          <span>
            à table<span className="brand-dot">.</span>
          </span>
        </div>
        <h1>Connexion</h1>
        <p>Utilisez le compte partagé du foyer.</p>
        <form
          onSubmit={(event) => {
            event.preventDefault();
            const form = new FormData(event.currentTarget);
            setError("");
            startTransition(async () => {
              try {
                const result = await signIn(form);
                if (!result.ok) setError(result.error);
              } catch (error) {
                if (error instanceof Error && error.message.includes("NEXT_REDIRECT")) throw error;
                setError("Connexion impossible. Vérifiez votre connexion puis réessayez.");
              }
            });
          }}
        >
          <label className="field">
            Email
            <input
              name="email"
              type="email"
              required
              autoComplete="username"
              spellCheck={false}
              autoCapitalize="none"
              disabled={!configured || pending}
            />
          </label>
          <label className="field">
            Mot de passe
            <input
              name="password"
              type="password"
              required
              autoComplete="current-password"
              disabled={!configured || pending}
            />
          </label>
          {!configured && (
            <ErrorMessage>
              Votre espace attend sa configuration. Vous pourrez vous connecter dès qu’elle sera
              terminée.
            </ErrorMessage>
          )}
          {error && <ErrorMessage>{error}</ErrorMessage>}
          <button
            type="submit"
            className="button button-primary full-width"
            disabled={!configured || pending}
          >
            {pending && <Spinner />}Se connecter
          </button>
        </form>
      </div>
    </main>
  );
}
