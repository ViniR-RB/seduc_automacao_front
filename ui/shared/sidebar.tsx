import { School } from "lucide-react";

import { Brand } from "@/ui/shared/brand";

interface SidebarProps {
  userName: string;
}

export function Sidebar({ userName }: SidebarProps) {
  return (
    <aside className="flex flex-col bg-institutional p-5 text-on-brand lg:min-h-svh">
      <a
        className="focus-visible:ring-ring focus-visible:outline-none font-display flex items-center gap-3 text-xl font-extrabold tracking-tight focus-visible:ring-2"
        href="/escolas"
      >
        <Brand inverse />
      </a>
      <p className="mt-1 text-xs text-on-brand-subtle">Gestão de Aulas</p>

      <nav aria-label="Navegação principal" className="mt-10">
        <a
          aria-current="page"
          className="flex items-center gap-3 rounded-control bg-brand/30 px-3 py-2.5 text-sm font-bold text-on-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          href="/escolas"
        >
          <School aria-hidden="true" className="size-4" />
          Escolas
        </a>
      </nav>

      <div className="mt-auto border-t border-on-brand-muted/30 pt-5 text-sm">
        <p className="font-bold">{userName}</p>
        <p className="mt-1 text-on-brand-subtle">Administradora</p>
      </div>
    </aside>
  );
}
