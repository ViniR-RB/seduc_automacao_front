"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { AlertCircle, Pencil, Plus, X } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { createClassroomAction } from "@/actions/classrooms/create-classroom.action";
import { updateClassroomAction } from "@/actions/classrooms/update-classroom.action";
import { listSchoolsAction } from "@/actions/schools/list-schools.action";
import type { PaginationMeta } from "@/interfaces/pagination";
import {
  type Classroom,
  type CreateClassroomInput,
  type CreateClassroomPayload,
  createClassroomPayloadSchema,
} from "@/schemas/classrooms/classroom.schema";
import type { School } from "@/schemas/schools/school.schema";
import { Button } from "@/ui/atoms/button";
import { Input } from "@/ui/atoms/input";
import { Label } from "@/ui/atoms/label";
import { Modal, ModalDescription, ModalTitle } from "@/ui/atoms/modal";
import { Command, type CommandOption } from "@/ui/molecules/command";
import { DataTable, type DataTableColumn } from "@/ui/shared/data-table";
import { useSnackbar } from "@/ui/shared/snackbar";

type ListState = "empty" | "error" | "loading" | "ready";

interface ClassroomsPageProps {
  initialClassrooms: Classroom[];
  initialMeta: PaginationMeta;
  initialSchoolId: string;
}

