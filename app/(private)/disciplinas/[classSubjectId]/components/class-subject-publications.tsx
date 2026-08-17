"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { CalendarDays, FileText, Plus, X } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";

import { createClassSubjectPublicationAction } from "@/actions/class-subject-publications/create-class-subject-publication.action";
import { listLessonTypesAction } from "@/actions/lesson-types/list-lesson-types.action";
import type {
  ClassSubjectPublication,
  ClassSubjectPublicationForm,
} from "@/schemas/class-subject-publications/class-subject-publication.schema";
import { classSubjectPublicationFormSchema } from "@/schemas/class-subject-publications/class-subject-publication.schema";
import type { ClassSubjectListItem } from "@/schemas/class-subjects/class-subject.schema";
import type { LessonType } from "@/schemas/lesson-types/lesson-type.schema";
import { Button } from "@/ui/atoms/button";
import { Input } from "@/ui/atoms/input";
import { Label } from "@/ui/atoms/label";
import { Modal, ModalDescription, ModalTitle } from "@/ui/atoms/modal";
import { LessonDateCalendar } from "@/ui/molecules/lesson-date-calendar";
import { useSnackbar } from "@/ui/shared/snackbar";

interface ClassSubjectPublicationsProps {
  classSubjectId: string;
  initialPublications: ClassSubjectPublication[];
  schedules: ClassSubjectListItem["schedules"];
}

