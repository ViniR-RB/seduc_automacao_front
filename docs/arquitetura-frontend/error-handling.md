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

Após uma mutação bem-sucedida, chame `updateTag` para invalidar os dados
afetados e atualize a rota quando necessário. Exceções realmente inesperadas
durante a mutação continuam sendo capturadas pelo error boundary mais próximo.
