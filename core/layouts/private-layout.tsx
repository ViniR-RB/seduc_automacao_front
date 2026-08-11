import type { ReactNode } from "react";

import { Sidebar } from "@/ui/shared/sidebar";

interface PrivateLayoutProps {
  children: ReactNode;
  userName: string;
}

export function PrivateLayout({ children, userName }: PrivateLayoutProps) {
  return (
    <div className="min-h-svh bg-background lg:grid lg:grid-cols-[16rem_1fr]">
      <Sidebar userName={userName} />
      <div>{children}</div>
    </div>
  );
}
