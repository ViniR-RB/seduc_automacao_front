import { redirect } from "next/navigation";
import { getServerSession } from "next-auth";
import type { ReactNode } from "react";

import { authOptions } from "@/config/next-auth";
import { PrivateLayout } from "@/core/layouts/private-layout";

export default async function PrivateRouteLayout({
  children,
}: Readonly<{ children: ReactNode }>) {
  const session = await getServerSession(authOptions);

  if (session?.user?.role !== "ADMIN") {
    redirect("/?error=forbidden");
  }

  return (
    <PrivateLayout userName={session.user.name ?? "Administradora"}>
      {children}
    </PrivateLayout>
  );
}
