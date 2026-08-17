"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  CircleAlert,
  Clock3,
  Link2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { listAcademicYearsAction } from "@/actions/academic-years/list-academic-years.action";
import { createClassSubjectScheduleAction } from "@/actions/class-subject-schedules/create-class-subject-schedule.action";
import { createClassSubjectAction } from "@/actions/class-subjects/create-class-subject.action";
import { listClassSubjectsAction } from "@/actions/class-subjects/list-class-subjects.action";
import { listClassroomsAction } from "@/actions/classrooms/list-classrooms.action";
import { listSchoolsAction } from "@/actions/schools/list-schools.action";
import { createSubjectAction } from "@/actions/subjects/create-subject.action";
import { listSubjectsAction } from "@/actions/subjects/list-subjects.action";
import { usePagination } from "@/core/hooks/use-pagination";
import type { PaginationMeta } from "@/interfaces/pagination";
import type { AcademicYear } from "@/schemas/academic-years/academic-year.schema";
import type { ClassSubjectListItem } from "@/schemas/class-subjects/class-subject.schema";
import {
  type ClassSubjectWizardInput,
  type ClassSubjectWizardOutput,
  classSubjectWizardSchema,
} from "@/schemas/class-subjects/class-subject.schema";
import type { Classroom } from "@/schemas/classrooms/classroom.schema";
import type { CommandOption } from "@/schemas/command-option.schema";
import type { School } from "@/schemas/schools/school.schema";
import type { Subject } from "@/schemas/subjects/subject.schema";
import { Button } from "@/ui/atoms/button";
import { Input } from "@/ui/atoms/input";
import { Label } from "@/ui/atoms/label";
import { Modal, ModalDescription, ModalTitle } from "@/ui/atoms/modal";
import { Command } from "@/ui/molecules/command";
import { useSnackbar } from "@/ui/shared/snackbar";

const WEEK_DAYS = [
  { label: "Segunda-feira", value: 1 },
  { label: "Terça-feira", value: 2 },
  { label: "Quarta-feira", value: 3 },
  { label: "Quinta-feira", value: 4 },
  { label: "Sexta-feira", value: 5 },
  { label: "Sábado", value: 6 },
  { label: "Domingo", value: 7 },
] as const;

type RequestState = "error" | "idle" | "loading" | "ready";

interface SubjectsPageProps {
  initialAcademicYearId: string;
  initialClassSubjects: ClassSubjectListItem[];
  initialMeta: PaginationMeta;
  initialSchoolId: string;
}