export function ClassroomsPage({
  initialClassrooms,
  initialMeta,
  initialSchoolId,
}: ClassroomsPageProps) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { error: showError, info: showInfo } = useSnackbar();
  const [editingClassroom, setEditingClassroom] = useState<Classroom | null>(
    null,
  );
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [listState] = useState<ListState>("ready");
  const [schoolOptions, setSchoolOptions] = useState<School[]>([]);
  const [schoolQuery, setSchoolQuery] = useState("");
  const [filterSchoolOptions, setFilterSchoolOptions] = useState<School[]>([]);
  const [filterSchoolQuery, setFilterSchoolQuery] = useState("");
  const [selectedFilterSchool, setSelectedFilterSchool] =
    useState<CommandOption | null>(null);
  const {
    register,
    handleSubmit,
    reset,
    setError,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<CreateClassroomInput, unknown, CreateClassroomPayload>({
    resolver: zodResolver(createClassroomPayloadSchema),
    defaultValues: { idExternal: undefined, name: "", schoolId: null },
  });

  useEffect(() => {
    if (!isDialogOpen || editingClassroom) return;

    let active = true;
    const timeoutId = window.setTimeout(
      () => {
        void listSchoolsAction({
          name: schoolQuery,
          order: "ASC",
          page: 1,
          take: "10",
        })
          .then((result) => {
            if (!active) return;
            setSchoolOptions(result.data);
          })
          .catch(() => {
            if (!active) return;
            setSchoolOptions([]);
            showError("Não foi possível buscar as escolas.");
          });
      },
      schoolQuery ? 300 : 0,
    );

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
    };
  }, [editingClassroom, isDialogOpen, schoolQuery, showError]);

  useEffect(() => {
    let active = true;
    const timeoutId = window.setTimeout(
      () => {
        void listSchoolsAction({
          name: filterSchoolQuery,
          order: "ASC",
          page: 1,
          take: "10",
        })
          .then((result) => {
            if (active) setFilterSchoolOptions(result.data);
          })
          .catch(() => {
            if (!active) return;
            setFilterSchoolOptions([]);
            showError("Não foi possível carregar o filtro de escolas.");
          });
      },
      filterSchoolQuery ? 300 : 0,
    );

    return () => {
      active = false;
      window.clearTimeout(timeoutId);
    };
  }, [filterSchoolQuery, showError]);

  useEffect(() => {
    if (!initialSchoolId) {
      setSelectedFilterSchool(null);
      return;
    }

    const school = filterSchoolOptions.find(
      (option) => option.id === initialSchoolId,
    );
    if (!school) return;

    setSelectedFilterSchool({
      description: `Código externo: ${school.idExternal}`,
      label: school.name,
      value: school.id,
    });
  }, [filterSchoolOptions, initialSchoolId]);

  function closeDialog() {
    if (!isSubmitting) setIsDialogOpen(false);
  }

  function openCreateDialog() {
    setEditingClassroom(null);
    reset({ idExternal: undefined, name: "", schoolId: null });
    setSchoolQuery("");
    setSchoolOptions([]);
    setIsDialogOpen(true);
  }

  function openEditDialog(classroom: Classroom) {
    setEditingClassroom(classroom);
    reset({
      idExternal: classroom.idExternal,
      name: classroom.name,
      schoolId: null,
    });
    setIsDialogOpen(true);
  }

  async function saveClassroom(input: CreateClassroomPayload) {
    try {
      if (editingClassroom) {
        const result = await updateClassroomAction(editingClassroom.id, {
          name: input.name,
        });

        if (!result.success) {
          showError(result.message);
          return;
        }

        showInfo("Turma atualizada com sucesso.");
      } else {
        const result = await createClassroomAction(input);

        if (!result.success) {
          if (result.status === 409) {
            setError("idExternal", {
              message: "Este código externo já está cadastrado.",
            });
          } else {
            showError(result.message);
          }
          return;
        }

        showInfo("Turma cadastrada com sucesso.");
      }

      setIsDialogOpen(false);
      router.refresh();
    } catch {
      showError("Não foi possível salvar a turma. Tente novamente.");
    }
  }

  const classroomColumns: DataTableColumn<Classroom>[] = [
    {
      cell: (classroom) => classroom.idExternal,
      className: "px-5 py-4 font-bold text-foreground",
      header: "Código externo",
    },
    {
      cell: (classroom) => classroom.name,
      className: "px-5 py-4 text-foreground",
      header: "Nome da turma",
    },
    {
      cell: (classroom) => classroom.schoolName,
      className: "px-5 py-4 text-foreground",
      header: "Escola",
    },
    {
      cell: (classroom) => (
        <Button
          aria-label={`Editar turma ${classroom.name}`}
          onClick={() => openEditDialog(classroom)}
          size="sm"
          variant="ghost"
        >
          <Pencil aria-hidden="true" className="size-4" />
          Editar
        </Button>
      ),
      className: "px-5 py-4",
      header: "Ações",
    },
  ];
  const schoolCommandItems: CommandOption[] = schoolOptions.map((school) => ({
    description: `Código externo: ${school.idExternal}`,
    label: school.name,
    value: school.id,
  }));
  const filterSchoolCommandItems: CommandOption[] = filterSchoolOptions.map(
    (school) => ({
      description: `Código externo: ${school.idExternal}`,
      label: school.name,
      value: school.id,
    }),
  );
  const selectedSchool = watch("schoolId");

  function applySchoolFilter(school: CommandOption | null) {
    setSelectedFilterSchool(school);
    const params = new URLSearchParams(searchParams.toString());

    if (school) {
      params.set("schoolId", school.value);
    } else {
      params.delete("schoolId");
    }
    params.delete("page");

    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  return (
    <main className="min-h-svh bg-background px-4 py-6 sm:px-8 lg:px-12">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-col gap-5 border-b border-input pb-6 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-brand/10 px-3 py-1 text-xs font-bold text-brand">
              <span
                aria-hidden="true"
                className="size-1.5 rounded-full bg-brand"
              />
              Acesso ADMIN
            </span>
            <h1 className="font-display mt-3 text-3xl font-extrabold tracking-tight text-foreground">
              Turmas
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Cadastre e administre as turmas da rede.
            </p>
          </div>
          <Button onClick={openCreateDialog}>
            <Plus aria-hidden="true" className="size-4" />
            Nova turma
          </Button>
        </header>

        <section
          aria-labelledby="classrooms-list-title"
          className="mt-6 overflow-hidden rounded-[14px] border border-input bg-app-surface shadow-control"
        >
          <div className="border-b border-input p-5">
            <h2
              className="font-display text-lg font-extrabold text-foreground"
              id="classrooms-list-title"
            >
              Turmas cadastradas
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Consulte e atualize as turmas cadastradas pela administração.
            </p>
            <div className="mt-4 flex flex-col gap-2 sm:flex-row sm:items-end">
              <div className="w-full sm:max-w-sm">
                <Label
                  className="mb-2 block font-bold"
                  htmlFor="classroom-school-filter"
                >
                  Filtrar por escola
                </Label>
                <Command
                  emptyMessage="Nenhuma escola encontrada."
                  id="classroom-school-filter"
                  inputPlaceholder="Buscar escola pelo nome"
                  items={filterSchoolCommandItems}
                  label="Filtrar turmas por escola"
                  onInputValueChange={setFilterSchoolQuery}
                  onValueChange={applySchoolFilter}
                  value={selectedFilterSchool}
                />
              </div>
              {initialSchoolId ? (
                <Button
                  onClick={() => applySchoolFilter(null)}
                  variant="secondary"
                >
                  Limpar filtro
                </Button>
              ) : null}
            </div>
          </div>

          {listState === "loading" ? (
            <ListMessage
              description="A listagem será exibida assim que estiver disponível."
              title="Preparando a listagem"
            />
          ) : listState === "error" ? (
            <ListMessage
              description="Tente novamente quando a integração de consulta estiver disponível."
              error
              title="Não foi possível disponibilizar a listagem"
            />
          ) : listState === "ready" ? (
            <DataTable
              columns={classroomColumns}
              data={initialClassrooms}
              emptyMessage="Nenhuma turma cadastrada."
              getRowKey={(classroom) => classroom.id}
              meta={initialMeta}
            />
          ) : (
            <ListMessage
              description="Nenhuma turma cadastrada foi encontrada."
              title="Nenhuma turma cadastrada"
            />
          )}
        </section>
      </div>

      <Modal
        onOpenChange={(open) => !open && closeDialog()}
        open={isDialogOpen}
      >
        <form onSubmit={handleSubmit(saveClassroom)}>
          <header className="flex items-start justify-between gap-4 px-6 pb-3 pt-6">
            <div>
              <ModalTitle>
                {editingClassroom ? "Editar turma" : "Nova turma"}
              </ModalTitle>
              <ModalDescription>
                {editingClassroom
                  ? "Apenas o nome pode ser atualizado."
                  : "Informe os dados obrigatórios para o cadastro."}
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
            {editingClassroom ? (
              <>
                Será enviado somente <strong>name</strong>.
              </>
            ) : (
              <>
                Serão enviados somente <strong>idExternal</strong> e{" "}
                <strong>name</strong>.
              </>
            )}
          </p>
          <div className="space-y-5 px-6 py-5">
            {!editingClassroom ? (
              <div>
                <Label className="mb-2 block font-bold" htmlFor="school-search">
                  Buscar escola
                </Label>
                <Command
                  emptyMessage={"Nenhuma escola encontrada."}
                  id="school-search"
                  inputPlaceholder="Digite o nome da escola"
                  items={schoolCommandItems}
                  label="Buscar escola pelo nome"
                  onInputValueChange={(query) => {
                    setSchoolQuery(query);
                  }}
                  onValueChange={(school) => {
                    setValue("schoolId", school, { shouldValidate: true });
                  }}
                  value={selectedSchool}
                />
                {errors.schoolId?.message ? (
                  <p
                    className="mt-1 text-xs font-bold text-foreground"
                    id="school-id-error"
                    role="alert"
                  >
                    {errors.schoolId.message}
                  </p>
                ) : null}
                <p className="mt-2 text-xs text-muted-foreground">
                  A busca começa ao abrir o cadastro e pode ser refinada pelo
                  nome da escola.
                </p>
              </div>
            ) : null}
            <div>
              <Label className="mb-2 block font-bold" htmlFor="idExternal">
                Código externo
              </Label>
              <Input
                aria-describedby={
                  errors.idExternal ? "id-external-error" : "id-external-help"
                }
                aria-invalid={Boolean(errors.idExternal)}
                disabled={Boolean(editingClassroom)}
                id="idExternal"
                inputMode="numeric"
                {...register("idExternal", { valueAsNumber: true })}
                placeholder="Ex.: 202601"
                required
              />
              <p
                className="mt-2 text-xs text-muted-foreground"
                id="id-external-help"
              >
                Número inteiro, maior que zero e único. Não pode ser alterado
                após o cadastro.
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
                Nome da turma
              </Label>
              <Input
                aria-describedby={
                  errors.name ? "classroom-name-error" : "classroom-name-help"
                }
                aria-invalid={Boolean(errors.name)}
                id="name"
                {...register("name")}
                placeholder="Ex.: 1º ano A — manhã"
                required
              />
              <p
                className="mt-2 text-xs text-muted-foreground"
                id="classroom-name-help"
              >
                O nome não pode ficar vazio ou conter apenas espaços.
              </p>
              {errors.name?.message ? (
                <p
                  className="mt-1 text-xs font-bold text-foreground"
                  id="classroom-name-error"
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
              {isSubmitting
                ? "Salvando…"
                : editingClassroom
                  ? "Salvar alterações"
                  : "Salvar turma"}
            </Button>
          </footer>
        </form>
      </Modal>
    </main>
  );
}

function ListMessage({
  description,
  error = false,
  title,
}: {
  description: string;
  error?: boolean;
  title: string;
}) {
  return (
    <div className="grid min-h-68 place-items-center px-6 py-12 text-center">
      <div className="max-w-md">
        <span
          className={`mx-auto grid size-12 place-items-center rounded-control text-brand ${error ? "bg-brand/20" : "bg-brand/10"}`}
        >
          <AlertCircle aria-hidden="true" className="size-6" />
        </span>
        <h3 className="font-display mt-4 text-lg font-extrabold text-foreground">
          {title}
        </h3>
        <p className="mt-2 text-sm leading-6 text-muted-foreground">
          {description}
        </p>
      </div>
    </div>
  );
}
