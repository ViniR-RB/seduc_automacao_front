<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

## Convenções do projeto

### Gerenciamento de pacotes

O gerenciador de pacotes do projeto é o **pnpm**. Use comandos `pnpm` para
instalar dependências, executar scripts e validar o projeto (por exemplo,
`pnpm add`, `pnpm install`, `pnpm run check` e `pnpm exec`). Não use `npm` ou
outro gerenciador, para manter o `pnpm-lock.yaml` como fonte de verdade.

Antes de implementar, consulte o [índice da arquitetura](docs/arquitetura-frontend/index.md)
e abra somente os guias aplicáveis à mudança. Ele define a estrutura de
diretórios, a decisão entre rotas públicas e privadas, o uso de componentes
locais e de `ui/`, aliases, schemas, formulários, actions e paginação. Ao criar
ou alterar uma página, siga o checklist correspondente.

- Para operações do frontend que dependem do backend, use **Server Actions**.
- Organize as actions por domínio em `core/actions/` (por exemplo,
  `core/actions/schools/list-schools.action.ts`), sempre com a diretiva
  `"use server"`. Mantenha uma action por responsabilidade (busca, criação,
  edição etc.).
- Organize schemas por domínio em `core/schemas/` (por exemplo,
  `core/schemas/schools/school.schema.ts`) e infira os tipos com `z.infer`.
- Use os aliases específicos definidos em `tsconfig.json`, como `@/actions/*`,
  `@/schemas/*`, `@/interfaces/*` e `@/ui/*`, em vez de caminhos relativos
  extensos.
- Formulários devem usar `react-hook-form` integrado a schemas Zod. Actions
  recebem dados já tipados e não devem fazer parse de Zod apenas para convertê-los
  a interfaces. Se houver dúvida sobre React Hook Form, resolvers ou Zod,
  consulte o Context7 antes da implementação.
- Para paginação, reutilize `Pagination<T>` e `PaginationQuery` de
  `@/interfaces/pagination`.
- Classes de exceção da aplicação ficam em `core/exceptions/`.
- Componentes visuais transversais pertencem a `ui/atoms` ou `ui/molecules`.
  Reutilize os atoms `Button`, `Input`, `Label` e `Modal`; novos atoms devem
  usar tokens do tema, `data-slot`, tipos estritos e variantes com
  `tailwind-variants` quando aplicável. Para interações acessíveis complexas,
  prefira as primitivas do Base UI.
- Não crie Route Handlers em `app/api` para atuar como proxy/BFF. Essa pasta fica
  reservada ao endpoint do NextAuth (`app/api/auth/[...nextauth]/route.ts`).
- As Server Actions autenticadas não devem verificar token, sessão ou role
  diretamente. Use exclusivamente `apiHttpClient.auth`: o `auth.interceptor`
  recupera e envia o token automaticamente, e o backend aplica a autorização.
  O `proxy.ts` e o layout privado continuam protegendo a navegação da interface.
- Após uma mutação bem-sucedida em uma Server Action, invalide as tags dos
  dados afetados com `updateTag` de `next/cache`, para garantir
  read-your-own-writes. Use a tag literal do domínio, como `"schools"`.
- Em toda Server Action autenticada, use exclusivamente `apiHttpClient.auth`.
  O `auth.interceptor` recupera automaticamente o token de acesso no servidor
  e inclui o header `Authorization`; não recupere nem envie esse token
  manualmente. Use `.unauth` somente quando a requisição não deve ser
  autenticada.
- Para ícones de interface, use `lucide-react`. Não use caracteres Unicode ou
  SVGs desenhados manualmente como ícones; defina `aria-hidden="true"` para
  ícones decorativos e um rótulo acessível (`aria-label`) para botões compostos
  apenas por ícone.
- Para mensagens gerais de erro retornadas em `message`, prefira o snackbar
  global disparado por `useSnackbar` no client-side. Mantenha erros de campo
  junto ao respectivo campo do formulário.
