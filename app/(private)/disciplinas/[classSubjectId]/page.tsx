import { notFound } from "next/navigation";

import { getClassSubjectPublicationsSummaryAction } from "@/actions/class-subject-publications/get-class-subject-publications-summary.action";
import { listClassSubjectPublicationsAction } from "@/actions/class-subject-publications/list-class-subject-publications.action";
import { listClassSubjectsAction } from "@/actions/class-subjects/list-class-subjects.action";
import { classSubjectIdSchema } from "@/schemas/class-subjects/class-subject.schema";

import { ClassSubjectDetailsPage } from "./components/class-subject-details-page";

interface ClassSubjectDetailsProps {
  params: Promise<{ classSubjectId: string }>;
  searchParams: Promise<
    | {
        academicYearId?: string;
        classroomId?: string;
        schoolId?: string;
        schoolName?: string;
        subjectId?: string;
      }
    | undefined
  >;
}

export default async function ClassSubjectDetails({
  params,
  searchParams,
}: ClassSubjectDetailsProps) {
  const [{ classSubjectId }, query] = await Promise.all([params, searchParams]);
  const parsedClassSubjectId = classSubjectIdSchema.safeParse(classSubjectId);

  if (!parsedClassSubjectId.success) notFound();

  const classSubjects = await listClassSubjectsAction({
    academicYearId: query?.academicYearId,
    classroomId: query?.classroomId,
    order: "ASC",
    page: 1,
    schoolId: query?.schoolId,
    subjectId: query?.subjectId,
    take: "50",
  });
  const classSubject = classSubjects.data.find(
    (item) => item.id === parsedClassSubjectId.data,
  );

  if (!classSubject) notFound();

  const [publications, summary] = await Promise.all([
    listClassSubjectPublicationsAction(classSubject.id),
    getClassSubjectPublicationsSummaryAction(classSubject.id),
  ]);

  const backParams = new URLSearchParams();
  if (query?.academicYearId) {
    backParams.set("academicYearId", query.academicYearId);
  }
  if (query?.schoolId) backParams.set("schoolId", query.schoolId);
  const backHref = backParams.size
    ? `/disciplinas?${backParams}`
    : "/disciplinas";

  return (
    <ClassSubjectDetailsPage
      backHref={backHref}
      classSubject={classSubject}
      publications={publications}
      schoolName={query?.schoolName}
      summary={summary}
    />
  );
}
