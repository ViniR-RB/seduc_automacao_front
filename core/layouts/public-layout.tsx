import type { ReactNode } from "react";

import { Brand } from "@/ui/shared/brand";

interface PublicLayoutProps {
  children: ReactNode;
}

export function PublicLayout({ children }: PublicLayoutProps) {
  return (
    <main className="grid min-h-svh bg-app-surface lg:grid-cols-2">
      <section className="flex min-h-svh items-center justify-center bg-app-surface px-5 py-10 sm:px-10 lg:px-16 xl:px-24">
        {children}
      </section>

      <aside className="relative hidden overflow-hidden bg-institutional px-16 py-14 text-on-brand lg:flex lg:flex-col xl:px-24">
        <Brand inverse />
        <div className="relative z-10 my-auto max-w-lg">
          <p className="text-sm font-semibold text-on-brand-subtle">
            ISEDUC · Gestão de Aulas
          </p>
          <h2 className="font-display mt-4 text-4xl font-extrabold leading-tight tracking-tight xl:text-5xl">
            Educação organizada para transformar caminhos.
          </h2>
          <p className="mt-6 max-w-md text-base leading-7 text-on-brand-subtle">
            Gerencie aulas, acompanhe turmas e mantenha sua comunidade escolar
            conectada em um só lugar.
          </p>
          <div className="mt-10 h-px w-16 bg-on-brand-muted" />
          <p className="mt-5 text-sm leading-6 text-on-brand-subtle">
            Uma experiência simples, segura e feita para a educação pública.
          </p>
        </div>
        <p className="relative z-10 text-xs text-on-brand-muted">
          © 2026 ISEDUC. Todos os direitos reservados.
        </p>
        <div className="pointer-events-none absolute -bottom-36 -right-32 size-[31rem] rounded-full border-[56px] border-brand/50" />
        <div className="pointer-events-none absolute -right-24 top-28 size-64 rounded-full border-[30px] border-brand/50" />
      </aside>
    </main>
  );
}
