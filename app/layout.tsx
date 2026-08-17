import type { Metadata } from "next";

import { SnackbarProvider } from "@/ui/shared/snackbar";

import "./globals.css";

export const metadata: Metadata = {
  title: "ISEDUC | Gestão de Aulas",
  description: "Acesso à plataforma ISEDUC.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="pt-BR" className="h-full antialiased">
      <body className="min-h-full flex flex-col">
        <SnackbarProvider>{children}</SnackbarProvider>
      </body>
    </html>
  );
}
