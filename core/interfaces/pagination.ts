export interface PaginationMeta {
  page: number;
  take: number;
  itemCount: number;
  pageCount: number;
  hasPreviousPage: boolean;
  hasNextPage: boolean;
}

/** Resposta paginada reutilizável para qualquer domínio da aplicação. */
export interface Pagination<T> {
  data: T[];
  meta: PaginationMeta;
}

export type PaginationPageParams = {
  page?: number;
  take?: "10" | "20" | "50";
  order?: "ASC" | "DESC";
};

export type PaginationQuery = {
  page: number;
  take: "10" | "20" | "50";
  order: "ASC" | "DESC";
};
