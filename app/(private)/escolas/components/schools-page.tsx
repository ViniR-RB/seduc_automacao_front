"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";

import { createSchoolAction } from "@/actions/schools/create-school.action";
import type { PaginationMeta } from "@/interfaces/pagination";
import {
  type SchoolPayload,
  schoolPayloadSchema,
} from "@/schemas/schools/school.schema";
import { Button } from "@/ui/atoms/button";
import { Input } from "@/ui/atoms/input";
import { Label } from "@/ui/atoms/label";
import { Modal, ModalDescription, ModalTitle } from "@/ui/atoms/modal";
import { DataTable, type DataTableColumn } from "@/ui/shared/data-table";
import { useSnackbar } from "@/ui/shared/snackbar";

interface SchoolsPageProps {
  initialMeta: PaginationMeta;
  initialSearch: string;
  initialSchools: SchoolPayload[];
}

const schoolColumns: DataTableColumn<SchoolPayload>[] = [
  {
    cell: (school) => school.idExternal,
    className: "px-5 py-4 font-bold text-foreground",
    header: "ID externo",
  },
  {
    cell: (school) => school.name,
    className: "px-5 py-4 text-foreground",
    header: "Nome da escola",
  },
];

export function SchoolsPage({
  initialMeta,
  initialSearch,
  initialSchools,
}: SchoolsPageProps) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { error: showError } = useSnackbar();
  const [query, setQuery] = useState(initialSearch);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const submittedQuery = useRef(initialSearch);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<SchoolPayload>({
    resolver: zodResolver(schoolPayloadSchema),
    defaultValues: { idExternal: undefined, name: "" },
  });

  useEffect(() => {
    if (query === submittedQuery.current) return;

    const timeoutId = window.setTimeout(() => {
      const params = new URLSearchParams(searchParams.toString());
      if (query.trim()) {
        params.set("name", query.trim());
      } else {
        params.delete("name");
      }
      params.delete("page");
      submittedQuery.current = query;
      router.replace(`${pathname}?${params.toString()}`, { scroll: false });
    }, 250);

    return () => window.clearTimeout(timeoutId);
  }, [pathname, query, router, searchParams]);

  useEffect(() => {
    submittedQuery.current = initialSearch;
    setQuery(initialSearch);
  }, [initialSearch]);

  function openDialog() {
    reset();
    setIsDialogOpen(true);
  }

  function closeDialog() {
    if (!isSubmitting) setIsDialogOpen(false);
  }

  async function createSchool(input: SchoolPayload) {
    try {
      const result = await createSchoolAction(input);

      if (!result.success) {
        if (result.status === 409) {
          setError("idExternal", {
            message: "Este ID externo já está cadastrado.",
          });
        } else {
          showError(result.message);
        }
        return;
      }

      setIsDialogOpen(false);
      router.refresh();
    } catch {
      showError("Não foi possível cadastrar a escola. Tente novamente.");
    }
  }

  return (
    <main className="min-h-svh bg-background px-4 py-6 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-col gap-5 border-b border-input pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex rounded-full bg-brand/10 px-3 py-1 text-xs font-bold text-brand">
              Acesso ADMIN
            </span>
            <h1 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-foreground">
              Escolas
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Cadastre e consulte as unidades escolares da rede.
            </p>
          </div>
          <Button onClick={openDialog}>Nova escola</Button>
        </header>

        <section
          className="mt-6 overflow-hidden rounded-[14px] border border-input bg-app-surface shadow-control"
          aria-labelledby="schools-list-title"
        >
          <div className="flex flex-col gap-3 border-b border-input p-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <h2
                className="font-display text-lg font-extrabold text-foreground"
                id="schools-list-title"
              >
                Unidades cadastradas
              </h2>
              <p className="mt-1 text-sm text-muted-foreground">
                O ID externo identifica cada escola e não pode ser alterado.
              </p>
            </div>
            <span className="w-fit rounded-full bg-brand/10 px-3 py-1 text-xs font-bold text-brand">
              {initialMeta.itemCount}{" "}
              {initialMeta.itemCount === 1 ? "escola" : "escolas"}
            </span>
          </div>

          <div className="border-b border-input p-5">
            <Label className="sr-only" htmlFor="school-search">
              Buscar escolas por nome
            </Label>
            <Input
              id="school-search"
              onChange={(event) => {
                setQuery(event.target.value);
              }}
              placeholder="Buscar por nome"
              type="search"
              value={query}
            />
          </div>

          <DataTable
            columns={schoolColumns}
            data={initialSchools}
            emptyMessage="Nenhuma escola encontrada."
            getRowKey={(school) => school.idExternal}
            meta={initialMeta}
          />
        </section>
      </div>

      <Modal
        onOpenChange={(open) => !open && closeDialog()}
        open={isDialogOpen}
      >
        <form onSubmit={handleSubmit(createSchool)}>
          <header className="flex items-start justify-between gap-4 px-6 pb-3 pt-6">
            <div>
              <ModalTitle>Nova escola</ModalTitle>
              <ModalDescription>
                Informe os dados obrigatórios para o cadastro.
              </ModalDescription>
            </div>
            <Button
              aria-label="Fechar"
              onClick={closeDialog}
              size="icon-sm"
              variant="ghost"
            >
              <X aria-hidden="true" className="size-5" />
            </Button>
          </header>
          <p className="mx-6 rounded-control bg-brand/10 p-3 text-sm text-foreground">
            Serão enviados somente <strong>idExternal</strong> e{" "}
            <strong>name</strong>.
          </p>
          <div className="space-y-5 px-6 py-5">
            {errors.root?.message ? (
              <p
                className="rounded-control border border-input bg-background p-3 text-sm text-foreground"
                role="alert"
              >
                {errors.root.message}
              </p>
            ) : null}
            <div>
              <Label className="mb-2 block font-bold" htmlFor="idExternal">
                ID externo
              </Label>
              <Input
                aria-describedby={
                  errors.idExternal ? "id-external-error" : "id-external-help"
                }
                aria-invalid={Boolean(errors.idExternal)}
                id="idExternal"
                inputMode="numeric"
                {...register("idExternal", { valueAsNumber: true })}
                placeholder="Ex.: 1024"
                required
              />
              <p
                className="mt-2 text-xs text-muted-foreground"
                id="id-external-help"
              >
                Número inteiro, maior que zero e único.
              </p>
              {errors.idExternal?.message ? (
                <p
                  className="mt-1 text-xs font-bold text-foreground"
                  id="id-external-error"
                  role="alert"
                >
                  {errors.idExternal.message}
                </p>
              ) : null}
            </div>
            <div>
              <Label className="mb-2 block font-bold" htmlFor="name">
                Nome da escola
              </Label>
              <Input
                aria-describedby={
                  errors.name ? "school-name-error" : "school-name-help"
                }
                aria-invalid={Boolean(errors.name)}
                id="name"
                {...register("name")}
                placeholder="Ex.: Escola Estadual Monteiro Lobato"
                required
              />
              <p
                className="mt-2 text-xs text-muted-foreground"
                id="school-name-help"
              >
                O nome não pode ficar vazio.
              </p>
              {errors.name?.message ? (
                <p
                  className="mt-1 text-xs font-bold text-foreground"
                  id="school-name-error"
                  role="alert"
                >
                  {errors.name.message}
                </p>
              ) : null}
            </div>
          </div>
          <footer className="flex justify-end gap-3 bg-background px-6 py-4">
            <Button
              disabled={isSubmitting}
              onClick={closeDialog}
              variant="secondary"
            >
              Cancelar
            </Button>
            <Button disabled={isSubmitting} type="submit">
              {isSubmitting ? "Salvando…" : "Salvar escola"}
            </Button>
          </footer>
        </form>
      </Modal>
    </main>
  );
}
