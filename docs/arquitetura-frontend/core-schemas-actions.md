# Core, schemas e ações

Voltar ao [índice](./index.md).

## Aliases

Use aliases, nunca cadeias extensas de caminhos relativos.

| Alias | Destino |
| --- | --- |
| `@/app/*` | `app/*` |
| `@/actions/*` | `core/actions/*` |
| `@/config/*` | `core/config/*` |
| `@/core/*` | `core/*` |
| `@/exceptions/*` | `core/exceptions/*` |
| `@/interfaces/*` | `core/interfaces/*` |
| `@/lib/*` | `core/lib/*` |
| `@/schemas/*` | `core/schemas/*` |
| `@/types/*` | `core/types/*` |
| `@/ui/*` | `ui/*` |

Prefira os aliases específicos (`@/actions`, `@/schemas`, `@/interfaces` e
`@/ui`) em vez de `@/core` quando houver um correspondente.

## Schemas, tipos e formulários

Schemas Zod em `core/schemas/<dominio>/` são a fonte de verdade dos contratos
que chegam da API e dos dados de formulários. Exporte o schema e infira seus
tipos com `z.infer`.

```ts
export const schoolPayloadSchema = z.object({
  idExternal: z.number().int().positive(),
  name: z.string().trim().min(1),
});

export type SchoolPayload = z.infer<typeof schoolPayloadSchema>;
```

Formulários client-side devem usar `react-hook-form` com o resolver de Zod e o
tipo inferido do schema. A action recebe o valor já tipado: não faça novo parse
para convertê-lo a uma interface dentro da action.

Quando for necessário confirmar APIs, opções ou comportamentos de
`react-hook-form`, `@hookform/resolvers` ou `zod`, consulte a documentação
atual pelo Context7 antes de implementar.

## Server Actions, cache e HTTP

- Localização: `core/actions/<dominio>/<verbo>-<recurso>.action.ts`.
- Todo arquivo de action inicia com `"use server"`.
- Uma action executa somente uma responsabilidade, como listar, criar, editar
  ou remover; não reúna operações distintas no mesmo arquivo.
- Actions autenticadas usam exclusivamente `apiHttpClient.auth`; não verificam
  token, sessão ou role diretamente. O `auth.interceptor` recupera o token de
  acesso automaticamente no servidor e inclui o header `Authorization`, e o
  backend aplica a autorização. Use `apiHttpClient.unauth` somente quando a
  requisição não deve ser autenticada.
- Após uma mutação bem-sucedida, a action deve chamar `updateTag` de
  `next/cache` para invalidar os dados afetados. Use a tag literal do domínio,
  como `"schools"`, garantindo que o usuário leia imediatamente os próprios
  dados atualizados.
- Para criação, edição e exclusão, reutilize `ActionResult<T>` e converta erros
  conhecidos com `failureFrom`. Consulte o guia de
  [tratamento de erros](./error-handling.md) para leituras server-side.
- Exceções da aplicação ficam em `core/exceptions/`; não espalhe classes de
  erro por features ou componentes.
