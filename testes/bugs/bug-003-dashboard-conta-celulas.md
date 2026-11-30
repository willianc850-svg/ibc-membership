## BUG REPORT

**Título**
Card "PGMs ativos" conta a tabela celulas, não os PGMs

**Descrição**
O dashboard mostra 1 em "PGMs ativos" enquanto a tela /pgm lista 0 cadastrados. A contagem lê a tabela `celulas`. A listagem de PGMs lê a tabela `pgm`.

**Passos para Reproduzir**
1. Entrar em http://localhost:3000 com um SUPER_ADMIN.
2. Abrir /dashboard e ler o card PGMs ativos.
3. Abrir /pgm e ler "Pequenos Grupos Multiplicadores".

**Resultado Esperado**
O número do card é a quantidade de registros da tabela `pgm`.

**Resultado Obtido**
O card mostrou 1 e /pgm mostrou "0 cadastrados" e "Nenhum PGM cadastrado", antes de criar o PGM de teste. Em `src/app/(dashboard)/dashboard/page.tsx` a consulta é `supabase.from('celulas').select('*', { count: 'exact', head: true })`, e o rótulo do card é "PGMs ativos".

**Evidências**
`testes/plano-de-testes-ibc/casos-de-teste/evidencias/bug-contagem-de-pgms-no-painel.png` e `evidencias/ct-060-cards-de-resumo.png`. Observado durante o CT-060.

**Ambientes**
localhost http://localhost:3000. Sessão willianc850@gmail.com.

**Observações Adicionais**
Os cards de membros (55, 35 ativos, 0 visitantes, 0 afastados) bateram com a lista naquele momento. O defeito é só o card de PGMs. Depois da execução foi criado o PGM descartável "CT PGM", então /pgm passou a ter 1 registro.