export function ClassSubjectPublications({
  classSubjectId,
  initialPublications,
  schedules,
}: ClassSubjectPublicationsProps) {
  const router = useRouter();
  const { error: showError, info: showInfo } = useSnackbar();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [lessonTypes, setLessonTypes] = useState<LessonType[]>([]);
  const [isLoadingLessonTypes, setIsLoadingLessonTypes] = useState(false);
  const {
    handleSubmit,
    register,
    reset,
    setError,
    setValue,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ClassSubjectPublicationForm>({
    resolver: zodResolver(classSubjectPublicationFormSchema),
    defaultValues: {
      classSubjectScheduleId: "",
      lessonDate: "",
      lessonTypeId: "",
      methodologyStrategy: "",
      observation: "",
    },
  });
  const selectedLessonDate = watch("lessonDate");

  async function openDialog() {
    reset({
      classSubjectScheduleId: "",
      lessonDate: "",
      lessonTypeId: "",
      methodologyStrategy: "",
      observation: "",
    });
    setIsDialogOpen(true);
    setIsLoadingLessonTypes(true);

    try {
      const result = await listLessonTypesAction({
        order: "ASC",
        page: 1,
        take: "50",
      });
      setLessonTypes(result.data);
    } catch {
      setLessonTypes([]);
      showError("Não foi possível carregar os tipos de aula.");
    } finally {
      setIsLoadingLessonTypes(false);
    }
  }

  function closeDialog() {
    if (!isSubmitting) setIsDialogOpen(false);
  }

  async function createPublication(input: ClassSubjectPublicationForm) {
    const selectedSchedule = schedules.find(
      (schedule) => schedule.id === input.classSubjectScheduleId,
    );
    const lessonDateWeekday = new Date(
      `${input.lessonDate}T00:00:00Z`,
    ).getUTCDay();
    const expectedWeekday = lessonDateWeekday === 0 ? 7 : lessonDateWeekday;

    if (!selectedSchedule) {
      setError("classSubjectScheduleId", {
        message: "Selecione um horário válido.",
      });
      return;
    }

    if (selectedSchedule.dayOfWeekId !== expectedWeekday) {
      setError("lessonDate", {
        message: "A data deve corresponder ao dia do horário selecionado.",
      });
      return;
    }

    try {
      const result = await createClassSubjectPublicationAction({
        ...input,
        classSubjectId,
      });

      if (!result.success) {
        if (result.status === 409) {
          setError("root", {
            message: "Já existe uma publicação para este horário nesta data.",
          });
        } else {
          showError(result.message);
        }
        return;
      }

      showInfo("Aula adicionada como pendente.");
      setIsDialogOpen(false);
      router.refresh();
    } catch {
      showError("Não foi possível adicionar a aula.");
    }
  }

  return (
    <>
      <section
        className="mt-7 overflow-hidden rounded-[16px] border border-input bg-app-surface shadow-control"
        data-slot="class-subject-publications"
      >
        <header className="flex flex-col gap-4 border-b border-input p-5 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-display text-xl font-extrabold text-foreground">
              Registro de aulas
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Aulas publicadas e pendentes para esta disciplina.
            </p>
          </div>
          <Button disabled={schedules.length === 0} onClick={openDialog}>
            <Plus aria-hidden="true" className="size-4" />
            Nova aula
          </Button>
        </header>

        <div className="grid gap-3 border-b border-input p-5 md:grid-cols-[1fr_11rem_11rem]">
          <Input
            aria-label="Buscar conteúdo ou metodologia"
            disabled
            placeholder="Buscar conteúdo ou metodologia"
          />
          <select
            aria-label="Filtrar por status"
            className="h-11 rounded-control border border-input bg-app-surface px-3 text-sm text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            disabled
            value=""
          >
            <option>Todos os status</option>
            <option>Enviada</option>
            <option>Pendente</option>
          </select>
          <select
            aria-label="Filtrar por período"
            className="h-11 rounded-control border border-input bg-app-surface px-3 text-sm text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            disabled
            value=""
          >
            <option>Todo o período</option>
            <option>Agosto</option>
            <option>Julho</option>
          </select>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-220 text-left text-sm">
            <thead className="bg-background text-xs uppercase tracking-wide text-muted-foreground">
              <tr>
                {[
                  "Data da aula",
                  "Horário",
                  "Status",
                  "Data da publicação",
                ].map((header) => (
                  <th className="px-5 py-3 font-bold" key={header}>
                    {header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {initialPublications.length === 0 ? (
                <tr className="border-t border-input">
                  <td className="px-5 py-10" colSpan={4}>
                    <div className="flex items-start gap-3 text-muted-foreground">
                      <CalendarDays
                        aria-hidden="true"
                        className="mt-0.5 size-5 shrink-0 text-brand"
                      />
                      <p className="leading-6">
                        Nenhuma aula foi adicionada. Escolha uma data e um
                        horário para criar a primeira publicação pendente.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                initialPublications.map((publication) => {
                  const schedule = schedules.find(
                    (item) => item.id === publication.classSubjectScheduleId,
                  );

                  return (
                    <tr className="border-t border-input" key={publication.id}>
                      <td className="px-5 py-4 text-foreground">
                        {formatDate(publication.lessonDate)}
                      </td>
                      <td className="px-5 py-4 text-foreground">
                        {schedule
                          ? `${schedule.dayOfWeekName} · ${schedule.startTime}–${schedule.endTime}`
                          : "Horário não encontrado"}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-2.5 py-1 text-xs font-bold ${publication.status === "ENVIADA" ? "bg-brand/10 text-brand" : "bg-warning-background text-warning"}`}
                        >
                          {publication.status === "ENVIADA"
                            ? "Enviada"
                            : "Pendente"}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-muted-foreground">
                        {formatDateTime(publication.createdAt)}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        <footer className="flex flex-col gap-3 border-t border-input px-5 py-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
          <span>
            {initialPublications.length}{" "}
            {initialPublications.length === 1 ? "registro" : "registros"}
          </span>
          <span>Página 1 de 1</span>
        </footer>
      </section>

      <Modal
        className="max-h-[94svh] max-w-5xl overflow-y-auto"
        onOpenChange={(open) => !open && closeDialog()}
        open={isDialogOpen}
      >
        <form
          className="flex h-[min(46rem,calc(94svh-2rem))] min-h-0 flex-col"
          onSubmit={handleSubmit(createPublication)}
        >
          <header className="flex items-start justify-between gap-4 border-b border-input px-6 pb-3 pt-6">
            <div>
              <ModalTitle>Nova aula</ModalTitle>
              <ModalDescription>
                Organize os dados da aula antes de adicioná-la à fila de
                publicação.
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
          <div className="min-h-0 flex-1 overflow-y-auto px-6 py-6">
            <div className="space-y-7">
              {errors.root?.message ? (
                <p
                  className="rounded-control border border-warning/30 bg-warning-background p-3 text-sm text-warning"
                  role="alert"
                >
                  {errors.root.message}
                </p>
              ) : null}
              <section className="grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(18rem,0.9fr)]">
                <div>
                  <div className="mb-3">
                    <h2 className="font-display text-lg font-extrabold text-foreground">
                      Quando será a aula?
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Escolha um dos dias disponíveis no calendário.
                    </p>
                  </div>
                  <Label className="mb-2 block font-bold" htmlFor="lesson-date">
                    Data da aula
                  </Label>
                  <LessonDateCalendar
                    allowedDayOfWeekIds={schedules.map(
                      (schedule) => schedule.dayOfWeekId,
                    )}
                    id="lesson-date"
                    onValueChange={(lessonDate) =>
                      setValue("lessonDate", lessonDate, {
                        shouldValidate: true,
                      })
                    }
                    value={selectedLessonDate}
                  />
                  {errors.lessonDate?.message ? (
                    <FieldError>{errors.lessonDate.message}</FieldError>
                  ) : null}
                </div>
                <div className="rounded-[14px] border border-input bg-background p-5">
                  <h2 className="font-display text-lg font-extrabold text-foreground">
                    Configuração da aula
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Selecione o horário e o tipo de aula.
                  </p>
                  <div className="mt-5 grid gap-5 sm:grid-cols-2">
                    <div>
                      <Label
                        className="mb-2 block font-bold"
                        htmlFor="schedule-id"
                      >
                        Horário
                      </Label>
                      <select
                        aria-invalid={Boolean(errors.classSubjectScheduleId)}
                        className="h-11 w-full rounded-control border border-input bg-app-surface px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        id="schedule-id"
                        {...register("classSubjectScheduleId")}
                      >
                        <option value="">Selecione um horário</option>
                        {schedules.map((schedule) => (
                          <option key={schedule.id} value={schedule.id}>
                            {schedule.dayOfWeekName} · {schedule.startTime}–
                            {schedule.endTime}
                          </option>
                        ))}
                      </select>
                      {errors.classSubjectScheduleId?.message ? (
                        <FieldError>
                          {errors.classSubjectScheduleId.message}
                        </FieldError>
                      ) : null}
                    </div>
                    <div>
                      <Label
                        className="mb-2 block font-bold"
                        htmlFor="lesson-type-id"
                      >
                        Tipo de aula
                      </Label>
                      <select
                        aria-invalid={Boolean(errors.lessonTypeId)}
                        className="h-11 w-full rounded-control border border-input bg-app-surface px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        disabled={isLoadingLessonTypes}
                        id="lesson-type-id"
                        {...register("lessonTypeId")}
                      >
                        <option value="">
                          {isLoadingLessonTypes
                            ? "Carregando tipos de aula…"
                            : "Selecione o tipo de aula"}
                        </option>
                        {lessonTypes.map((lessonType) => (
                          <option key={lessonType.id} value={lessonType.id}>
                            {lessonType.name}
                          </option>
                        ))}
                      </select>
                      {errors.lessonTypeId?.message ? (
                        <FieldError>{errors.lessonTypeId.message}</FieldError>
                      ) : null}
                    </div>
                  </div>
                </div>
              </section>
              <section>
                <div className="mb-4">
                  <h2 className="font-display text-lg font-extrabold text-foreground">
                    Planejamento da aula
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Registre a estratégia aplicada e eventuais observações.
                  </p>
                </div>
                <div className="grid gap-5 lg:grid-cols-2">
                  <div>
                    <Label
                      className="mb-2 block font-bold"
                      htmlFor="methodology-strategy"
                    >
                      Metodologia
                    </Label>
                    <textarea
                      aria-invalid={Boolean(errors.methodologyStrategy)}
                      className="min-h-24 w-full rounded-control border border-input bg-app-surface px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      id="methodology-strategy"
                      {...register("methodologyStrategy")}
                      placeholder="Descreva a metodologia ou estratégia da aula"
                    />
                    {errors.methodologyStrategy?.message ? (
                      <FieldError>
                        {errors.methodologyStrategy.message}
                      </FieldError>
                    ) : null}
                  </div>
                  <div>
                    <Label
                      className="mb-2 block font-bold"
                      htmlFor="observation"
                    >
                      Observação
                    </Label>
                    <textarea
                      aria-invalid={Boolean(errors.observation)}
                      className="min-h-24 w-full rounded-control border border-input bg-app-surface px-3 py-2 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      id="observation"
                      {...register("observation")}
                      placeholder="Inclua uma observação, se necessário"
                    />
                    {errors.observation?.message ? (
                      <FieldError>{errors.observation.message}</FieldError>
                    ) : null}
                  </div>
                </div>
              </section>
            </div>
          </div>
          <footer className="sticky bottom-0 flex justify-end gap-3 border-t border-input bg-background px-6 py-4">
            <Button
              disabled={isSubmitting}
              onClick={closeDialog}
              variant="secondary"
            >
              Cancelar
            </Button>
            <Button
              disabled={isSubmitting || isLoadingLessonTypes}
              type="submit"
            >
              <FileText aria-hidden="true" className="size-4" />
              {isSubmitting ? "Adicionando…" : "Adicionar aula"}
            </Button>
          </footer>
        </form>
      </Modal>
    </>
  );
}

function FieldError({ children }: { children: string }) {
  return (
    <p className="mt-1 text-xs font-bold text-warning" role="alert">
      {children}
    </p>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: "UTC" }).format(
    new Date(`${value}T00:00:00Z`),
  );
}

function formatDateTime(value: Date | string) {
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(typeof value === "string" ? new Date(value) : value);
}