export function SubjectsPage({
  initialAcademicYearId,
  initialClassSubjects,
  initialMeta,
  initialSchoolId,
}: SubjectsPageProps) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const { error: showError, info: showInfo } = useSnackbar();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [step, setStep] = useState(1);
  const [subjectQuery, setSubjectQuery] = useState("");
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [subjectsState, setSubjectsState] = useState<RequestState>("idle");
  const [academicYears, setAcademicYears] = useState<AcademicYear[]>([]);
  const [academicYearQuery, setAcademicYearQuery] = useState("");
  const [filterAcademicYears, setFilterAcademicYears] = useState<
    AcademicYear[]
  >([]);
  const [filterAcademicYearQuery, setFilterAcademicYearQuery] = useState("");
  const [selectedFilterAcademicYear, setSelectedFilterAcademicYear] =
    useState<CommandOption | null>(null);
  const [schoolOptions, setSchoolOptions] = useState<School[]>([]);
  const [schoolQuery, setSchoolQuery] = useState("");
  const [filterSchoolOptions, setFilterSchoolOptions] = useState<School[]>([]);
  const [filterSchoolQuery, setFilterSchoolQuery] = useState("");
  const [selectedFilterSchool, setSelectedFilterSchool] =
    useState<CommandOption | null>(null);
  const [classrooms, setClassrooms] = useState<Classroom[]>([]);
  const [classroomQuery, setClassroomQuery] = useState("");
  const [classroomsState, setClassroomsState] = useState<RequestState>("idle");
  const {
    control,
    handleSubmit,
    register,
    reset,
    setValue,
    setError,
    trigger,
    watch,
    formState: { errors, isSubmitting },
  } = useForm<ClassSubjectWizardInput, unknown, ClassSubjectWizardOutput>({
    resolver: zodResolver(classSubjectWizardSchema),
    defaultValues: {
      classroom: null,
      academicYear: null,
      school: null,
      schedules: [{ dayOfWeekId: 1, endTime: "", startTime: "" }],
      newSubject: { idExternal: undefined, name: "" },
      subject: null,
      subjectMode: "existing",
    },
  });
  const { append, fields, remove } = useFieldArray({
    control,
    name: "schedules",
  });
  const subjectMode = watch("subjectMode");
  const selectedAcademicYear = watch("academicYear");
  const selectedSubject = watch("subject");
  const selectedSchool = watch("school");
  const selectedClassroom = watch("classroom");
  const newSubject = watch("newSubject");

  function openDialog() {
    reset();
    setSubjectQuery("");
    setSubjects([]);
    setSubjectsState("idle");
    setAcademicYears([]);
    setAcademicYearQuery("");
    setSchoolQuery("");
    setSchoolOptions([]);
    setClassrooms([]);
    setClassroomQuery("");
    setClassroomsState("idle");
    setStep(1);
    setIsDialogOpen(true);
  }

  function closeDialog() {
    if (!isSubmitting) setIsDialogOpen(false);
  }

  useEffect(() => {
    if (!isDialogOpen || step !== 1) return;

    let isCurrent = true;
    const timeoutId = window.setTimeout(
      async () => {
        try {
          const result = await listAcademicYearsAction({
            name: academicYearQuery,
            order: "ASC",
            page: 1,
            take: "50",
          });

          if (isCurrent) setAcademicYears(result.data);
        } catch {
          if (isCurrent) {
            setAcademicYears([]);
            showError("Não foi possível carregar os anos letivos.");
          }
        }
      },
      academicYearQuery ? 300 : 0,
    );

    return () => {
      isCurrent = false;
      window.clearTimeout(timeoutId);
    };
  }, [academicYearQuery, isDialogOpen, showError, step]);

  useEffect(() => {
    let isCurrent = true;
    const timeoutId = window.setTimeout(
      async () => {
        try {
          const result = await listAcademicYearsAction({
            name: filterAcademicYearQuery,
            order: "ASC",
            page: 1,
            take: "50",
          });

          if (isCurrent) setFilterAcademicYears(result.data);
        } catch {
          if (isCurrent) {
            setFilterAcademicYears([]);
            showError("Não foi possível carregar o filtro de anos letivos.");
          }
        }
      },
      filterAcademicYearQuery ? 300 : 0,
    );

    return () => {
      isCurrent = false;
      window.clearTimeout(timeoutId);
    };
  }, [filterAcademicYearQuery, showError]);

  useEffect(() => {
    if (!initialAcademicYearId) {
      setSelectedFilterAcademicYear(null);
      return;
    }

    const academicYear = filterAcademicYears.find(
      (option) => option.id === initialAcademicYearId,
    );
    if (!academicYear) return;

    setSelectedFilterAcademicYear({
      description: `Código externo: ${academicYear.idExternal}`,
      label: academicYear.name,
      value: academicYear.id,
    });
  }, [filterAcademicYears, initialAcademicYearId]);

  useEffect(() => {
    if (!isDialogOpen || step !== 1) return;

    let isCurrent = true;
    const timeoutId = window.setTimeout(
      async () => {
        try {
          const result = await listSchoolsAction({
            name: schoolQuery,
            order: "ASC",
            page: 1,
            take: "10",
          });

          if (isCurrent) setSchoolOptions(result.data);
        } catch {
          if (isCurrent) {
            setSchoolOptions([]);
            showError("Não foi possível carregar as escolas.");
          }
        }
      },
      schoolQuery ? 300 : 0,
    );

    return () => {
      isCurrent = false;
      window.clearTimeout(timeoutId);
    };
  }, [isDialogOpen, schoolQuery, showError, step]);

  useEffect(() => {
    let isCurrent = true;
    const timeoutId = window.setTimeout(
      async () => {
        try {
          const result = await listSchoolsAction({
            name: filterSchoolQuery,
            order: "ASC",
            page: 1,
            take: "10",
          });

          if (isCurrent) setFilterSchoolOptions(result.data);
        } catch {
          if (isCurrent) {
            setFilterSchoolOptions([]);
            showError("Não foi possível carregar o filtro de escolas.");
          }
        }
      },
      filterSchoolQuery ? 300 : 0,
    );

    return () => {
      isCurrent = false;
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

  useEffect(() => {
    if (!isDialogOpen || step !== 1 || !selectedSchool) {
      setClassrooms([]);
      setClassroomsState("idle");
      return;
    }

    let isCurrent = true;
    setClassroomsState("loading");

    void listClassroomsAction({
      name: classroomQuery,
      order: "ASC",
      page: 1,
      schoolId: selectedSchool.value,
      take: "50",
    })
      .then((result) => {
        if (isCurrent) {
          setClassrooms(result.data);
          setClassroomsState("ready");
        }
      })
      .catch(() => {
        if (isCurrent) {
          setClassrooms([]);
          setClassroomsState("idle");
          showError("Não foi possível carregar as turmas da escola.");
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [classroomQuery, isDialogOpen, selectedSchool, showError, step]);

  useEffect(() => {
    if (!isDialogOpen || step !== 2) return;

    let isCurrent = true;
    setSubjectsState("loading");
    const timeoutId = window.setTimeout(async () => {
      try {
        const result = await listSubjectsAction({
          name: subjectQuery,
          order: "ASC",
          page: 1,
          take: "10",
        });

        if (!isCurrent) return;
        setSubjects(result.data);
        setSubjectsState("ready");

        if (result.data.length === 0) {
          setValue("subjectMode", "new");
          setValue("subject", null);
          setValue("newSubject.name", subjectQuery.trim());
        } else {
          setValue("subjectMode", "existing");
          setValue("subject", null);
        }
      } catch {
        if (isCurrent) {
          setSubjects([]);
          setSubjectsState("error");
        }
      }
    }, 300);

    return () => {
      isCurrent = false;
      window.clearTimeout(timeoutId);
    };
  }, [isDialogOpen, setValue, step, subjectQuery]);

  async function goToNextStep() {
    const valid =
      step === 1
        ? await trigger(["academicYear", "school", "classroom"])
        : step === 2
          ? await trigger(["subjectMode", "subject", "newSubject"])
          : await trigger("schedules");
    if (valid && step < 3) setStep((current) => current + 1);
  }

  async function saveClassSubject(input: ClassSubjectWizardOutput) {
    try {
      const subjectResult =
        input.subject.mode === "existing"
          ? { success: true as const, data: { id: input.subject.id } }
          : await createSubjectAction(input.subject.payload);

      if (!subjectResult.success) {
        if (subjectResult.status === 409) {
          setError("newSubject.idExternal", {
            message: "Este código externo já está cadastrado.",
          });
          setStep(2);
        } else {
          showError(subjectResult.message);
        }
        return;
      }

      const existingClassSubjects = await listClassSubjectsAction({
        academicYearId: input.academicYearId,
        classroomId: input.classroomId,
        order: "ASC",
        page: 1,
        subjectId: subjectResult.data.id,
        take: "10",
      });
      const existingClassSubject = existingClassSubjects.data[0];
      const classSubjectResult = existingClassSubject
        ? {
            success: true as const,
            data: { classSubjectId: existingClassSubject.id },
          }
        : await createClassSubjectAction({
            academicYearId: input.academicYearId,
            classroomId: input.classroomId,
            subjectId: subjectResult.data.id,
          });

      if (!classSubjectResult.success) {
        if (classSubjectResult.status === 409) {
          setError("root", {
            message: "Esta disciplina já está vinculada à turma selecionada.",
          });
        } else {
          showError(classSubjectResult.message);
        }
        return;
      }

      for (const schedule of input.schedules) {
        const scheduleResult = await createClassSubjectScheduleAction({
          ...schedule,
          classSubjectId: classSubjectResult.data.classSubjectId,
        });

        if (!scheduleResult.success) {
          showError(scheduleResult.message);
          return;
        }
      }

      showInfo("Disciplina vinculada e horários registrados com sucesso.");
      setIsDialogOpen(false);
    } catch {
      showError("Não foi possível concluir o vínculo da disciplina.");
    }
  }

  const schoolCommandItems: CommandOption[] = schoolOptions.map((school) => ({
    description: `Código externo: ${school.idExternal}`,
    label: school.name,
    value: school.id,
  }));
  const academicYearCommandItems: CommandOption[] = academicYears.map(
    (academicYear) => ({
      description: `Código externo: ${academicYear.idExternal}`,
      label: academicYear.name,
      value: academicYear.id,
    }),
  );
  const filterAcademicYearCommandItems: CommandOption[] =
    filterAcademicYears.map((academicYear) => ({
      description: `Código externo: ${academicYear.idExternal}`,
      label: academicYear.name,
      value: academicYear.id,
    }));
  const classroomCommandItems: CommandOption[] = classrooms.map(
    (classroom) => ({
      description: `Código externo: ${classroom.idExternal}`,
      label: classroom.name,
      value: classroom.id,
    }),
  );
  const filterSchoolCommandItems: CommandOption[] = filterSchoolOptions.map(
    (school) => ({
      description: `Código externo: ${school.idExternal}`,
      label: school.name,
      value: school.id,
    }),
  );
  const {
    currentPage,
    goToPage,
    hasNextPage,
    hasPreviousPage,
    pageCount,
    pages,
  } = usePagination(initialMeta);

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

  function applyAcademicYearFilter(academicYear: CommandOption | null) {
    setSelectedFilterAcademicYear(academicYear);
    const params = new URLSearchParams(searchParams.toString());

    if (academicYear) {
      params.set("academicYearId", academicYear.value);
    } else {
      params.delete("academicYearId");
    }
    params.delete("page");

    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  function clearFilters() {
    setSelectedFilterAcademicYear(null);
    setSelectedFilterSchool(null);
    const params = new URLSearchParams(searchParams.toString());
    params.delete("academicYearId");
    params.delete("schoolId");
    params.delete("page");

    router.replace(`${pathname}?${params.toString()}`, { scroll: false });
  }

  function getClassSubjectDetailsHref(classSubject: ClassSubjectListItem) {
    const params = new URLSearchParams({
      academicYearId: classSubject.academicYear.id,
      classroomId: classSubject.classroom.id,
      subjectId: classSubject.subject.id,
    });
    if (initialSchoolId) params.set("schoolId", initialSchoolId);
    if (selectedFilterSchool?.label) {
      params.set("schoolName", selectedFilterSchool.label);
    }

    return `/disciplinas/${classSubject.id}?${params.toString()}`;
  }

  return (
    <main
      className="min-h-svh bg-background px-4 py-6 sm:px-8 lg:px-12"
      data-slot="subjects-page"
    >
      <div className="mx-auto max-w-7xl">
        <header className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
          <div>
            <h1 className="font-display text-4xl font-extrabold tracking-tight text-foreground">
              Disciplinas
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Acompanhe as disciplinas vinculadas às turmas e seus horários de
              aula.
            </p>
          </div>
          <div className="flex flex-wrap items-start gap-3">
            <Button onClick={openDialog}>
              <Link2 aria-hidden="true" className="size-4" />
              Vincular disciplina
            </Button>
          </div>
        </header>

        <section className="mt-7 flex flex-col gap-4 rounded-[14px] border border-input bg-app-surface p-5 shadow-control sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h2 className="font-display text-lg font-extrabold text-foreground">
              Visão geral da rede
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Consulte os vínculos cadastrados em todas as turmas.
            </p>
          </div>
          <span className="w-fit rounded-full bg-brand/10 px-3 py-1.5 text-xs font-bold text-brand">
            {initialMeta.itemCount}{" "}
            {initialMeta.itemCount === 1 ? "disciplina" : "disciplinas"}
          </span>
        </section>

        <section className="mt-4 rounded-[14px] border border-input bg-app-surface p-5 shadow-control">
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="w-full">
              <Label
                className="mb-2 block font-bold"
                htmlFor="subject-academic-year-filter"
              >
                Filtrar por ano letivo
              </Label>
              <Command
                emptyMessage="Nenhum ano letivo encontrado."
                id="subject-academic-year-filter"
                inputPlaceholder="Buscar ano letivo"
                items={filterAcademicYearCommandItems}
                label="Filtrar disciplinas por ano letivo"
                onInputValueChange={setFilterAcademicYearQuery}
                onValueChange={applyAcademicYearFilter}
                value={selectedFilterAcademicYear}
              />
            </div>
            <div className="w-full">
              <Label
                className="mb-2 block font-bold"
                htmlFor="subject-school-filter"
              >
                Filtrar por escola
              </Label>
              <Command
                emptyMessage="Nenhuma escola encontrada."
                id="subject-school-filter"
                inputPlaceholder="Buscar escola pelo nome"
                items={filterSchoolCommandItems}
                label="Filtrar disciplinas por escola"
                onInputValueChange={setFilterSchoolQuery}
                onValueChange={applySchoolFilter}
                value={selectedFilterSchool}
              />
            </div>
          </div>
          {initialAcademicYearId || initialSchoolId ? (
            <Button className="mt-3" onClick={clearFilters} variant="secondary">
              Limpar filtro
            </Button>
          ) : null}
        </section>

        <section aria-labelledby="subjects-list-title" className="mt-7">
          <div className="mb-4 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <h2
              className="font-display text-xl font-extrabold text-foreground"
              id="subjects-list-title"
            >
              Disciplinas vinculadas
            </h2>
            <span className="text-sm text-muted-foreground">
              {initialMeta.itemCount}{" "}
              {initialMeta.itemCount === 1
                ? "resultado encontrado"
                : "resultados encontrados"}
            </span>
          </div>

          {initialClassSubjects.length === 0 ? (
            <div className="rounded-[14px] border border-input bg-app-surface px-5 py-10 text-center text-sm text-muted-foreground shadow-control">
              Nenhuma disciplina vinculada foi encontrada.
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {initialClassSubjects.map((classSubject) => (
                <article
                  className="flex min-h-64 flex-col rounded-[14px] border border-input bg-app-surface p-5 shadow-control"
                  data-slot="subject-card"
                  key={classSubject.id}
                >
                  <div className="flex items-start justify-between gap-4">
                    <span className="grid size-11 place-items-center rounded-control bg-brand/10 text-brand">
                      <BookOpen aria-hidden="true" className="size-5" />
                    </span>
                    <span className="max-w-40 truncate rounded-full bg-background px-2.5 py-1 text-xs font-bold text-muted-foreground">
                      {classSubject.classroom.name}
                    </span>
                  </div>
                  <h3 className="font-display mt-5 text-lg font-extrabold text-foreground">
                    {classSubject.subject.name}
                  </h3>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Turma: {classSubject.classroom.name}
                  </p>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Ano letivo: {classSubject.academicYear.name}
                  </p>
                  <div className="mt-5">
                    <p className="text-xs font-bold uppercase tracking-wide text-muted-foreground">
                      Horários cadastrados
                    </p>
                    {classSubject.schedules.length === 0 ? (
                      <p className="mt-2 text-sm text-muted-foreground">
                        Sem horários cadastrados
                      </p>
                    ) : (
                      <ul className="mt-2 flex flex-wrap gap-2">
                        {classSubject.schedules.map((schedule) => (
                          <li
                            className="rounded-full bg-brand/10 px-2.5 py-1 text-xs font-bold text-brand"
                            key={schedule.id}
                          >
                            {schedule.dayOfWeekName} · {schedule.startTime}–
                            {schedule.endTime}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                  <footer className="mt-auto flex items-center justify-between border-t border-input pt-4 text-xs text-muted-foreground">
                    <span>
                      {classSubject.schedules.length}{" "}
                      {classSubject.schedules.length === 1
                        ? "horário"
                        : "horários"}
                    </span>
                    <Link
                      className="font-bold text-brand underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                      href={getClassSubjectDetailsHref(classSubject)}
                    >
                      Ver detalhes
                    </Link>
                  </footer>
                </article>
              ))}
            </div>
          )}

          <nav
            aria-label="Paginação"
            className="mt-6 flex flex-col gap-4 rounded-[14px] border border-input bg-app-surface px-5 py-4 text-sm text-muted-foreground shadow-control sm:flex-row sm:items-center sm:justify-between"
          >
            <span>
              Mostrando {initialClassSubjects.length} de {initialMeta.itemCount}{" "}
              disciplinas
            </span>
            <div className="flex flex-wrap items-center gap-2">
              <Button
                aria-label="Página anterior"
                disabled={!hasPreviousPage}
                onClick={() => goToPage(currentPage - 1)}
                size="icon-sm"
                variant="secondary"
              >
                <ChevronLeft aria-hidden="true" className="size-4" />
              </Button>
              {pages.map((page, index) =>
                page === "ellipsis" ? (
                  <span
                    aria-hidden="true"
                    key={`ellipsis-before-${pages[index + 1]}`}
                  >
                    …
                  </span>
                ) : (
                  <Button
                    aria-current={page === currentPage ? "page" : undefined}
                    aria-label={`Página ${page}`}
                    key={page}
                    onClick={() => goToPage(page)}
                    size="sm"
                    variant={page === currentPage ? "primary" : "secondary"}
                  >
                    {page}
                  </Button>
                ),
              )}
              <Button
                aria-label="Próxima página"
                disabled={!hasNextPage}
                onClick={() => goToPage(currentPage + 1)}
                size="icon-sm"
                variant="secondary"
              >
                <ChevronRight aria-hidden="true" className="size-4" />
              </Button>
              <span className="ml-1 whitespace-nowrap">
                Página {currentPage} de {pageCount}
              </span>
            </div>
          </nav>
        </section>
      </div>

      <Modal
        className="max-h-[92svh] max-w-3xl overflow-y-auto"
        onOpenChange={(open) => !open && closeDialog()}
        open={isDialogOpen}
      >
        <form onSubmit={handleSubmit(saveClassSubject)}>
          <header className="flex items-start justify-between gap-4 border-b border-input px-6 pb-3 pt-6">
            <div>
              <ModalTitle>Vincular disciplina</ModalTitle>
              <ModalDescription>
                Etapa {step} de 3:{" "}
                {step === 1 ? "turma" : step === 2 ? "disciplina" : "horários"}.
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

          <ol
            aria-label="Etapas do vínculo"
            className="flex gap-2 overflow-x-auto px-6 py-4"
          >
            {["Turma", "Disciplina", "Horários"].map((label, index) => (
              <li
                className={`shrink-0 rounded-full px-3 py-2 text-xs font-bold ${index + 1 === step ? "bg-brand/10 text-brand" : "bg-background text-muted-foreground"}`}
                key={label}
              >
                {index + 1}. {label}
              </li>
            ))}
          </ol>

          <div className="px-6 py-5">
            {errors.root?.message ? (
              <p
                className="mb-5 flex gap-2 rounded-control border border-input bg-background p-3 text-sm text-foreground"
                role="alert"
              >
                <CircleAlert aria-hidden="true" className="size-5 shrink-0" />
                {errors.root.message}
              </p>
            ) : null}

            {step === 1 ? (
              <div className="space-y-5">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-foreground">
                    Selecione o ano e a turma
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Escolha o ano letivo, a escola e a turma que receberá esta
                    disciplina.
                  </p>
                </div>
                <div>
                  <Label
                    className="mb-2 block font-bold"
                    htmlFor="academic-year-search"
                  >
                    Ano letivo
                  </Label>
                  <Command
                    emptyMessage="Nenhum ano letivo disponível."
                    id="academic-year-search"
                    inputPlaceholder="Selecionar ano letivo"
                    items={academicYearCommandItems}
                    label="Selecionar ano letivo"
                    onInputValueChange={setAcademicYearQuery}
                    onValueChange={(academicYear) =>
                      setValue("academicYear", academicYear, {
                        shouldValidate: true,
                      })
                    }
                    value={selectedAcademicYear}
                  />
                  {errors.academicYear?.message ? (
                    <FieldError>{errors.academicYear.message}</FieldError>
                  ) : null}
                </div>
                <div>
                  <Label
                    className="mb-2 block font-bold"
                    htmlFor="school-search"
                  >
                    Escola
                  </Label>
                  <Command
                    emptyMessage="Nenhuma escola encontrada."
                    id="school-search"
                    inputPlaceholder="Buscar escola pelo nome"
                    items={schoolCommandItems}
                    label="Buscar escola pelo nome"
                    onInputValueChange={setSchoolQuery}
                    onValueChange={(school) => {
                      setValue("school", school, { shouldValidate: true });
                      setValue("classroom", null);
                      setClassrooms([]);
                      setClassroomQuery("");
                    }}
                    value={selectedSchool}
                  />
                  {errors.school?.message ? (
                    <FieldError>{errors.school.message}</FieldError>
                  ) : null}
                </div>

                <div>
                  <Label
                    className="mb-2 block font-bold"
                    htmlFor="classroom-search"
                  >
                    Turma
                  </Label>
                  <Command
                    emptyMessage={
                      selectedSchool
                        ? "Nenhuma turma encontrada."
                        : "Selecione uma escola primeiro."
                    }
                    id="classroom-search"
                    inputPlaceholder={
                      selectedSchool
                        ? "Buscar turma pelo nome"
                        : "Selecione uma escola primeiro"
                    }
                    items={classroomCommandItems}
                    label="Buscar turma pelo nome"
                    loading={classroomsState === "loading"}
                    onInputValueChange={setClassroomQuery}
                    onValueChange={(classroom) =>
                      setValue("classroom", classroom, {
                        shouldValidate: true,
                      })
                    }
                    value={selectedClassroom}
                  />
                  {errors.classroom?.message ? (
                    <FieldError>{errors.classroom.message}</FieldError>
                  ) : null}
                  {selectedSchool &&
                  classroomsState === "ready" &&
                  classrooms.length === 0 ? (
                    <p className="mt-2 text-sm text-muted-foreground">
                      Não há turmas cadastradas para esta escola.
                    </p>
                  ) : null}
                </div>
              </div>
            ) : null}

            {step === 2 ? (
              <div className="space-y-5">
                <div>
                  <h2 className="font-display text-xl font-extrabold text-foreground">
                    Escolha a disciplina
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Busque uma disciplina existente ou cadastre uma nova quando
                    não houver resultados.
                  </p>
                </div>
                <div>
                  <Label
                    className="mb-2 block font-bold"
                    htmlFor="subject-search"
                  >
                    Buscar disciplina
                  </Label>
                  <Input
                    id="subject-search"
                    onChange={(event) => setSubjectQuery(event.target.value)}
                    placeholder="Digite o nome da disciplina"
                    value={subjectQuery}
                  />
                  <p className="mt-2 text-sm text-muted-foreground">
                    Selecione uma disciplina existente para vinculá-la à turma.
                  </p>
                </div>

                {subjectsState === "loading" ? (
                  <p className="rounded-control border border-input bg-background p-4 text-sm text-muted-foreground">
                    Carregando disciplinas…
                  </p>
                ) : null}

                {subjectsState === "error" ? (
                  <p
                    className="rounded-control border border-input bg-background p-4 text-sm text-foreground"
                    role="alert"
                  >
                    Não foi possível carregar as disciplinas.
                  </p>
                ) : null}

                {subjectsState === "ready" && subjects.length > 0 ? (
                  <fieldset className="space-y-2">
                    <legend className="text-sm font-bold text-foreground">
                      Resultados da busca
                    </legend>
                    {subjects.map((subject) => (
                      <label
                        className="flex cursor-pointer items-center gap-3 rounded-control border border-input bg-app-surface p-3 text-sm text-foreground has-checked:border-brand has-checked:bg-brand/10"
                        key={subject.id}
                      >
                        <input
                          checked={
                            subjectMode === "existing" &&
                            selectedSubject?.value === subject.id
                          }
                          onChange={() => {
                            setValue(
                              "subject",
                              {
                                description: `Código externo: ${subject.idExternal}`,
                                label: subject.name,
                                value: subject.id,
                              },
                              { shouldValidate: true },
                            );
                            setValue("subjectMode", "existing");
                          }}
                          type="radio"
                        />
                        <span>
                          <strong className="block">{subject.name}</strong>
                          <span className="text-muted-foreground">
                            Código externo: {subject.idExternal}
                          </span>
                        </span>
                      </label>
                    ))}
                    {errors.subject?.message ? (
                      <FieldError>{errors.subject.message}</FieldError>
                    ) : null}
                  </fieldset>
                ) : null}

                {subjectsState === "ready" && subjects.length === 0 ? (
                  <div className="space-y-5 rounded-control border border-dashed border-input bg-background p-4">
                    <div>
                      <p className="font-bold text-foreground">
                        Nenhuma disciplina encontrada
                      </p>
                      <p className="mt-1 text-sm leading-6 text-muted-foreground">
                        Cadastre uma nova disciplina para continuar o vínculo.
                      </p>
                    </div>
                    <div>
                      <Label
                        className="mb-2 block font-bold"
                        htmlFor="subject-id-external"
                      >
                        Código externo
                      </Label>
                      <Input
                        aria-invalid={Boolean(errors.newSubject?.idExternal)}
                        id="subject-id-external"
                        inputMode="numeric"
                        {...register("newSubject.idExternal", {
                          setValueAs: (value) =>
                            value === "" ? undefined : Number(value),
                        })}
                        placeholder="Ex.: 1024"
                      />
                      {errors.newSubject?.idExternal?.message ? (
                        <FieldError>
                          {errors.newSubject.idExternal.message}
                        </FieldError>
                      ) : null}
                    </div>
                    <div>
                      <Label
                        className="mb-2 block font-bold"
                        htmlFor="subject-name"
                      >
                        Nome da disciplina
                      </Label>
                      <Input
                        aria-invalid={Boolean(errors.newSubject?.name)}
                        id="subject-name"
                        {...register("newSubject.name")}
                        placeholder="Ex.: Matemática"
                      />
                      {errors.newSubject?.name?.message ? (
                        <FieldError>
                          {errors.newSubject.name.message}
                        </FieldError>
                      ) : null}
                    </div>
                  </div>
                ) : null}
              </div>
            ) : null}

            {step === 3 ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <h2 className="font-display text-xl font-extrabold text-foreground">
                      Cadastre os horários
                    </h2>
                    <p className="mt-1 text-sm text-muted-foreground">
                      Inclua ao menos um horário; o início deve ser anterior ao
                      fim.
                    </p>
                  </div>
                  <Button
                    onClick={() =>
                      append({ dayOfWeekId: 1, endTime: "", startTime: "" })
                    }
                    size="sm"
                    variant="secondary"
                  >
                    <Plus aria-hidden="true" className="size-4" />
                    Adicionar
                  </Button>
                </div>
                {fields.map((field, index) => (
                  <div
                    className="grid gap-3 rounded-control border border-input p-4 sm:grid-cols-[1fr_9rem_9rem_auto]"
                    key={field.id}
                  >
                    <div>
                      <Label
                        className="mb-2 block"
                        htmlFor={`schedule-day-${field.id}`}
                      >
                        Dia
                      </Label>
                      <select
                        className="h-11 w-full rounded-control border border-input bg-app-surface px-3 text-sm text-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring"
                        id={`schedule-day-${field.id}`}
                        {...register(`schedules.${index}.dayOfWeekId`, {
                          valueAsNumber: true,
                        })}
                      >
                        {WEEK_DAYS.map((day) => (
                          <option key={day.value} value={day.value}>
                            {day.label}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <Label
                        className="mb-2 block"
                        htmlFor={`schedule-start-${field.id}`}
                      >
                        Início
                      </Label>
                      <Input
                        id={`schedule-start-${field.id}`}
                        type="time"
                        {...register(`schedules.${index}.startTime`)}
                      />
                      {errors.schedules?.[index]?.startTime?.message ? (
                        <FieldError>
                          {errors.schedules[index]?.startTime?.message}
                        </FieldError>
                      ) : null}
                    </div>
                    <div>
                      <Label
                        className="mb-2 block"
                        htmlFor={`schedule-end-${field.id}`}
                      >
                        Fim
                      </Label>
                      <Input
                        id={`schedule-end-${field.id}`}
                        type="time"
                        {...register(`schedules.${index}.endTime`)}
                      />
                      {errors.schedules?.[index]?.endTime?.message ? (
                        <FieldError>
                          {errors.schedules[index]?.endTime?.message}
                        </FieldError>
                      ) : null}
                    </div>
                    <Button
                      aria-label="Remover horário"
                      className="self-end"
                      disabled={fields.length === 1}
                      onClick={() => remove(index)}
                      size="icon-sm"
                      variant="ghost"
                    >
                      <Trash2 aria-hidden="true" className="size-4" />
                    </Button>
                  </div>
                ))}
                <aside className="rounded-control border border-input bg-background p-4 text-sm text-muted-foreground">
                  <h3 className="font-bold text-foreground">
                    Resumo do vínculo
                  </h3>
                  <dl className="mt-3 grid gap-2 sm:grid-cols-2">
                    <div>
                      <dt>Ano letivo</dt>
                      <dd className="font-semibold text-foreground">
                        {selectedAcademicYear?.label ?? "Não selecionado"}
                      </dd>
                    </div>
                    <div>
                      <dt>Escola</dt>
                      <dd className="font-semibold text-foreground">
                        {selectedSchool?.label ?? "Não selecionada"}
                      </dd>
                    </div>
                    <div>
                      <dt>Turma</dt>
                      <dd className="font-semibold text-foreground">
                        {selectedClassroom?.label ?? "Não selecionada"}
                      </dd>
                    </div>
                    <div>
                      <dt>Disciplina</dt>
                      <dd className="font-semibold text-foreground">
                        {selectedSubject?.label ??
                          newSubject?.name ??
                          "Não selecionada"}
                      </dd>
                    </div>
                    <div>
                      <dt>Horários</dt>
                      <dd className="font-semibold text-foreground">
                        {fields.length} registro{fields.length === 1 ? "" : "s"}
                      </dd>
                    </div>
                  </dl>
                </aside>
                {errors.schedules?.message ? (
                  <FieldError>{errors.schedules.message}</FieldError>
                ) : null}
              </div>
            ) : null}
          </div>

          <footer className="flex justify-between gap-3 border-t border-input bg-background px-6 py-4">
            <Button
              disabled={isSubmitting || step === 1}
              onClick={() => setStep((current) => current - 1)}
              variant="secondary"
            >
              <ChevronLeft aria-hidden="true" className="size-4" />
              Voltar
            </Button>
            {step < 3 ? (
              <Button
                disabled={isSubmitting}
                onClick={() => void goToNextStep()}
              >
                Avançar
                <ChevronRight aria-hidden="true" className="size-4" />
              </Button>
            ) : (
              <Button disabled={isSubmitting} type="submit">
                <Clock3 aria-hidden="true" className="size-4" />
                {isSubmitting ? "Vinculando…" : "Confirmar vínculo"}
              </Button>
            )}
          </footer>
        </form>
      </Modal>
    </main>
  );
}

function FieldError({ children }: { children: string }) {
  return (
    <p className="mt-1 text-xs font-bold text-foreground" role="alert">
      {children}
    </p>
  );
}
