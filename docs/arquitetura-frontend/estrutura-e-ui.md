# Estrutura e UI

Voltar ao [índice](./index.md).

```text
app/
├── (public)/                  # Rotas acessíveis sem autenticação
│   ├── components/             # Componentes exclusivos das páginas públicas
│   └── page.tsx
├── (private)/                 # Rotas que exigem sessão e autorização
│   ├── layout.tsx              # Proteção definitiva no servidor e shell privado
│   └── escolas/
│       ├── components/         # Componentes exclusivos da página de escolas
│       └── page.tsx
├── api/auth/[...nextauth]/     # Única API Route permitida
├── layout.tsx                  # Layout raiz
└── globals.css

core/
├── actions/<dominio>/          # Server Actions, uma responsabilidade por arquivo
├── config/                     # Configurações da aplicação e integrações
├── exceptions/                 # Exceções de domínio/infraestrutura
├── hooks/                      # Hooks reutilizáveis de estado e navegação
├── interfaces/                 # Contratos reutilizáveis, como Pagination<T>
├── layouts/                    # Shells compartilhados das áreas pública e privada
├── lib/                        # Utilitários e schemas compartilhados
├── schemas/<dominio>/          # Schemas Zod e tipos inferidos
└── types/                      # Tipos técnicos e declarações globais

ui/
├── atoms/                      # Elementos visuais indivisíveis e reutilizáveis
├── molecules/                  # Composições reutilizáveis de atoms
└── shared/                     # Componentes compartilhados entre áreas, como Sidebar
```

Crie `components/` dentro da pasta de uma página somente para componentes que
pertencem àquela página. Componentes com uso transversal devem ir para `ui/`:
um `atom` não depende de outro componente de UI; uma `molecule` compõe atoms;
componentes compartilhados entre áreas ou layouts ficam em `ui/shared/`.
Não crie uma pasta global `components/` como destino padrão.

Os shells estruturais das áreas pública e privada ficam em `core/layouts/`.
O layout de rota em `app/` mantém responsabilidades do Next.js, como proteção
de sessão e metadados, e compõe o shell correspondente. A `Sidebar` é um
componente de `ui/shared/` utilizado pelo layout privado.

Os atoms iniciais são `Button`, `Input`, `Label` e `Modal`, em `ui/atoms/`.
Todo novo atom deve expor tipos estritos baseados no elemento HTML, usar os
tokens do tema, declarar `data-slot` no elemento raiz e receber `className`
para ajustes locais. Para componentes com variantes, use `tailwind-variants` e
componha classes com `tailwind-merge`. Interações complexas e acessíveis, como
modais, devem usar primitivas do Base UI.

## O que pertence a `ui/`

- `ui/atoms/`: controles visuais básicos e independentes, como `Button`,
  `Input`, `Label` e `Modal`.
- `ui/molecules/`: composições reutilizáveis de atoms.
- `ui/shared/`: componentes usados por mais de uma área ou layout. Inclui
  `Brand`, `Sidebar`, `DataTable` e `Snackbar`.

`DataTable<T>` recebe os dados, colunas tipadas, uma chave por linha e
`PaginationMeta`. Ele renderiza a tabela, o estado vazio e os controles de
paginação; a navegação é fornecida pelo hook `usePagination` em `core/hooks/`.

`SnackbarProvider` deve envolver a aplicação no layout raiz. Componentes
client-side usam `useSnackbar` para emitir mensagens `info`, `warning` ou
`error`. O snackbar usa uma camada acima dos modais para que as mensagens
permaneçam visíveis durante interações em diálogos.
