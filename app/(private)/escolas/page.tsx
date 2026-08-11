import { listSchoolsAction } from "@/actions/schools/list-schools.action";
import type { PaginationPageParams } from "@/core/interfaces/pagination";
import { SchoolsPage } from "./components/schools-page";

interface SchoolsProps {
  searchParams: Promise<(PaginationPageParams & { name?: string }) | undefined>;
}

export default async function Schools({ searchParams }: SchoolsProps) {
  const params = await searchParams;
  const page = params?.page ?? 1;
  const take = params?.take ?? "10";
  const order = params?.order ?? "DESC";
  const name = params?.name ?? "";

  const schools = await listSchoolsAction({
    name,
    page,
    take,
    order: order,
  });

  return (
    <SchoolsPage
      initialMeta={schools.meta}
      initialSchools={schools.data}
      initialSearch={name}
    />
  );
}
