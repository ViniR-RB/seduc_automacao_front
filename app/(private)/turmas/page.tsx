import { listClassroomsAction } from "@/actions/classrooms/list-classrooms.action";
import type { PaginationPageParams } from "@/interfaces/pagination";

import { ClassroomsPage } from "./components/classrooms-page";

interface ClassroomsProps {
  searchParams: Promise<
    (PaginationPageParams & { name?: string; schoolId?: string }) | undefined
  >;
}

export default async function Classrooms({ searchParams }: ClassroomsProps) {
  const params = await searchParams;
  const classrooms = await listClassroomsAction({
    name: params?.name,
    order: params?.order ?? "DESC",
    page: params?.page ?? 1,
    schoolId: params?.schoolId,
    take: params?.take ?? "10",
  });

  return (
    <ClassroomsPage
      initialClassrooms={classrooms.data}
      initialMeta={classrooms.meta}
      initialSchoolId={params?.schoolId ?? ""}
    />
  );
}
