# Avisos antes de rodar a collection

Importe `ibc-api.postman_collection.json`. O environment que você já preencheu continua valendo. A collection não traz senha, token nem cookie.

## Rotas Next

`/api/admin` e `/api/cadastro/pendentes` leem o cookie `sb-<ref>-auth-token`. O Bearer `{{access_token}}` não autentica.

Sem cookie, 401 `{ "error": "Não autenticado" }` é o resultado certo. Para 200, copie o cookie (e os pedaços `.0` e `.1`, se existirem) do Chrome depois do login na homologação.

## O que não entra ou não deve ir no runner

- `POST /api/gerar-ata` não existe mais no código. A collection não tem esse request.
- `POST /api/admin`, reenviar convite e aprovar/recusar pendente disparam e-mail real ou apagam um cadastro. Eles abortam até você criar `rodar_convite` = `sim` no environment.
- `diretoria@teste.com`, `tesoureiro@teste.com` e `usuario@teste.com` não estavam no banco consultado. A pasta `04-authz` testa o papel do environment atual.

## Banco

- `GET pastas_documentos` avisa se a tabela não está no schema cache. Rode `docs/migrations-pastas-documentos.sql` neste Supabase.
- `POST documentos` grava a linha com `storage_path`, sem arquivo no bucket. Abrir na tela falha. O DELETE seguinte apaga a linha.
- Reunião exige `titulo`, `tipo` e `data_reuniao`. Lançamento exige `descricao`, `data`, `valor`, `tipo`, `categoria` e `criado_por`. Se o banco recusar, o 400 cita a coluna.
- GET do PostgREST sem permissão costuma ser 200 com `[]`, não 403.
