"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { signIn } from "next-auth/react";
import { useState, useTransition } from "react";
import { useForm } from "react-hook-form";

import {
  type LoginCredentials,
  loginCredentialsSchema,
} from "@/lib/auth/schemas";
import { Button } from "@/ui/atoms/button";
import { Input } from "@/ui/atoms/input";
import { Label } from "@/ui/atoms/label";

export function LoginForm() {
  const [message, setMessage] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginCredentials>({
    resolver: zodResolver(loginCredentialsSchema),
  });

  function submitLogin(data: LoginCredentials) {
    setMessage(null);

    startTransition(async () => {
      const result = await signIn("credentials", {
        email: data.email,
        password: data.password,
        redirect: false,
      });

      setMessage(
        result?.error
          ? "Não foi possível entrar. Verifique seu e-mail e senha."
          : "Acesso realizado com sucesso.",
      );
    });
  }

  return (
    <form className="mt-8 space-y-5" onSubmit={handleSubmit(submitLogin)}>
      <div className="space-y-2">
        <Label htmlFor="email">E-mail institucional</Label>
        <Input
          aria-describedby={errors.email ? "email-error" : undefined}
          aria-invalid={Boolean(errors.email)}
          id="email"
          type="email"
          autoComplete="email"
          className="h-12 px-4"
          placeholder="nome@seduc.ce.gov.br"
          {...register("email")}
        />
        {errors.email?.message ? (
          <p className="text-xs font-bold text-foreground" id="email-error">
            {errors.email.message}
          </p>
        ) : null}
      </div>

      <div className="space-y-2">
        <div className="flex items-center justify-between gap-4">
          <Label htmlFor="password">Senha</Label>
          <a
            className="text-sm font-semibold text-brand underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            href="#recuperar-senha"
          >
            Esqueci minha senha
          </a>
        </div>
        <Input
          aria-describedby={errors.password ? "password-error" : undefined}
          aria-invalid={Boolean(errors.password)}
          id="password"
          type="password"
          autoComplete="current-password"
          className="h-12 px-4"
          placeholder="Digite sua senha"
          {...register("password")}
        />
        {errors.password?.message ? (
          <p className="text-xs font-bold text-foreground" id="password-error">
            {errors.password.message}
          </p>
        ) : null}
      </div>

      {message && (
        <p aria-live="polite" className="text-sm text-muted-foreground">
          {message}
        </p>
      )}

      <Button className="w-full" disabled={isPending} size="lg" type="submit">
        {isPending ? "Entrando..." : "Entrar"}
      </Button>
    </form>
  );
}
