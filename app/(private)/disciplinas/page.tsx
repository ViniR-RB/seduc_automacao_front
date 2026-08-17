import { listClassSubjectsAction } from "@/actions/class-subjects/list-class-subjects.action";
import type { PaginationPageParams } from "@/interfaces/pagination";

import { SubjectsPage } from "./components/subjects-page";

interface SubjectsProps {
  searchParams: Promise<
    | (PaginationPageParams & { academicYearId?: string; schoolId?: string })
    | undefined
  >;
}

export default async function Subjects({ searchParams }: SubjectsProps) {
  const params = await searchParams;
  const classSubjects = await listClassSubjectsAction({
    academicYearId: params?.academicYearId,
    order: params?.order ?? "ASC",
    page: params?.page ?? 1,
    schoolId: params?.schoolId,
    take: params?.take ?? "10",
  });

  return (
    <SubjectsPage
      initialClassSubjects={classSubjects.data}
      initialAcademicYearId={params?.academicYearId ?? ""}
      initialMeta={classSubjects.meta}
      initialSchoolId={params?.schoolId ?? ""}
    />
  );
}
