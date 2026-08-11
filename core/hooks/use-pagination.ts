"use client";

import { usePathname, useRouter, useSearchParams } from "next/navigation";

import type { PaginationMeta } from "@/interfaces/pagination";

type PaginationItem = number | "ellipsis";

function getPaginationItems(
  currentPage: number,
  pageCount: number,
): PaginationItem[] {
  if (pageCount <= 7) {
    return Array.from({ length: pageCount }, (_, index) => index + 1);
  }

  const pages = new Set([
    1,
    pageCount,
    currentPage - 1,
    currentPage,
    currentPage + 1,
  ]);
  const sortedPages = [...pages]
    .filter((page) => page >= 1 && page <= pageCount)
    .sort((first, second) => first - second);

  return sortedPages.flatMap((page, index) => {
    const previousPage = sortedPages[index - 1];
    return previousPage && page - previousPage > 1
      ? ["ellipsis", page]
      : [page];
  });
}

export function usePagination(meta: PaginationMeta) {
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const pageCount = Math.max(meta.pageCount, 1);

  function goToPage(page: number) {
    const nextPage = Math.min(Math.max(page, 1), pageCount);
    if (nextPage === meta.page) return;

    const params = new URLSearchParams(searchParams.toString());
    params.set("page", String(nextPage));
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  }

  return {
    currentPage: meta.page,
    goToPage,
    hasNextPage: meta.hasNextPage,
    hasPreviousPage: meta.hasPreviousPage,
    pageCount,
    pages: getPaginationItems(meta.page, pageCount),
  };
}
