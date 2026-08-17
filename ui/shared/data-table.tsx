"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import type { ReactNode } from "react";

import { usePagination } from "@/core/hooks/use-pagination";
import type { PaginationMeta } from "@/interfaces/pagination";
import { Button } from "@/ui/atoms/button";

export interface DataTableColumn<T> {
  cell: (item: T) => ReactNode;
  className?: string;
  header: string;
}

interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  data: T[];
  emptyMessage: string;
  getRowKey: (item: T) => string | number;
  meta: PaginationMeta;
}

export function DataTable<T>({
  columns,
  data,
  emptyMessage,
  getRowKey,
  meta,
}: DataTableProps<T>) {
  const {
    currentPage,
    goToPage,
    hasNextPage,
    hasPreviousPage,
    pageCount,
    pages,
  } = usePagination(meta);

  return (
    <div data-slot="data-table">
      <div className="overflow-x-auto">
        <table className="w-full min-w-110 text-left text-sm">
          <thead className="bg-background text-xs uppercase tracking-wide text-muted-foreground">
            <tr>
              {columns.map((column) => (
                <th className="px-5 py-3 font-bold" key={column.header}>
                  {column.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {data.length === 0 ? (
              <tr>
                <td
                  className="px-5 py-8 text-muted-foreground"
                  colSpan={columns.length}
                >
                  {emptyMessage}
                </td>
              </tr>
            ) : (
              data.map((item) => (
                <tr className="border-t border-input" key={getRowKey(item)}>
                  {columns.map((column) => (
                    <td className={column.className} key={column.header}>
                      {column.cell(item)}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <footer className="flex flex-col gap-4 border-t border-input px-5 py-4 text-sm text-muted-foreground sm:flex-row sm:items-center sm:justify-between">
        <span>
          Mostrando {data.length} de {meta.itemCount} itens
        </span>
        <nav aria-label="Paginação" className="flex items-center gap-2">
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
              <span aria-hidden="true" key={`elipsis-${String(index)}`}>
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
          <span className="whitespace-nowrap">
            Página {currentPage} de {pageCount}
          </span>
        </nav>
      </footer>
    </div>
  );
}
