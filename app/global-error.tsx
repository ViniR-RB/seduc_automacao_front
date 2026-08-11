"use client";

import { useEffect } from "react";

import "./globals.css";

export default function GlobalError({
  error,
  retry,
}: Readonly<{
  error: Error & { digest?: string };
  retry: () => void;
}>) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <html lang="pt-BR">
      <body className="grid min-h-svh place-items-center bg-background px-5 text-foreground">
        <main className="w-full max-w-md rounded-[18px] border border-input bg-app-surface p-8 text-center shadow-control">
          <p className="text-sm font-bold text-brand">Erro inesperado</p>
          <h1 className="font-display mt-3 text-3xl font-extrabold tracking-tight">
            Não foi possível carregar a página.
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Tente novamente. Se o problema continuar, entre em contato com o
            suporte.
          </p>
          <button
            className="mt-6 inline-flex h-10 cursor-pointer items-center justify-center rounded-control bg-brand px-4 text-sm font-bold text-on-brand shadow-control transition hover:bg-brand-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            onClick={retry}
            type="button"
          >
            Tentar novamente
          </button>
        </main>
      </body>
    </html>
  );
}
