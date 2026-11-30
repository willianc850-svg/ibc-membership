## BUG REPORT

**Título**
Filtro de status do relatório não lista todos os status que aparecem na tabela

**Descrição**
Em Relatórios, o filtro Status oferece Todos, Membro Ativo, Visitante, Congregado, Afastado e Transferido. A tabela mostra também Líder de Ministério, Diretoria e linhas sem status. Esses valores não podem ser escolhidos no filtro.

**Passos para Reproduzir**

1. Entrar em http://localhost:3000 com um SUPER_ADMIN.
2. Abrir /relatorios.
3. Abrir Filtros e ler as opções de Status.
4. Comparar com a coluna Status da tabela, onde há Líder de Ministério e Diretoria.

**Resultado Esperado**
O filtro oferece os status que existem nos membros, inclusive Líder de Ministério e Diretoria.

**Resultado Obtido**
O filtro não tem Líder de Ministério nem Diretoria. Membro Ativo sozinho reduz a lista de 56 para 36, o mesmo número do card "Membros ativos" do dashboard, e deixa de fora os líderes. Na lista de membros, o filtro de status inclui Líder de Ministério.

**Evidências**
`testes/plano-de-testes-ibc/casos-de-teste/evidencias/ct-068-tabela-do-relatorio.png` mostra Líder de Ministério na tabela. CT-069.

**Ambientes**
localhost http://localhost:3000. Sessão willianc850@gmail.com.

**Observações Adicionais**
Os filtros que existem funcionam: Membro Ativo (36), Feminino junto com Membro Ativo (23), Ensino Médio Completo (13), Ipatinga junto com os dois anteriores (14), Tem filhos Sim (10), Integração Concluiu (26), Autorização Autorizou (40), Batizados (11). Limpar filtros volta para 56 de 56.
