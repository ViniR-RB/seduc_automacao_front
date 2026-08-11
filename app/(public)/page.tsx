import { PublicLayout } from "@/core/layouts/public-layout";
import { Brand } from "@/ui/shared/brand";
import { LoginForm } from "./components/login-form";

export default function Home() {
  return (
    <PublicLayout>
      <div className="w-full max-w-md">
        <Brand />

        <div className="mt-12">
          <p className="text-sm font-semibold text-brand">
            Acesso à plataforma
          </p>
          <h1 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-foreground sm:text-[2rem]">
            Boas-vindas de volta
          </h1>
          <p className="mt-3 text-sm leading-6 text-muted-foreground">
            Entre com suas credenciais institucionais para continuar.
          </p>
        </div>

        <LoginForm />

        <p className="mt-10 text-center text-xs leading-5 text-muted-foreground">
          Problemas para acessar? Entre em contato com o suporte da sua
          instituição.
        </p>
      </div>
    </PublicLayout>
  );
}
