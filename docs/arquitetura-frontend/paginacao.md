# Paginação

Voltar ao [índice](./index.md).

Toda resposta de lista paginada deve usar `Pagination<T>` de
`@/interfaces/pagination`, inclusive os metadados `PaginationMeta`. Para
consultas, componha o filtro específico do domínio com `PaginationQuery`; não
duplique a estrutura de paginação em cada feature.

Para listas com navegação por URL, use `usePagination` de `@/core/hooks`. O
hook usa `useRouter`, `usePathname` e `useSearchParams` do Next para preservar
os filtros e atualizar o parâmetro `page`. A página server-side lê os
parâmetros e busca a página correta antes de renderizar.

## Parâmetros no Server Component

Páginas que exibem uma lista devem receber `searchParams` como `Promise` e
aguardá-lo antes de chamar a action. Use `PaginationPageParams` para os
parâmetros compartilhados e estenda o tipo apenas com os filtros específicos
do domínio. A página de Escolas é a referência:

```tsx
import type { PaginationPageParams } from "@/interfaces/pagination";

interface SchoolsProps {
  searchParams: Promise<
    (PaginationPageParams & { name?: string }) | undefined
  >;
}

export default async function Schools({ searchParams }: SchoolsProps) {
  const params = await searchParams;
  const page = params?.page ?? 1;
  const take = params?.take ?? "10";
  const order = params?.order ?? "DESC";
  const name = params?.name ?? "";

  const schools = await listSchoolsAction({ name, page, take, order });

  return (
    <SchoolsPage
      initialMeta={schools.meta}
      initialSchools={schools.data}
      initialSearch={name}
    />
  );
}
```

Defina defaults na página, para que a rota sem query string seja válida. O hook
de paginação atualiza esses mesmos parâmetros na URL; a próxima renderização
server-side recebe os valores e busca o resultado correspondente.

Use `DataTable<T>` de `@/ui/shared/data-table` para tabelas paginadas. Ele
recebe `PaginationMeta`, mostra o total de itens e renderiza os botões de
navegação; para muitos resultados, exibe apenas páginas próximas da atual,
mais a primeira e a última, com elipses entre intervalos omitidos.
