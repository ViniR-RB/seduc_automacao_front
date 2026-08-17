# Rotas públicas e privadas

Voltar ao [índice](./index.md).

1. Classifique a rota antes de implementá-la.
2. Rotas públicas ficam em `app/(public)/`; elas não exigem sessão para serem
   acessadas.
3. Rotas privadas ficam em `app/(private)/` e devem ter proteção definitiva no
   layout do grupo, com autenticação e autorização no servidor.
4. Inclua toda nova URL privada no `matcher` de `proxy.ts`. O proxy é uma
   proteção otimista; ele não substitui a validação no layout privado. As
   Server Actions usam `apiHttpClient.auth`, cujo interceptor encaminha o token
   ao backend para autenticação e autorização.
5. `app/api` é reservado exclusivamente ao NextAuth. Não crie Route Handlers
   para proxy/BFF.

Exemplo de página privada:

```text
app/(private)/turmas/
├── components/
│   ├── class-list.tsx
│   └── create-class-dialog.tsx
└── page.tsx
```
