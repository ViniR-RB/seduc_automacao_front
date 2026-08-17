import { ArrowLeft, BookOpen, Clock3 } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";

import type {
  ClassSubjectPublication,
  ClassSubjectPublicationSummary,
} from "@/schemas/class-subject-publications/class-subject-publication.schema";
import type { ClassSubjectListItem } from "@/schemas/class-subjects/class-subject.schema";

import { ClassSubjectPublications } from "./class-subject-publications";

interface ClassSubjectDetailsPageProps {
  backHref: string;
  classSubject: ClassSubjectListItem;
  publications: ClassSubjectPublication[];
  schoolName?: string;
  summary: ClassSubjectPublicationSummary;
}

export function ClassSubjectDetailsPage({
  backHref,
  classSubject,
  publications,
  schoolName,
  summary,
}: ClassSubjectDetailsPageProps) {
  const scheduleCount = classSubject.schedules.length;

  return (
    <main
      className="min-h-svh bg-background px-4 py-6 sm:px-8 lg:px-12"
      data-slot="class-subject-details-page"
    >
      <div className="mx-auto max-w-7xl">
        <nav aria-label="Breadcrumb" className="text-sm text-muted-foreground">
          <Link
            className="font-bold text-brand underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            href={backHref}
          >
            Disciplinas
          </Link>
          <span aria-hidden="true"> / </span>
          <span>{classSubject.subject.name}</span>
        </nav>

        <header className="mt-5 flex flex-col gap-5 rounded-[16px] border border-input bg-app-surface p-6 shadow-control sm:flex-row sm:items-start sm:justify-between">
          <div className="flex min-w-0 gap-4">
            <span className="grid size-12 shrink-0 place-items-center rounded-control bg-brand/10 text-brand">
              <BookOpen aria-hidden="true" className="size-6" />
            </span>
            <div className="min-w-0">
              <h1 className="font-display text-3xl font-extrabold tracking-tight text-foreground sm:text-4xl">
                {classSubject.subject.name} — {classSubject.classroom.name}
              </h1>
              <div className="mt-4 flex flex-wrap gap-2">
                <span className="rounded-full border border-input bg-background px-3 py-1.5 text-xs font-bold text-muted-foreground">
                  {schoolName ?? "Escola não informada"}
                </span>
                <span className="rounded-full bg-brand/10 px-3 py-1.5 text-xs font-bold text-brand">
                  Ano letivo · {classSubject.academicYear.name}
                </span>
              </div>
            </div>
          </div>
          <Link
            className="inline-flex h-10 items-center justify-center gap-2 rounded-control border border-input bg-app-surface px-4 text-sm font-bold text-foreground transition hover:bg-brand/10 hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            href={backHref}
          >
            <ArrowLeft aria-hidden="true" className="size-4" />
            Voltar
          </Link>
        </header>

        <section
          aria-label="Métricas de aulas"
          className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-4"
        >
          <MetricCard
            description="Publicações cadastradas para a disciplina."
            label="Aulas preenchidas"
            value={String(summary.total)}
          />
          <MetricCard
            description="Aulas processadas e enviadas automaticamente."
            label="Aulas publicadas"
            value={String(summary.sent)}
          />
          <MetricCard
            description="Aguardam processamento automático."
            label="Pendentes"
            tone="warning"
            value={String(summary.pending)}
          />
          <MetricCard
            description={
              scheduleCount === 0
                ? "Nenhum horário cadastrado."
                : `${scheduleCount} ${scheduleCount === 1 ? "horário cadastrado" : "horários cadastrados"}.`
            }
            label="Próxima aula"
            value={scheduleCount === 0 ? "—" : "Conforme horário"}
          />
        </section>

        <ClassSubjectPublications
          classSubjectId={classSubject.id}
          initialPublications={publications}
          schedules={classSubject.schedules}
        />

        <section className="mt-7 rounded-[16px] border border-input bg-app-surface p-5 shadow-control">
          <h2 className="font-display text-xl font-extrabold text-foreground">
            Horários cadastrados
          </h2>
          {scheduleCount === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground">
              Nenhum horário foi cadastrado para esta disciplina.
            </p>
          ) : (
            <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {classSubject.schedules.map((schedule) => (
                <li
                  className="flex items-center gap-3 rounded-control border border-input bg-background p-4"
                  key={schedule.id}
                >
                  <Clock3 aria-hidden="true" className="size-5 text-brand" />
                  <span>
                    <strong className="block text-sm text-foreground">
                      {schedule.dayOfWeekName}
                    </strong>
                    <span className="text-sm text-muted-foreground">
                      {schedule.startTime} – {schedule.endTime}
                    </span>
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}

interface MetricCardProps {
  children?: ReactNode;
  description: string;
  label: string;
  tone?: "default" | "warning";
  value: string;
}

function MetricCard({
  children,
  description,
  label,
  tone = "default",
  value,
}: MetricCardProps) {
  return (
    <article
      className={`min-h-36 rounded-[14px] border p-5 shadow-control ${tone === "warning" ? "border-warning/30 bg-warning-background" : "border-input bg-app-surface"}`}
      data-slot="class-subject-metric"
    >
      <p className="text-sm font-bold text-muted-foreground">{label}</p>
      <strong
        className={`font-display mt-4 block text-2xl font-extrabold ${tone === "warning" ? "text-warning" : "text-foreground"}`}
      >
        {value}
      </strong>
      {children}
      <p className="mt-2 text-xs text-muted-foreground">{description}</p>
    </article>
  );
}
