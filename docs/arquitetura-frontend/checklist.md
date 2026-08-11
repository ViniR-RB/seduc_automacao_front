# Checklist para uma nova feature

Voltar ao [índice](./index.md).

- [ ] A rota foi classificada como pública ou privada e colocada no grupo certo?
- [ ] Uma rota privada foi adicionada ao `proxy.ts` e continua protegida no
      servidor?
- [ ] Componentes exclusivos estão na pasta `components/` da página?
- [ ] Componentes reutilizáveis foram avaliados para `ui/atoms`, `ui/molecules`
      ou `ui/shared`?
- [ ] O shell público ou privado foi criado/reutilizado em `core/layouts/` e o
      layout de rota preserva as responsabilidades do Next.js?
- [ ] Schema e tipos `z.infer` estão em `core/schemas/<dominio>`?
- [ ] Formulários usam React Hook Form e Zod?
- [ ] Cada Server Action tem uma única responsabilidade, valida acesso no
      servidor e usa o cliente HTTP adequado?
- [ ] Uma mutação bem-sucedida atualiza as tags dos dados afetados com
      `updateTag`?
- [ ] Listagens paginadas usam `Pagination<T>`?
