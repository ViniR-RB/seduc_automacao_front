# Tratamento de erros

Voltar ao [índice](./index.md).

## Leituras e renderização server-side

Actions de leitura, como listagens e buscas executadas por `page.tsx`, não
devem capturar erros para convertê-los em `ActionResult`. Deixe a exceção
propagar: o `app/global-error.tsx` é responsável por exibir a falha inesperada
da aplicação e oferecer nova tentativa.

Não envolva uma leitura server-side em `try/catch` apenas para renderizar uma
mensagem local. Trate explicitamente apenas estados esperados, como uma lista
vazia, que não são erros.

## Mutações

Criação, edição e exclusão podem falhar por motivos esperados de negócio ou
validação. Essas Server Actions devem retornar `ActionResult<T>` e a interface
que dispara a mutação deve mostrar o feedback adequado ao usuário, como erros
de campo, conflito ou mensagem de falha.

Para mensagens de erro gerais retornadas em `message`, prefira o snackbar
global disparado por `useSnackbar` no componente client-side. Mantenha mensagens
de campo, como validação ou conflito em um identificador específico, próximas
ao campo correspondente.

## Tratamento no client-side

O componente client-side que dispara uma mutação deve usar o hook
`useSnackbar` para comunicar erros gerais. Desestruture a função correspondente
ao tipo da mensagem (`error`, `warning` ou `info`) e chame-a com o `message`
retornado pela action.

```tsx
"use client";

import { useSnackbar } from "@/ui/shared/snackbar";

function CreateSchoolForm() {
  const { error: showError } = useSnackbar();

  async function submit(input: SchoolPayload) {
    try {
      const result = await createSchoolAction(input);

      if (!result.success) {
        if (result.status === 409) {
          // Use setError para associar o conflito ao campo correspondente.
          setError("idExternal", { message: "Este ID externo já existe." });
        } else {
          showError(result.message);
        }
        return;
      }

      // Atualize a rota ou o estado após a mutação bem-sucedida.
    } catch {
      showError("Não foi possível concluir a operação. Tente novamente.");
    }
  }
}
```

Não renderize um alerta genérico fixo no formulário para mensagens retornadas
em `message`. Use o snackbar. O `try/catch` no client-side é apenas um fallback
para exceções inesperadas; falhas esperadas devem ser representadas pelo retorno
da Server Action.

Após uma mutação bem-sucedida, chame `updateTag` para invalidar os dados
afetados e atualize a rota quando necessário. Exceções realmente inesperadas
durante a mutação continuam sendo capturadas pelo error boundary mais próximo.
