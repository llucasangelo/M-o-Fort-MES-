"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/ui/primitives/button";
import { Field } from "@/ui/primitives/field";
import { Input } from "@/ui/primitives/input";
import { Text } from "@/ui/primitives/typography";
import { postLoginRedirectPath } from "@/lib/auth/post-login-redirect";
import type { UserRole } from "@/domain/auth";

type LoginUser = {
  role: UserRole;
};

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [checkingSession, setCheckingSession] = useState(true);

  const redirectAfterAuth = useCallback(
    (user: LoginUser) => {
      const target = postLoginRedirectPath(user.role, nextPath);
      router.replace(target);
      router.refresh();
    },
    [nextPath, router],
  );

  useEffect(() => {
    let cancelled = false;
    async function tryRefresh() {
      try {
        const response = await fetch("/api/auth/refresh", { method: "POST" });
        if (!cancelled && response.ok) {
          const body = (await response.json()) as { user?: LoginUser };
          if (body.user) {
            redirectAfterAuth(body.user);
            return;
          }
        }
      } catch {
        // ignore — show login form
      }
      if (!cancelled) {
        setCheckingSession(false);
      }
    }
    void tryRefresh();
    return () => {
      cancelled = true;
    };
  }, [redirectAfterAuth]);

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const body = (await response.json()) as {
        user?: LoginUser;
        error?: { message?: string };
      };
      if (!response.ok) {
        setError(body.error?.message ?? "Não foi possível entrar.");
        return;
      }
      if (body.user) {
        redirectAfterAuth(body.user);
      }
    } catch {
      setError("Não foi possível entrar. Verifique sua conexão.");
    } finally {
      setLoading(false);
    }
  }

  if (checkingSession) {
    return (
      <Text tone="muted" className="py-8 text-center">
        Verificando sessão…
      </Text>
    );
  }

  return (
    <form aria-label="Entrar" className="flex flex-col gap-4" onSubmit={onSubmit}>
      {error && (
        <p className="rounded-md border border-danger/30 bg-danger/10 px-3 py-2 text-sm text-danger" role="alert">
          {error}
        </p>
      )}
      <Field label="E-mail" required>
        {({ invalid, ...control }) => (
          <Input
            {...control}
            invalid={invalid}
            type="email"
            autoComplete="email"
            placeholder="voce@empresa.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        )}
      </Field>
      <Field label="Senha" required>
        {({ invalid, ...control }) => (
          <Input
            {...control}
            invalid={invalid}
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        )}
      </Field>
      <Button type="submit" size="lg" fullWidth loading={loading}>
        Entrar
      </Button>
    </form>
  );
}
