# Plano de Testes — IBC Membership

## Objetivo

Garantir o funcionamento correto das funcionalidades principais do sistema de gestão de membros IBC Membership, assegurando que os fluxos críticos operem conforme esperado, que as regras de negócio sejam respeitadas e que o controle de acesso por níveis de permissão funcione corretamente.

---

## Escopo dos Testes

### Funcionalidades testadas

- Autenticação (login e logout)
- Gestão de membros (cadastro, visualização, edição e exclusão)
- Busca automática de CEP
- Gestão de PGMs (Pequenos Grupos Multiplicadores)
- Gestão de ministérios e funções
- Registro de reuniões e geração de ATA
- Dashboard e gráficos demográficos
- Relatórios e exportação para Excel
- Controle de acesso por níveis de permissão (SUPER_ADMIN, ADMIN, USER)
- Configurações de conta (alteração de e-mail e senha)
- Gestão de usuários do sistema

### Funcionalidades não testadas

- Infraestrutura e servidores (Supabase, Vercel)
- Integração com WhatsApp (link externo)
- Segurança avançada (pentest, análise de vulnerabilidades)
- Performance sob alta carga

---

## Tipos de Testes

- **Funcional** — validação dos fluxos e comportamentos esperados
- **Exploratório** — navegação livre para identificar comportamentos inesperados
- **Regressão** — verificação de que novas alterações não quebram funcionalidades existentes
- **Controle de acesso** — validação das permissões por nível de usuário
- **Responsividade** — comportamento em desktop e mobile
- **Validação de formulários** — campos obrigatórios, máscaras e integrações

---

## Critérios de Sucesso

- Todos os fluxos críticos funcionando (login, cadastro, edição)
- Nenhum bug crítico em aberto
- Controle de acesso respeitado para todos os níveis
- Exportação de relatório gerando arquivo válido
- Dashboard exibindo dados corretos
- Geração de ATA retornando texto coerente com os dados da reunião

---

## Ambiente

- **Sistema:** Windows 11 64-bit
- **Browser:** Opera GX — Chromium 146
- **URL de produção:** [ibc-membership.vercel.app](https://ibc-membership.vercel.app)
- **URL de execução (CT-016 em diante):** http://localhost:3000
- **URL local:** http://localhost:3000
- **Banco de dados:** Supabase (PostgreSQL)
- **Framework:** Next.js 16

---

## Sumário de Casos de Teste

### Autenticação
- [CT-001 - Login com credenciais válidas](#ct-001---login-com-credenciais-válidas)
- [Login com e-mail inválido](#ct-002---login-com-e-mail-inválido)
- [Login com senha incorreta](#ct-003---login-com-senha-incorreta)
- [Login com campos vazios](#ct-004---login-com-campos-vazios)
- [Redirecionamento para login ao acessar rota protegida sem sessão](#ct-005---redirecionamento-para-login-ao-acessar-rota-protegida-sem-sessão)
- [Logout e invalidação da sessão](#ct-006---logout-e-invalidação-da-sessão)

### Gestão de Membros
**Cadastro**
- [Cadastro com apenas nome (campo mínimo obrigatório)](#ct-007---cadastro-com-apenas-nome-campo-mínimo-obrigatório)
- [Tentativa de salvar sem preencher o nome](#ct-008---tentativa-de-salvar-sem-preencher-o-nome)
- [Cadastro com todos os campos preenchidos (5 abas)](#ct-009---cadastro-com-todos-os-campos-preenchidos-5-abas)
- [Navegação entre abas sem perder dados preenchidos](#ct-010---navegação-entre-abas-sem-perder-dados-preenchidos)
- [Busca automática de endereço ao digitar CEP válido](#ct-011---busca-automática-de-endereço-ao-digitar-cep-válido)
- [Opção "não lembro o dia e mês" na data de admissão](#ct-012---opção-não-lembro-o-dia-e-mês-na-data-de-admissão)
- [Upload de foto de perfil](#ct-013---upload-de-foto-de-perfil)

**Listagem**
- [Exibição de todos os membros cadastrados](#ct-014---exibição-de-todos-os-membros-cadastrados)
- [CT-015 - Busca por nome](#ct-015---busca-por-nome)
- [CT-016 - Busca por telefone](#ct-016---busca-por-telefone)
- [CT-017 - Filtro por status de membresia](#ct-017---filtro-por-status-de-membresia)
- [CT-018 - Exibição do bairro na coluna da tabela](#ct-018---exibição-do-bairro-na-coluna-da-tabela)

**Visualização**
- [CT-019 - Perfil completo com todas as seções visíveis](#ct-019---perfil-completo-com-todas-as-seções-visíveis)
- [CT-020 - Foto de perfil exibida corretamente](#ct-020---foto-de-perfil-exibida-corretamente)

**Edição**
- [CT-021 - Campos carregam com dados atuais do membro](#ct-021---campos-carregam-com-dados-atuais-do-membro)
- [CT-022 - Atualização de dados reflete imediatamente no perfil](#ct-022---atualização-de-dados-reflete-imediatamente-no-perfil)
- [CT-023 - Campos vazios salvos como traço no perfil](#ct-023---campos-vazios-salvos-como-traço-no-perfil)
- [CT-024 - Troca de foto de perfil](#ct-024---troca-de-foto-de-perfil)

**Exclusão**
- [CT-025 - Modal de confirmação antes de excluir](#ct-025---modal-de-confirmação-antes-de-excluir)
- [CT-026 - Membro removido da lista após confirmação](#ct-026---membro-removido-da-lista-após-confirmação)
- [CT-027 - Cancelamento não exclui o membro](#ct-027---cancelamento-não-exclui-o-membro)

### PGMs — Pequenos Grupos Multiplicadores
- [CT-028 - Criar PGM](#ct-028---criar-pgm)
- [CT-029 - Editar PGM](#ct-029---editar-pgm)
- [CT-030 - Excluir PGM com confirmação](#ct-030---excluir-pgm-com-confirmação)
- [CT-031 - Adicionar membro a um PGM](#ct-031---adicionar-membro-a-um-pgm)
- [CT-032 - Remover membro do PGM](#ct-032---remover-membro-do-pgm)
- [CT-033 - Contador de membros do PGM](#ct-033---contador-de-membros-do-pgm)
- [CT-034 - Líder no card do PGM](#ct-034---líder-no-card-do-pgm)

### Ministérios
- [CT-035 - Criar ministério](#ct-035---criar-ministério)
- [CT-036 - Editar ministério](#ct-036---editar-ministério)
- [CT-037 - Excluir ministério com confirmação](#ct-037---excluir-ministério-com-confirmação)
- [CT-038 - Adicionar membro com função](#ct-038---adicionar-membro-com-função)
- [CT-039 - Tag colorida de função](#ct-039---tag-colorida-de-função)
- [CT-040 - Editar função na lista](#ct-040---editar-função-na-lista)
- [CT-041 - Definir líder pela estrela](#ct-041---definir-líder-pela-estrela)
- [CT-042 - Trocar líder](#ct-042---trocar-líder)
- [CT-043 - Líder no card da listagem](#ct-043---líder-no-card-da-listagem)
- [CT-044 - Remover membro do ministério](#ct-044---remover-membro-do-ministério)

### Reuniões
- [CT-045 - Criar reunião com título e data](#ct-045---criar-reunião-com-título-e-data)
- [CT-046 - Criar reunião de ministério](#ct-046---criar-reunião-de-ministério)
- [CT-047 - Adicionar participantes](#ct-047---adicionar-participantes)
- [CT-048 - Remover participante antes de salvar](#ct-048---remover-participante-antes-de-salvar)
- [CT-049 - Filtro por tipo de reunião](#ct-049---filtro-por-tipo-de-reunião)
- [CT-050 - Filtro por intervalo de datas](#ct-050---filtro-por-intervalo-de-datas)
- [CT-051 - Registrar ATA digitada](#ct-051---registrar-ata-digitada)
- [CT-052 - Editar texto da ATA](#ct-052---editar-texto-da-ata)
- [CT-053 - ATA persiste ao recarregar](#ct-053---ata-persiste-ao-recarregar)
- [CT-054 - Download do PDF da ATA](#ct-054---download-do-pdf-da-ata)
- [CT-055 - Finalizar reunião](#ct-055---finalizar-reunião)
- [CT-056 - Confirmação de presença para status permitido](#ct-056---confirmação-de-presença-para-status-permitido)
- [CT-057 - Confirmação registra data e hora](#ct-057---confirmação-registra-data-e-hora)
- [CT-058 - Sem botão de confirmação para outro status](#ct-058---sem-botão-de-confirmação-para-outro-status)
- [CT-059 - Excluir reunião com confirmação](#ct-059---excluir-reunião-com-confirmação)

### Dashboard
- [CT-060 - Cards de resumo](#ct-060---cards-de-resumo)
- [CT-061 - Gráfico de status de membresia](#ct-061---gráfico-de-status-de-membresia)
- [CT-062 - Gráfico de gênero](#ct-062---gráfico-de-gênero)
- [CT-063 - Gráfico de faixa etária](#ct-063---gráfico-de-faixa-etária)
- [CT-064 - Gráfico de escolaridade](#ct-064---gráfico-de-escolaridade)
- [CT-065 - Gráfico de principais bairros](#ct-065---gráfico-de-principais-bairros)
- [CT-066 - Gráfico de novos membros](#ct-066---gráfico-de-novos-membros)
- [CT-067 - Gráficos sem dados](#ct-067---gráficos-sem-dados)

### Relatórios
- [CT-068 - Tabela com os membros](#ct-068---tabela-com-os-membros)
- [CT-069 - Filtro por status](#ct-069---filtro-por-status)
- [CT-070 - Filtro por gênero](#ct-070---filtro-por-gênero)
- [CT-071 - Filtro por escolaridade](#ct-071---filtro-por-escolaridade)
- [CT-072 - Filtro por cidade](#ct-072---filtro-por-cidade)
- [CT-073 - Filtro por tem filhos](#ct-073---filtro-por-tem-filhos)
- [CT-074 - Filtro por integração concluída](#ct-074---filtro-por-integração-concluída)
- [CT-075 - Filtro por autorização de imagem](#ct-075---filtro-por-autorização-de-imagem)
- [CT-076 - Filtro por batismo nas águas](#ct-076---filtro-por-batismo-nas-águas)
- [CT-077 - Múltiplos filtros combinados](#ct-077---múltiplos-filtros-combinados)
- [CT-078 - Limpar filtros](#ct-078---limpar-filtros)
- [CT-079 - Exportar Excel sem filtros](#ct-079---exportar-excel-sem-filtros)
- [CT-080 - Exportar Excel com filtros](#ct-080---exportar-excel-com-filtros)
- [CT-081 - Abas Membros e Resumo](#ct-081---abas-membros-e-resumo)

### Controle de Acesso
**SUPER_ADMIN**
- [CT-082 - Acesso às funcionalidades do Super Admin](#ct-082---acesso-às-funcionalidades-do-super-admin)
- [CT-083 - Seção Usuários do sistema](#ct-083---seção-usuários-do-sistema)
- [CT-084 - Criar, alterar role e excluir usuários](#ct-084---criar-alterar-role-e-excluir-usuários)
- [CT-085 - Excluir membros](#ct-085---excluir-membros)
- [CT-086 - Cadastrar novos membros](#ct-086---cadastrar-novos-membros)

**ADMIN**
- [CT-087 - Editar qualquer membro](#ct-087---editar-qualquer-membro)
- [CT-088 - Cadastrar novos membros](#ct-088---cadastrar-novos-membros-como-admin)
- [CT-089 - Seção de usuários limitada](#ct-089---seção-de-usuários-limitada)
- [CT-090 - Não exclui membros](#ct-090---não-exclui-membros)

**USER**
- [CT-091 - Telas permitidas ao usuário](#ct-091---telas-permitidas-ao-usuário)
- [CT-092 - Sem botão Novo membro](#ct-092---sem-botão-novo-membro)
- [CT-093 - Sem botão Excluir](#ct-093---sem-botão-excluir)
- [CT-094 - Sem Editar no registro de outro membro](#ct-094---sem-editar-no-registro-de-outro-membro)
- [CT-095 - Editar o próprio registro](#ct-095---editar-o-próprio-registro)
- [CT-096 - Sem seção de usuários](#ct-096---sem-seção-de-usuários)

### Configurações
- [CT-097 - Alterar e-mail da conta](#ct-097---alterar-e-mail-da-conta)
- [CT-098 - Alterar senha com confirmação correta](#ct-098---alterar-senha-com-confirmação-correta)
- [CT-099 - Senhas diferentes](#ct-099---senhas-diferentes)
- [CT-100 - Senha com menos de 6 caracteres](#ct-100---senha-com-menos-de-6-caracteres)
- [CT-101 - Badge do nível de acesso](#ct-101---badge-do-nível-de-acesso)
- [CT-102 - Super Admin cria usuário USER](#ct-102---super-admin-cria-usuário-user)
- [CT-103 - Super Admin cria usuário ADMIN](#ct-103---super-admin-cria-usuário-admin)
- [CT-104 - Super Admin altera a role](#ct-104---super-admin-altera-a-role)
- [CT-105 - Super Admin exclui usuário com confirmação](#ct-105---super-admin-exclui-usuário-com-confirmação)
- [CT-106 - Impedir exclusão da própria conta](#ct-106---impedir-exclusão-da-própria-conta)

### Responsividade
- [CT-107 - Menu lateral oculto abaixo de 1024px](#ct-107---menu-lateral-oculto-abaixo-de-1024px)
- [CT-108 - Botão Mais abre o menu no mobile](#ct-108---botão-mais-abre-o-menu-no-mobile)
- [CT-109 - Clique fora fecha o menu](#ct-109---clique-fora-fecha-o-menu)
- [CT-110 - Formulário de cadastro em tela estreita](#ct-110---formulário-de-cadastro-em-tela-estreita)
- [CT-111 - Tabela com rolagem horizontal](#ct-111---tabela-com-rolagem-horizontal)
- [CT-112 - Cards do dashboard empilhados](#ct-112---cards-do-dashboard-empilhados)

## 3. Casos de Teste

### Autenticação

#### CT-001 — Login com credenciais válidas
**Objetivo**
Verificar que um usuário com e-mail e senha corretos consegue autenticar-se e ser redirecionado para o dashboard do sistema.

Pré-requisitos
- Usuário cadastrado e ativo no Supabase Auth
- Sistema acessível em http://localhost:3000 ou https://ibc-membership.vercel.app
- Usuário não está logado (sessão encerrada)

**Passos**
1. Acessar a tela de login ```/login```
2. Preencher o campo e-mail com um e-mail válido cadastrado
3. Preencher o campo senha com a senha correta
4. Clicar no botão "Entrar"

**Resultado esperado**
- O sistema autentica o usuário com sucesso
- O usuário é redirecionado para /dashboard
- O menu lateral é exibido com o nome do sistema
- Nenhuma mensagem de erro é exibida

**Resultado Obtido**
- Todos os itens esperados deste caso de teste foram atendidos. Melhorias levantadas no Jira.

**Status**
Passou

#### CT-002 - Login com e-mail inválido
**Objetivo**
Verificar que o sistema rejeita tentativas de login com e-mail não cadastrado e exibe mensagem de erro adequada.

**Pré-condição**
- Sistema acessível
- Usuário não está logado

**Passos**
1. Acessar a tela de login /login
2. Preencher o campo e-mail com um endereço não cadastrado (ex: naoexiste@teste.com)
3. Preencher o campo senha com qualquer valor
4. Clicar no botão "Entrar"

**Resultado esperado**
- O sistema não autentica o usuário
- A mensagem "E-mail ou senha incorretos" é exibida na tela
- O usuário permanece na tela de login
- Nenhum redirecionamento ocorre

**Resultado obtido**
Todos os resultados esperados aconteceram.

**Status**
Passou

#### CT-003 - Login com senha incorreta
**Objetivo**
Verificar que o sistema rejeita tentativas de login com senha não cadastrada e exibe mensagem de erro adequada.

**Pré-condição**
- Sistema acessível
- Usuário não está logado

**Passos**
1. Acessar a tela de login /login
2. Preencher o campo e-mail com um endereço cadastrado 
3. Preencher o campo senha com qualquer valor (ex.: 123)
4. Clicar no botão "Entrar"

**Resultado esperado**
- O sistema não autentica o usuário
- A mensagem "E-mail ou senha incorretos" é exibida na tela
- O usuário permanece na tela de login
- Nenhum redirecionamento ocorre

**Resultado obtido**
Todos os resultados esperados aconteceram.

**Status**
Passou

#### CT-004 - Login com campos vazios
**Objetivo**
Verificar que o sistema rejeita tentativas de login com campos de e-mail e senha em branco e exibe mensagem de erro adequada.

**Pré-condição**
- Sistema acessível
- Usuário não está logado

**Passos**
1. Acessar a tela de login /login
2. Deixar o campo de e-mail em branco
3. Deixar o campo de senha em branco
4. Clicar no botão "Entrar"

**Resultado esperado**
- O sistema não autentica o usuário
- A mensagem "Preencha este campo" é exibida na tela no campo de e-mail e no campo de senha
- O usuário permanece na tela de login
- Nenhum redirecionamento ocorre

**Resultado obtido**
Todos os resultados esperados aconteceram.

**Status**
Passou

#### CT-005 - Redirecionamento para login ao acessar rota protegida sem sessão
**Objetivo**
Garantir que um usuário sem sessão não possa acessar as funionalidades do sistema somente através da URL

**Pré-condição**
- Estar deslogado do sistema

**Passos**
1. Na tela de login, para garantir que o usuário está sem sessão, colocar a URL de alguma funcionalidade do sistema.
2. Utilizar a URL base "https://ibc-membership.vercel.app" e adicionar algum dos seguintes paths: /dashboard, /membros, /reunioes, /pgm, /ministerios, /relatorios e /configuracoes
3. Garantir que a URL volta para /login

**Resultado esperado**
É esperado que o usuário seja redirecionado para a tela de login após tentar acessar os paths internos do sistema.

**Resultado obtido**
Resultado obtido foi o resultado esperado.

**Status**
Passou

#### CT-006 - Logout e invalidação da sessão
**Objetivo**
Garantir que o usuário consiga encerrar sua sessão no sistema com sucesso e que, após o logout, as credenciais e os tokens de acesso sejam completamente invalidados, impedindo o acesso a páginas autenticadas através do botão de voltar do navegador ou de requisições diretas.

**Pré-condição**
- O usuário deve estar devidamente autenticado no sistema ibc-membership.
- O usuário deve estar em uma página que contenha a opção de "Sair" ou "Logout" (ex: Dashboard ou menu de perfil).

**Passos**
1. Clicar no botão/link de "Sair".
2. Tentar acessar diretamente a URL de uma página restrita do sistema ([ex: a URL do Dashboard](https://ibc-membership.vercel.app/dashboard)) inserindo-a na barra de endereço do navegador.
3. Clicar no botão "Voltar" (Back) do navegador.

**Resultado esperado**
O usuário deve ser redirecionado para a tela de login ou página inicial pública, cookies de sessão e tokens de autenticação devem ser destruídos ou invalidados no cliente e no servidor.
O sistema não deve permitir o acesso e deve redirecionar o usuário automaticamente para a tela de login ou retornar um erro de não autorizado (401/403).

**Resultado obtido**
Resultado obtido foi o resultado esperado.

**Status**
Passou

### Gestão de Membros

#### CT-007 - Cadastro com apenas nome (campo mínimo obrigatório)
**Objetivo**
Validar a criação do registro de um membro com sucesso preenchendo apenas o campo obrigatório (Nome).

**Pré-condição**
- O usuário deve estar na página de cadastro (https://ibc-membership.vercel.app/membros/novo).

**Passos**
1. Preencher apenas o primeiro campo, que é obrigatório (Nome Completo).
2. Deixar todos os demais campos opcionais em branco.
3. Clicar em "Salvar Membro".

**Resultado esperado**
- O sistema deve processar o cadastro com sucesso, direcionar o usuário para a tela de registros, e exibir uma mensagem de sucesso (ex: "Cadastro realizado com sucesso!").

**Resultado obtido**
Foi apresentado um erro na UI e status code 400 (Bad Request) no console, não foi possível criar o usuário apenas com o campo obrigatório preenchido. (Jira-KAN-7)

**Status**
Falhou (Jira KAN-7)

#### CT-008 - Tentativa de salvar sem preencher o nome
**Objetivo**
Validar que o sistema não registre um membro com os dados em branco.

**Pré-condição**
- O usuário deve estar na página de cadastro (https://ibc-membership.vercel.app/membros/novo).

**Passos**
1. Na tela de cadastros não preencher nenhum dado
2. Clicar no botão "Salvar Membro" 

**Resultado esperado**
É esperado que o sistema informe ao usuário que é necessário preencher pelo menos os itens obrigatórios para criação de um registro de membro e não crie o usuário.

**Resultado obtido**
O sistema retornou com a seguinte mensagem ao usuário "O nome completo é obrigatório." e não criou o usuário. 

**Status**
Passou

#### CT-009 - Cadastro com todos os campos preenchidos (5 abas)
**Objetivo**
Validar a criação de um membro com sucesso preenchendo a totalidade dos dados disponíveis (campos obrigatórios e opcionais) ao longo de todas as 5 abas do formulário de cadastro.

**Pré-condição**
O usuário deve estar autenticado no sistema, possuir permissão para cadastrar membros e estar na primeira aba do formulário de cadastro (https://ibc-membership.vercel.app/membros/novo).

**Passos**
1. Preencher todos os campos (obrigatórios e opcionais) da primeira aba e clicar em "Próximo".
2. Repetir o preenchimento de todos os campos disponíveis nas abas 2, 3 e 4, clicando em "Próximo" após a conclusão de cada uma.
3. Na quinta e última aba, preencher todos os campos restantes e clicar no botão "Salvar Membro".

**Resultado esperado**
O sistema deve processar a requisição sem erros, persistir todos os dados informados no banco de dados, fechar o formulário de cadastro e exibir uma mensagem de sucesso (ex: "Membro cadastrado com sucesso!").

**Resultado obtido**
O registro do membro foi criado, mas não apareceu a mensagem "Membro cadastrado com sucesso!". (Jira-KAN-8)

**Status**
Falhou

#### CT-010 - Navegação entre abas sem perder dados preenchidos
**Objetivo**
Garantir que os dados inseridos em uma aba sejam mantidos intactos quando o usuário navegar entre diferentes abas da tela de membros.

**Pré-condição**
- O usuário deve estar autenticado no sistema.
- O usuário deve estar na tela de novos membros, que possui um formulário editável e navegação por abas.

**Passos**
1. Preencher parcialmente ou totalmente os campos do formulário na aba "Pessoal", sem salvar.
2. Clicar em outra aba disponível no menu de navegação interno (ex: Aba "Contato").
3. Retornar à aba anterior (Aba "Dados Pessoais").

**Resultado esperado**
Os campos preenchidos no Passo 1 devem manter as mesmas informações inseridas, sem perda de dados, reset do formulário ou necessidade de novo preenchimento.

**Resultado obtido**
Resultado obtido é o mesmo resultado esperado. Sem anormalidades.

**Status**
Passou

#### CT-011 - Busca automática de endereço ao digitar CEP válido
**Objetivo**
Garantir que a busca automática de endereço através de CEP esteja funionando adequadamente, inclusive retornando erro ao inserir um CEP inválido.

**Pré-condição**
- Estar logado e autenticado na plataforma
- Estar na tela de cadastro de um registro, na aba "Contato"

**Passos**
1. Acessar a aba "Contato" 
2. Preencher o campo de CEP
3. Observar se é preenchido automaticamente 

**Resultado esperado**
É esperado que, se preenchido corretamente, os campos referentes ao endereço através do CEP se auto completem nos campos. Em caso de CEP inválido, deve mostrar uma mensagem ao usuário indicando que o CEP é inválido.

**Resultado obtido**
O resultado do caminho feliz aconteceu bem, mas o CEP inválido também mostrou como se estivesse tudo certo. 

**Status**
Falhou (Jira KAN-9)

#### CT-012 - Opção "não lembro o dia e mês" na data de admissão
**Objetivo**
Garantir que quando o usuário não lembra o dia da admissão, pelo menos o ano seja registrado no sistema.

**Pré-condição**
- Estar autenticado no sistema, na tela de criação de membros.

**Passos**
1. Preencher, na aba de "Igreja", uma data.
2. Clicar em "Não lembro o dia e o mês"
3. Escolher um ano qualquer
4. Salvar

**Resultado esperado**
É esperado que, se por ventura tiver alguma data registrada, a opção de apenas o ano sobreponha a data de admissão.

**Resultado obtido**
Ao salvar o usuário após este passo a passo, foi identificado a data específica foi sobreposta mesmo quando o usuário deixou o checkbox de "Não lembro o dia e mês" preenchido.

**Status**
Falhou (Jira KAN-10)

#### CT-013 - Upload de foto de perfil
**Objetivo**
Validar que o sistema faz o upload de foto e mantém a foto no registro

**Pré-condição**
Usuário logado na plataforma na tela de criação de novos membros.

**Passos**
1. Após preencher pelo menos o campo de Nome Completo, clicar no botão "Adicionar Foto"
2. Selecionar um arquivo de foto (.jpeg, .jpg, .png e .WebP) de até 5mb.
3. Clicar em "Salvar Membro"
4. Verificar se a foto se mantém no perfil do registro
5. Abrir o registro do membro e clicar em "Trocar Foto"
6. Selecionar outra foto
7. Clicar em "Salvar Alterações"
8. Verificar se a foto foi alterada no perfil do registro

**Resultado esperado**
É esperado que o upload ocorra sem erros e que a informaçõa persista no registro.

**Resultado obtido**
Durante os testes o upload funcionou normalmente na criação do registro, porém na edição foi observado que não está atualizando a foto.

**Status**
Falhou (Jira KAN-11)

#### CT-014 - Exibição de todos os membros cadastrados
**Objetivo**
Validar que o sistema exibe corretamente a lista completa de membros cadastrados.

**Pré-condição**
- Existirem membros cadastrados na base de dados.
- Usuário autenticado com permissão para visualizar membros.

**Passos**
1. Acessar o sistema com um usuário válido.
2. Navegar até a tela de listagem de membros.
3. Observar os registros exibidos na lista.

**Resultado esperado**
O sistema deve exibir todos os membros cadastrados, apresentando corretamente as informações definidas para a listagem, sem omissões ou duplicidades.

**Resultado obtido**
O resultado obtido foi o mesmo que o esperado.

**Status**
Passou

#### CT-015 - Busca por nome
**Objetivo**
Validar que o sistema realiza a busca de membros pelo nome informado.

**Pré-condição**
- Existirem membros cadastrados na base de dados.
- Usuário autenticado com permissão para visualizar membros.

**Passos**
1. Acessar o sistema com um usuário válido.
2. Navegar até a tela de listagem de membros.
3. Informar o nome completo ou parcial de um membro no campo de busca.
4. Executar a pesquisa.
5. Verificar se o resulto é satisfatório

**Resultado esperado**
O sistema deve retornar apenas os membros que correspondam ao critério de busca informado, exibindo os resultados de forma correta e atualizada.

**Resultado obtido**
Resultado obtido é o resultado esperado.

**Status**
Passou

#### CT-016 - Busca por telefone
**Objetivo**
A lista de membros filtra pelo telefone digitado.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.
- Existe ao menos um membro na lista.
- Um membro tem telefone preenchido.

**Passos**
1. Abrir /membros.
2. No campo Buscar por nome, e-mail ou telefone, digitar parte do telefone desse membro.
3. Conferir a lista.

**Resultado esperado**
Só aparecem membros cujo telefone contém o texto.

**Resultado obtido**
Busca por "99996" em /membros mostrou somente Célia Soares Brito Atela, telefone (31) 99996-2816.

**Status**
Passou

**Evidência**
`evidencias/ct-016-busca-por-telefone.png`

#### CT-017 - Filtro por status de membresia
**Objetivo**
O filtro de status restringe a lista.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.
- Existe ao menos um membro na lista.

**Passos**
1. Abrir /membros.
2. No filtro de status, escolher Membro Ativo.
3. Conferir que as linhas restantes têm esse status.
4. Voltar para Todos os status.

**Resultado esperado**
A lista mostra apenas o status escolhido e volta ao total ao limpar o filtro.

**Resultado obtido**
Filtro "Líder de Ministério" deixou exatamente 5 linhas, todas com esse status: Alessandra Lombardi Siqueira, Elaine Franciny Santos Jardim, Kiviny Brito Miranda Martins, Leandro Da Silva Cruz e Thalyta Marques Carvalho de Moura.

**Status**
Passou

**Evidência**
`evidencias/ct-017-filtro-por-status.png`

#### CT-018 - Exibição do bairro na coluna da tabela
**Objetivo**
A tabela de membros mostra o bairro.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.
- Existe ao menos um membro na lista.

**Passos**
1. Abrir /membros no desktop.
2. Localizar a coluna Bairro.

**Resultado esperado**
Cada linha mostra o bairro do membro, ou — quando o campo está vazio.

**Resultado obtido**
A coluna Bairro aparece na lista. Célia Soares Brito Atela está com Centro. Quando o bairro está vazio, a célula mostra —.

**Status**
Passou

**Evidência**
`evidencias/ct-018-coluna-bairro.png`

#### CT-019 - Perfil completo com todas as seções visíveis
**Objetivo**
O perfil do membro mostra as seções gravadas no cadastro.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.
- Existe ao menos um membro na lista.

**Passos**
1. Abrir /membros e entrar no perfil de um membro.
2. Percorrer Informações pessoais, Contato e endereço, Família, Dados eclesiásticos e Saúde e informações extras.

**Resultado esperado**
As cinco seções aparecem. Campo preenchido mostra o valor; campo vazio mostra —.

**Resultado obtido**
O perfil de Alessandra Lombardi Siqueira exibe Informações pessoais, Contato e endereço, Família, Dados eclesiásticos e Saúde e informações extras. Campos sem valor aparecem como —.

**Status**
Passou

**Evidência**
`evidencias/ct-019-perfil-completo.png`

#### CT-020 - Foto de perfil exibida corretamente
**Objetivo**
A foto salva no membro aparece no perfil.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.
- Existe ao menos um membro na lista.

**Passos**
1. Abrir o perfil de um membro que tenha foto.
2. Se nenhum tiver foto, registrar o estado do avatar com as iniciais.

**Resultado esperado**
A imagem carregada aparece no topo do perfil. Sem foto, aparecem as iniciais do nome.

**Resultado obtido**
Sem foto enviada, o perfil mostra as iniciais. Alessandra aparece como AL e o membro de teste CT Membro Teste como CM.

**Status**
Passou

**Evidência**
`evidencias/ct-020-foto-de-perfil.png`

#### CT-021 - Campos carregam com dados atuais do membro
**Objetivo**
A edição abre com os dados já salvos.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.
- Existe ao menos um membro na lista.

**Passos**
1. No perfil, clicar em Editar.
2. Comparar nome, telefone e status com o perfil.

**Resultado esperado**
Os campos vêm preenchidos com os valores atuais, sem apagar o que já estava salvo.

**Resultado obtido**
A edição de CT Membro Teste abriu com o nome atual. O Next.js exibiu erro de console porque data_nascimento nula chega como value null no input de data. Ver testes/bugs/bug-002-data-nascimento-nula.md.

**Status**
Passou

**Evidência**
`evidencias/ct-021-edicao-carrega-dados.png`

#### CT-022 - Atualização de dados reflete imediatamente no perfil
**Objetivo**
Uma alteração salva aparece no perfil em seguida.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.
- Usar um membro de teste com prefixo CT, ou anotar o valor anterior para restaurar.

**Passos**
1. Editar a profissão do membro para CT Profissao.
2. Salvar e voltar ao perfil.
3. Restaurar o valor anterior.

**Resultado esperado**
O perfil mostra CT Profissao logo após salvar.

**Resultado obtido**
A profissão foi alterada para CT Profissao. Depois de salvar, o perfil de CT Membro Teste mostra CT Profissao.

**Status**
Passou

**Evidência**
`evidencias/ct-022-edicao-reflete-no-perfil.png`

#### CT-023 - Campos vazios salvos como traço no perfil
**Objetivo**
Campo opcional em branco aparece como — no perfil.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Editar um membro de teste e deixar Naturalidade em branco.
2. Salvar e abrir o perfil.

**Resultado esperado**
Naturalidade exibe —.

**Resultado obtido**
A naturalidade ficou em branco. No perfil, o valor aparece como —.

**Status**
Passou

**Evidência**
`evidencias/ct-023-campos-vazios-como-traco.png`

#### CT-024 - Troca de foto de perfil
**Objetivo**
É possível substituir a foto na edição.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Em Editar, na aba Pessoal, enviar uma imagem JPEG ou PNG de até 5 MB.
2. Salvar e abrir o perfil.

**Resultado esperado**
O perfil passa a mostrar a imagem nova.

**Resultado obtido**
Não executado. O navegador de teste não enviou arquivo no campo de foto.

**Status**
Bloqueado

**Evidência**
`evidencias/ct-024-troca-de-foto.png`

#### CT-025 - Modal de confirmação antes de excluir
**Objetivo**
Excluir um membro pede confirmação.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Abrir o perfil de um membro.
2. Clicar em Excluir.
3. Não confirmar ainda.

**Resultado esperado**
Abre um diálogo de confirmação. O membro continua na lista enquanto a exclusão não é confirmada.

**Resultado obtido**
No perfil de Alessandra Lombardi Siqueira, Excluir dispara window.confirm. Depois da confirmação a tela foi para /membros sem mensagem de erro, e o membro continuou existindo. Ver testes/bugs/bug-001-excluir-membro-ignora-erro.md.

**Status**
Falhou

**Evidência**
`evidencias/ct-025-confirmacao-antes-de-excluir.png`

#### CT-026 - Membro removido da lista após confirmação
**Objetivo**
Confirmar a exclusão tira o membro da lista.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.
- O membro excluído é um registro criado para o teste, com prefixo CT.

**Passos**
1. No diálogo de exclusão, confirmar.
2. Voltar para /membros e buscar o nome.

**Resultado esperado**
O membro CT não aparece mais na lista.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-026-membro-removido-da-lista.png`

#### CT-027 - Cancelamento não exclui o membro
**Objetivo**
Cancelar o diálogo mantém o membro.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Abrir Excluir no perfil de um membro que deve permanecer.
2. Cancelar.
3. Buscar o nome em /membros.

**Resultado esperado**
O membro continua na lista.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-027-cancelar-exclusao.png`

#### CT-028 - Criar PGM
**Objetivo**
Criar um PGM com nome, líder, bairro, dia e horário.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Abrir /pgm.
2. Clicar em Novo PGM.
3. Preencher nome CT PGM, líder, bairro, dia e horário.
4. Clicar em Criar PGM.

**Resultado esperado**
O card CT PGM aparece na listagem com os dados informados.

**Resultado obtido**
PGM "CT PGM" criado com bairro Centro, líder CT Membro Teste e Quarta às 19:00. O card entrou na lista com 0 membros.

**Status**
Passou

**Evidência**
`evidencias/ct-028-criar-pgm.png`

#### CT-029 - Editar PGM
**Objetivo**
Alterar um PGM existente.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.
- O PGM CT PGM existe.

**Passos**
1. Abrir a edição do CT PGM.
2. Mudar o bairro e salvar.

**Resultado esperado**
O card mostra o bairro novo.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-029-editar-pgm.png`

#### CT-030 - Excluir PGM com confirmação
**Objetivo**
Excluir o PGM de teste só depois de confirmar.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.
- O PGM CT PGM existe.

**Passos**
1. Acionar excluir no CT PGM.
2. Cancelar e confirmar que o card permanece.
3. Excluir de novo e confirmar.

**Resultado esperado**
O cancelamento mantém o PGM. A confirmação remove o card.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-030-excluir-pgm.png`

#### CT-031 - Adicionar membro a um PGM
**Objetivo**
Vincular um membro ao PGM pela busca de nome.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.
- Existe um PGM e um membro.

**Passos**
1. Abrir o detalhe do PGM.
2. Buscar um membro pelo nome e adicionar.

**Resultado esperado**
O membro aparece na lista do PGM e continua em /membros.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-031-adicionar-membro-ao-pgm.png`

#### CT-032 - Remover membro do PGM
**Objetivo**
Tirar o vínculo não apaga o membro do sistema.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.
- O membro está no PGM.

**Passos**
1. Remover o membro do PGM.
2. Buscar o mesmo nome em /membros.

**Resultado esperado**
Some do PGM e permanece na lista de membros.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-032-remover-membro-do-pgm.png`

#### CT-033 - Contador de membros do PGM
**Objetivo**
O número de membros do PGM acompanha inclusão e remoção.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Anotar o contador.
2. Adicionar um membro e reler o contador.
3. Remover o membro e reler o contador.

**Resultado esperado**
O contador sobe um ao adicionar e volta ao valor anterior ao remover.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-033-contador-de-membros-do-pgm.png`

#### CT-034 - Líder no card do PGM
**Objetivo**
O card da listagem mostra o líder escolhido.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Abrir /pgm.
2. Ler a linha Líder do card.

**Resultado esperado**
O nome exibido é o líder salvo no PGM.

**Resultado obtido**
O card de CT PGM mostra "Líder: CT Membro Teste".

**Status**
Passou

**Evidência**
`evidencias/ct-034-lider-no-card-do-pgm.png`

#### CT-035 - Criar ministério
**Objetivo**
Criar um ministério com nome e descrição.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Abrir /ministerios.
2. Informar nome CT Ministerio e uma descrição.
3. Salvar.

**Resultado esperado**
O card CT Ministerio aparece com a descrição.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-035-criar-ministerio.png`

#### CT-036 - Editar ministério
**Objetivo**
Alterar nome ou descrição.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.
- CT Ministerio existe.

**Passos**
1. Editar a descrição e salvar.

**Resultado esperado**
O card mostra a descrição nova.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-036-editar-ministerio.png`

#### CT-037 - Excluir ministério com confirmação
**Objetivo**
A exclusão do ministério de teste pede confirmação.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Acionar excluir em CT Ministerio e cancelar.
2. Excluir de novo e confirmar.

**Resultado esperado**
Cancelar mantém o card. Confirmar remove o ministério.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-037-excluir-ministerio.png`

#### CT-038 - Adicionar membro com função
**Objetivo**
Incluir um membro no ministério com uma função.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Abrir o detalhe de um ministério.
2. Buscar um membro, informar a função Cantor e adicionar.

**Resultado esperado**
O membro entra na lista com a função Cantor.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-038-adicionar-membro-com-funcao.png`

#### CT-039 - Tag colorida de função
**Objetivo**
A função aparece como uma etiqueta colorida.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.
- Há um membro com função no ministério.

**Passos**
1. Na lista do ministério, observar a etiqueta da função.

**Resultado esperado**
A função é uma tag colorida, legível, ao lado do nome.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-039-tag-de-funcao.png`

#### CT-040 - Editar função na lista
**Objetivo**
A função pode ser alterada na própria lista.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Na linha do membro, editar a função para Baterista e salvar.

**Resultado esperado**
A tag passa a mostrar Baterista sem sair da página.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-040-editar-funcao-na-lista.png`

#### CT-041 - Definir líder pela estrela
**Objetivo**
O clique na estrela define o líder.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Na lista do ministério, clicar na estrela de um membro.

**Resultado esperado**
Esse membro fica marcado como líder.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-041-definir-lider-pela-estrela.png`

#### CT-042 - Trocar líder
**Objetivo**
O líder anterior perde o destaque quando outro é escolhido.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.
- O ministério tem ao menos dois membros.

**Passos**
1. Marcar um segundo membro como líder.

**Resultado esperado**
O novo líder recebe a coroa. O anterior deixa de ser líder.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-042-trocar-lider.png`

#### CT-043 - Líder no card da listagem
**Objetivo**
O card em /ministerios destaca o líder.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Voltar para /ministerios e ler o card.

**Resultado esperado**
O nome do líder atual aparece em destaque no card.

**Resultado obtido**
Os cards com líder mostram o nome: Acolhimento (Willian Cristian Vieira Freitas), Comunicação (Kiviny Brito Miranda Martins) e Missões (Alessandra Lombardi Siqueira). Ensino, Eventos, Infantil e Louvor não têm líder no card.

**Status**
Passou

**Evidência**
`evidencias/ct-043-lider-no-card-do-ministerio.png`

#### CT-044 - Remover membro do ministério
**Objetivo**
Remover o vínculo não apaga o membro do sistema.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Remover o membro do ministério.
2. Buscar o nome em /membros.

**Resultado esperado**
O membro sai do ministério e continua em /membros.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-044-remover-membro-do-ministerio.png`

#### CT-045 - Criar reunião com título e data
**Objetivo**
Título e data são suficientes para criar a reunião.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Abrir /reunioes/nova.
2. Preencher título CT Reuniao e a data.
3. Salvar.

**Resultado esperado**
A reunião CT Reuniao aparece na lista.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-045-criar-reuniao.png`

#### CT-046 - Criar reunião de ministério
**Objetivo**
Uma reunião pode ficar vinculada a um ministério.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.
- Existe um ministério.

**Passos**
1. Criar outra reunião, tipo Ministério, escolhendo o ministério.
2. Salvar.

**Resultado esperado**
A reunião fica ligada ao ministério escolhido.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-046-criar-reuniao-de-ministerio.png`

#### CT-047 - Adicionar participantes
**Objetivo**
Participantes entram pela busca de nome.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Na reunião, buscar um membro e adicioná-lo.

**Resultado esperado**
O nome aparece na lista de participantes.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-047-adicionar-participantes.png`

#### CT-048 - Remover participante antes de salvar
**Objetivo**
Dá para tirar um participante da lista antes de gravar.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Adicionar um participante.
2. Removê-lo antes de salvar.
3. Salvar e reabrir.

**Resultado esperado**
O participante removido não fica gravado na reunião.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-048-remover-participante-antes-de-salvar.png`

#### CT-049 - Filtro por tipo de reunião
**Objetivo**
A lista filtra por tipo.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.
- Existe reunião de mais de um tipo, ou ao menos Diretoria.

**Passos**
1. Em /reunioes, filtrar por Diretoria.
2. Conferir as linhas.

**Resultado esperado**
Só permanecem reuniões do tipo escolhido.

**Resultado obtido**
Filtro Diretoria manteve as duas reuniões, ambas do tipo Diretoria. O filtro Ministério, sem reuniões desse tipo, mostrou "Nenhuma reunião encontrada".

**Status**
Passou

**Evidência**
`evidencias/ct-049-filtro-por-tipo-de-reuniao.png`

#### CT-050 - Filtro por intervalo de datas
**Objetivo**
A lista respeita data inicial e final.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Informar um intervalo que cubra a reunião CT e outro que a exclua.

**Resultado esperado**
No intervalo que cobre, a reunião aparece. Fora dele, some.

**Resultado obtido**
Intervalo 01/10/2026 a 31/10/2026 deixou somente "Reunião Diretoria 22/10/2026". A reunião de 02/11/2026 saiu da lista.

**Status**
Passou

**Evidência**
`evidencias/ct-050-filtro-por-datas.png`

#### CT-051 - Registrar ATA digitada
**Objetivo**
A ATA é um texto digitado ou colado. Não há geração por IA.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Abrir a reunião CT Reuniao.
2. Na ATA, colar um texto curto.
3. Clicar em Salvar ATA.

**Resultado esperado**
O texto fica salvo. Não existe botão de gerar ATA com IA.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-051-registrar-ata.png`

#### CT-052 - Editar texto da ATA
**Objetivo**
O texto salvo pode ser alterado.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.
- A ATA da reunião CT já tem texto.

**Passos**
1. Mudar uma frase da ATA e salvar.

**Resultado esperado**
A tela mostra o texto novo.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-052-editar-ata.png`

#### CT-053 - ATA persiste ao recarregar
**Objetivo**
O texto da ATA continua depois de atualizar a página.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Recarregar a página da reunião.

**Resultado esperado**
A ATA continua com o último texto salvo.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-053-ata-persiste-ao-recarregar.png`

#### CT-054 - Download do PDF da ATA
**Objetivo**
A ATA salva pode ser baixada em PDF.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Clicar em baixar o PDF da ATA.

**Resultado esperado**
O navegador baixa um PDF cujo nome começa com ata-.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-054-baixar-pdf-da-ata.png`

#### CT-055 - Finalizar reunião
**Objetivo**
Finalizar muda o status para Finalizada.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Clicar em Finalizar reunião e confirmar.

**Resultado esperado**
O status da reunião passa a Finalizada.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-055-finalizar-reuniao.png`

#### CT-056 - Confirmação de presença para status permitido
**Objetivo**
Pastor, Diretoria e Líder de Ministério veem Confirmar presença depois que a reunião está finalizada.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.
- A reunião está finalizada e o usuário logado está vinculado a um membro com um desses status.

**Passos**
1. Abrir a reunião finalizada com essa sessão.
2. Procurar Confirmar presença.

**Resultado esperado**
O botão aparece para Pastor, Diretoria ou Líder de Ministério.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-056-presenca-para-status-permitido.png`

#### CT-057 - Confirmação registra data e hora
**Objetivo**
Confirmar presença grava data e hora.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.
- O botão Confirmar presença está visível.

**Passos**
1. Clicar em Confirmar presença.
2. Ler o registro na lista de participantes.

**Resultado esperado**
A linha mostra a data e a hora da confirmação.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-057-presenca-registra-data-e-hora.png`

#### CT-058 - Sem botão de confirmação para outro status
**Objetivo**
Membro Ativo, Congregado ou sessão sem vínculo não vê o botão.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de um membro que não é Pastor, Diretoria nem Líder de Ministério, ou sessão sem ficha vinculada.

**Passos**
1. Abrir a mesma reunião finalizada.
2. Procurar Confirmar presença.

**Resultado esperado**
O botão não aparece.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-058-presenca-oculta-para-outro-status.png`

#### CT-059 - Excluir reunião com confirmação
**Objetivo**
Excluir a reunião de teste pede confirmação.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Na reunião CT, acionar excluir e cancelar.
2. Excluir de novo e confirmar.
3. Buscar CT Reuniao na lista.

**Resultado esperado**
Cancelar mantém a reunião. Confirmar remove da lista.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-059-excluir-reuniao.png`

#### CT-060 - Cards de resumo
**Objetivo**
Os cards mostram total, membros ativos, visitantes e afastados.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Abrir /dashboard.
2. Ler Total de membros, Membros ativos, Visitantes e Afastados.
3. Comparar o total com a quantidade em /membros.

**Resultado esperado**
O total de membros coincide com a lista. Ativos são status Membro Ativo. Visitantes são status Visitante. Afastados são status Afastado.

**Resultado obtido**
Na leitura do dashboard: Total de membros 55, Membros ativos 35, Visitantes 0 e Afastados 0. A lista em /membros tinha 55 cadastrados nesse momento. Depois do cadastro de CT Membro Teste a lista passou a 56. O card "PGMs ativos" mostrava 1 enquanto /pgm estava vazio; ver testes/bugs/bug-003-dashboard-conta-celulas.md.

**Status**
Passou

**Evidência**
`evidencias/ct-060-cards-de-resumo.png`

#### CT-061 - Gráfico de status de membresia
**Objetivo**
O gráfico de status renderiza.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Em /dashboard, localizar Status de membresia.

**Resultado esperado**
O gráfico aparece, ou a mensagem Sem dados quando não há status para plotar. A página não quebra.

**Resultado obtido**
O gráfico Status de membresia renderizou: Membro Ativo 97% e Congregado 3%.

**Status**
Passou

**Evidência**
`evidencias/ct-061-grafico-de-status.png`

#### CT-062 - Gráfico de gênero
**Objetivo**
O gráfico de gênero renderiza.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Localizar Distribuição por gênero.

**Resultado esperado**
O gráfico aparece, ou Sem dados. A página não quebra.

**Resultado obtido**
O gráfico Distribuição por gênero renderizou: Masculino 18 e Feminino 36.

**Status**
Passou

**Evidência**
`evidencias/ct-062-grafico-de-genero.png`

#### CT-063 - Gráfico de faixa etária
**Objetivo**
O gráfico de faixa etária renderiza.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Localizar Faixa etária.

**Resultado esperado**
O gráfico aparece, ou Sem dados de nascimento. A página não quebra.

**Resultado obtido**
O gráfico Faixa etária renderizou com barras. Os dois intervalos de adulto aparecem no eixo com o rótulo "Adulto", porque o eixo usa só a primeira palavra do nome da faixa.

**Status**
Passou

**Evidência**
`evidencias/ct-063-grafico-de-faixa-etaria.png`

#### CT-064 - Gráfico de escolaridade
**Objetivo**
O gráfico de escolaridade renderiza.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Localizar Escolaridade.

**Resultado esperado**
O gráfico aparece, ou Sem dados. A página não quebra.

**Resultado obtido**
O gráfico Escolaridade renderizou com barras, entre elas Médio C., Pós-graduação, Superior C. e Superior I.

**Status**
Passou

**Evidência**
`evidencias/ct-064-grafico-de-escolaridade.png`

#### CT-065 - Gráfico de principais bairros
**Objetivo**
O gráfico de bairros renderiza.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Localizar Principais bairros.

**Resultado esperado**
O gráfico aparece, ou Sem dados de bairro. A página não quebra.

**Resultado obtido**
O gráfico Principais bairros renderizou. Cidade Nova é a barra maior, seguida de Novo Cruzeiro, Ilha do Rio Doce, Iguaçu, Bethânia e Vila Celeste.

**Status**
Passou

**Evidência**
`evidencias/ct-065-grafico-de-bairros.png`

#### CT-066 - Gráfico de novos membros
**Objetivo**
O gráfico dos últimos 6 meses renderiza.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Localizar Novos membros (últimos 6 meses).

**Resultado esperado**
O gráfico aparece, ou Sem admissões registradas. A página não quebra.

**Resultado obtido**
O gráfico Novos membros (últimos 6 meses) renderizou de jun. de 26 a nov. de 26, com uma barra em ago. de 26.

**Status**
Passou

**Evidência**
`evidencias/ct-066-grafico-de-novos-membros.png`

#### CT-067 - Gráficos sem dados
**Objetivo**
Com a lista de membros vazia, os gráficos mostram estado vazio sem erro.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Não apagar os membros do banco local.
2. Registrar se o estado vazio pode ser observado sem zerar a base.

**Resultado esperado**
Sem membros, cada gráfico mostra Sem dados (ou o texto vazio próprio) e o dashboard não entra em erro. Se a base local tiver membros, o caso fica bloqueado para não apagá-los.

**Resultado obtido**
Não executado. Esvaziar o dashboard apagaria os membros reais (56 cadastrados nesta sessão).

**Status**
Bloqueado

**Evidência**
`evidencias/ct-067-painel-sem-dados.png`

#### CT-068 - Tabela com os membros
**Objetivo**
O relatório lista os membros.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Abrir /relatorios.
2. Comparar a quantidade com /membros.

**Resultado esperado**
A tabela carrega os membros sem erro.

**Resultado obtido**
A tabela abriu com 56 de 56 membros e as colunas Nome, Status, Gênero, Idade, Cidade, Admissão, Integração e Img. A paginação mostrou 1–25 de 56.

**Status**
Passou

**Evidência**
`evidencias/ct-068-tabela-do-relatorio.png`

#### CT-069 - Filtro por status
**Objetivo**
O relatório filtra por status.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Abrir Filtros.
2. Escolher Membro Ativo.

**Resultado esperado**
A tabela fica só com Membro Ativo.

**Resultado obtido**
Filtro Membro Ativo reduziu para 36 de 56. As linhas visíveis tinham esse status. O filtro não oferece Líder de Ministério nem Diretoria, que aparecem na tabela. Ver testes/bugs/bug-004-filtro-status-relatorio.md.

**Status**
Passou

**Evidência**
`evidencias/ct-069-filtro-relatorio-status.png`

#### CT-070 - Filtro por gênero
**Objetivo**
O relatório filtra por gênero.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Em Filtros, escolher Feminino.

**Resultado esperado**
A tabela fica só com o gênero escolhido.

**Resultado obtido**
Com Status em Membro Ativo e Gênero em Feminino, a lista ficou em 23 de 56. As linhas visíveis eram Feminino.

**Status**
Passou

**Evidência**
`evidencias/ct-070-filtro-relatorio-genero.png`

#### CT-071 - Filtro por escolaridade
**Objetivo**
O relatório filtra por escolaridade.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Em Filtros, escolher uma escolaridade.

**Resultado esperado**
A tabela fica só com essa escolaridade.

**Resultado obtido**
Escolaridade Ensino Médio Completo, sozinha, ficou em 13 de 56.

**Status**
Passou

**Evidência**
`evidencias/ct-071-filtro-relatorio-escolaridade.png`

#### CT-072 - Filtro por cidade
**Objetivo**
O relatório filtra por cidade.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Em Filtros, informar uma cidade que exista na base.

**Resultado esperado**
A tabela fica só com essa cidade.

**Resultado obtido**
Cidade Ipatinga, junto com Membro Ativo e Feminino, ficou em 14 de 56. As linhas visíveis eram de Ipatinga.

**Status**
Passou

**Evidência**
`evidencias/ct-072-filtro-relatorio-cidade.png`

#### CT-073 - Filtro por tem filhos
**Objetivo**
O relatório filtra por quem tem filhos.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Em Filtros, escolher Sim em tem filhos.

**Resultado esperado**
A tabela fica só com membros marcados como tendo filhos.

**Resultado obtido**
Tem filhos em Sim, sozinho, ficou em 10 de 56.

**Status**
Passou

**Evidência**
`evidencias/ct-073-filtro-relatorio-filhos.png`

#### CT-074 - Filtro por integração concluída
**Objetivo**
O relatório filtra por integração.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Em Filtros, escolher integração concluída.

**Resultado esperado**
A tabela fica só com quem concluiu a integração.

**Resultado obtido**
Integração em Concluiu, sozinha, ficou em 26 de 56.

**Status**
Passou

**Evidência**
`evidencias/ct-074-filtro-relatorio-integracao.png`

#### CT-075 - Filtro por autorização de imagem
**Objetivo**
O relatório filtra por autorização de imagem.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Em Filtros, escolher autorização de imagem Sim.

**Resultado esperado**
A tabela fica só com quem autorizou.

**Resultado obtido**
Autorização de imagem em Autorizou, sozinha, ficou em 40 de 56.

**Status**
Passou

**Evidência**
`evidencias/ct-075-filtro-relatorio-imagem.png`

#### CT-076 - Filtro por batismo nas águas
**Objetivo**
O relatório filtra por batismo.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Em Filtros, escolher batismo nas águas.

**Resultado esperado**
A tabela fica só com quem tem batismo informado.

**Resultado obtido**
Batismo nas águas em Batizados, sozinho, ficou em 11 de 56.

**Status**
Passou

**Evidência**
`evidencias/ct-076-filtro-relatorio-batismo.png`

#### CT-077 - Múltiplos filtros combinados
**Objetivo**
Dois filtros valem ao mesmo tempo.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Limpar os filtros.
2. Escolher um status e um gênero.

**Resultado esperado**
A tabela mostra só quem atende aos dois critérios.

**Resultado obtido**
Membro Ativo + Feminino + Ipatinga ficaram ativos ao mesmo tempo e a lista foi para 14 de 56. O botão mostrou Filtros (3).

**Status**
Passou

**Evidência**
`evidencias/ct-077-filtros-combinados.png`

#### CT-078 - Limpar filtros
**Objetivo**
Limpar filtros restaura a lista.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Com filtros ativos, anotar a quantidade.
2. Clicar em Limpar filtros.

**Resultado esperado**
A quantidade volta à lista completa.

**Resultado obtido**
Limpar filtros devolveu todos os campos para Todos/Todas e a lista para 56 de 56.

**Status**
Passou

**Evidência**
`evidencias/ct-078-limpar-filtros.png`

#### CT-079 - Exportar Excel sem filtros
**Objetivo**
Exportar sem filtro inclui os membros da lista completa.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Limpar filtros.
2. Clicar em Exportar Excel.
3. Abrir a aba Membros.

**Resultado esperado**
O arquivo baixa e a aba Membros tem os membros da lista sem filtro.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-079-exportar-excel-sem-filtro.png`

#### CT-080 - Exportar Excel com filtros
**Objetivo**
Exportar com filtro inclui só a lista filtrada.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Filtrar por um status.
2. Exportar Excel.
3. Conferir a aba Membros.

**Resultado esperado**
O arquivo só contém os membros do filtro ativo.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-080-exportar-excel-com-filtro.png`

#### CT-081 - Abas Membros e Resumo
**Objetivo**
O Excel tem as abas Membros e Resumo.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Abrir o arquivo exportado e ler os nomes das abas.

**Resultado esperado**
Existem as abas Membros e Resumo.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-081-abas-do-excel.png`

#### CT-082 - Acesso às funcionalidades do Super Admin
**Objetivo**
SUPER_ADMIN vê o menu completo, inclusive Tesouraria e Documentos.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Ler o menu lateral.

**Resultado esperado**
Aparecem Dashboard, Membros, Reuniões, PGMs, Ministérios, Tesouraria, Documentos, Relatórios e Configurações.

**Resultado obtido**
O menu da sessão willianc850@gmail.com mostra Dashboard, Membros, Reuniões, PGMs, Ministérios, Tesouraria, Documentos, Relatórios e Configurações.

**Status**
Passou

**Evidência**
`evidencias/ct-082-menu-super-admin.png`

#### CT-083 - Seção Usuários do sistema
**Objetivo**
SUPER_ADMIN vê a gestão de usuários.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Abrir /configuracoes.
2. Localizar Usuários do sistema.

**Resultado esperado**
A seção está visível.

**Resultado obtido**
Configurações mostra a seção Usuários do sistema, com Novo usuário, papéis e o vínculo de ficha. A sessão aparece como Super Admin.

**Status**
Passou

**Evidência**
`evidencias/ct-083-secao-usuarios.png`

#### CT-084 - Criar, alterar role e excluir usuários
**Objetivo**
SUPER_ADMIN cria, muda a role e exclui um usuário de teste.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Convidar um usuário ct-role@teste.com como USER.
2. Alterar a role desse usuário.
3. Excluir esse usuário e confirmar.

**Resultado esperado**
O convite entra na lista, a role muda e a exclusão confirmada tira o usuário da lista. A conta do próprio Super Admin não é usada nesse passo.

**Resultado obtido**
Não executado. Criar, trocar papel ou excluir usuário mexeria em contas reais ou enviaria convite.

**Status**
Bloqueado

**Evidência**
`evidencias/ct-084-gerenciar-usuarios.png`

#### CT-085 - Excluir membros
**Objetivo**
SUPER_ADMIN vê Excluir no perfil.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Abrir o perfil de um membro.

**Resultado esperado**
O botão Excluir está visível. Não confirmar a exclusão neste caso.

**Resultado obtido**
O perfil do membro exibe o botão Excluir para esta sessão de SUPER_ADMIN.

**Status**
Passou

**Evidência**
`evidencias/ct-085-super-admin-excluir-membro.png`

#### CT-086 - Cadastrar novos membros
**Objetivo**
SUPER_ADMIN acessa o cadastro de membro.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Em /membros, clicar em Novo membro.

**Resultado esperado**
Abre /membros/novo, sem a mensagem de acesso restrito.

**Resultado obtido**
O formulário Novo membro abriu e o cadastro de CT Membro Teste foi salvo. A lista passou de 55 para 56 cadastrados.

**Status**
Passou

**Evidência**
`evidencias/ct-086-super-admin-cadastrar-membro.png`

#### CT-087 - Editar qualquer membro
**Objetivo**
ADMIN edita o perfil de um membro qualquer.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de ADMIN (diretoria@teste.com).

**Passos**
1. Abrir o perfil de um membro que não é o próprio usuário.
2. Clicar em Editar.

**Resultado esperado**
A tela de edição abre.

**Resultado obtido**
Não executado. A sessão disponível é SUPER_ADMIN. As contas diretoria@teste.com, tesoureiro@teste.com e usuario@teste.com não autenticam neste Supabase.

**Status**
Bloqueado

**Evidência**
`evidencias/ct-087-admin-editar-qualquer-membro.png`

#### CT-088 - Cadastrar novos membros como admin
**Objetivo**
ADMIN vê Novo membro.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de ADMIN.

**Passos**
1. Abrir /membros.

**Resultado esperado**
O botão Novo membro aparece.

**Resultado obtido**
Não executado. Sem sessão de ADMIN.

**Status**
Bloqueado

**Evidência**
`evidencias/ct-088-admin-cadastrar-membro.png`

#### CT-089 - Seção de usuários limitada
**Objetivo**
ADMIN vê Usuários do sistema, cria só USER e só enxerga quem ele mesmo criou.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de ADMIN.

**Passos**
1. Abrir /configuracoes.
2. Abrir o convite e olhar as roles oferecidas.

**Resultado esperado**
A seção aparece. O seletor de role do convite não oferece ADMIN nem Tesoureiro para quem não é Super Admin. A lista não mostra usuários criados por outra pessoa.

**Resultado obtido**
Não executado. Sem sessão de ADMIN.

**Status**
Bloqueado

**Evidência**
`evidencias/ct-089-admin-usuarios-limitados.png`

#### CT-090 - Não exclui membros
**Objetivo**
ADMIN não vê Excluir no perfil do membro.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de ADMIN.

**Passos**
1. Abrir o perfil de um membro.

**Resultado esperado**
Não há botão Excluir.

**Resultado obtido**
Não executado. Sem sessão de ADMIN.

**Status**
Bloqueado

**Evidência**
`evidencias/ct-090-admin-nao-exclui-membro.png`

#### CT-091 - Telas permitidas ao usuário
**Objetivo**
USER consulta membros, PGMs e ministérios. Não vê Reuniões, Relatórios, Tesouraria nem Documentos.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de USER (usuario@teste.com).

**Passos**
1. Ler o menu.
2. Abrir direto /reunioes e /relatorios.

**Resultado esperado**
O menu não tem Reuniões, Relatórios, Tesouraria nem Documentos. A URL direta mostra Acesso restrito.

**Resultado obtido**
Não executado. Sem sessão de USER.

**Status**
Bloqueado

**Evidência**
`evidencias/ct-091-usuario-telas-permitidas.png`

#### CT-092 - Sem botão Novo membro
**Objetivo**
USER não cadastra membro.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de USER.

**Passos**
1. Abrir /membros.

**Resultado esperado**
Não há botão Novo membro.

**Resultado obtido**
Não executado. Sem sessão de USER.

**Status**
Bloqueado

**Evidência**
`evidencias/ct-092-usuario-sem-novo-membro.png`

#### CT-093 - Sem botão Excluir
**Objetivo**
USER não exclui membro.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de USER.

**Passos**
1. Abrir um perfil.

**Resultado esperado**
Não há botão Excluir.

**Resultado obtido**
Não executado. Sem sessão de USER.

**Status**
Bloqueado

**Evidência**
`evidencias/ct-093-usuario-sem-excluir.png`

#### CT-094 - Sem Editar no registro de outro membro
**Objetivo**
USER não edita a ficha de outra pessoa.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de USER.

**Passos**
1. Abrir o perfil de um membro que não está vinculado a essa conta.

**Resultado esperado**
Não há botão Editar.

**Resultado obtido**
Não executado. Sem sessão de USER.

**Status**
Bloqueado

**Evidência**
`evidencias/ct-094-usuario-nao-edita-outros.png`

#### CT-095 - Editar o próprio registro
**Objetivo**
USER edita a própria ficha quando membros.user_id está preenchido.

**Pré-condição**
- Aplicação em http://localhost:3000.
- USER com ficha vinculada.

**Passos**
1. Abrir o perfil do membro ligado a essa conta.

**Resultado esperado**
O botão Editar aparece. Se a conta de teste não tiver ficha vinculada, o caso fica bloqueado.

**Resultado obtido**
Não executado. Sem sessão de USER.

**Status**
Bloqueado

**Evidência**
`evidencias/ct-095-usuario-edita-o-proprio.png`

#### CT-096 - Sem seção de usuários
**Objetivo**
USER não gerencia usuários.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de USER.

**Passos**
1. Abrir /configuracoes.

**Resultado esperado**
A seção Usuários do sistema não aparece.

**Resultado obtido**
Não executado. Sem sessão de USER.

**Status**
Bloqueado

**Evidência**
`evidencias/ct-096-usuario-sem-secao-de-usuarios.png`

#### CT-097 - Alterar e-mail da conta
**Objetivo**
O formulário de e-mail aceita a alteração sem trocar o login de imediato para um endereço confirmado.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Em /configuracoes, no e-mail da conta, informar outro endereço e salvar.
2. Não confirmar o link enviado, para não perder o login.
3. Deixar o e-mail original no campo se a tela permitir reverter antes da confirmação.

**Resultado esperado**
A tela confirma o pedido ou explica que é preciso verificar a caixa de entrada. A sessão atual continua utilizável.

**Resultado obtido**
Não executado. A troca de e-mail seria na conta real willianc850@gmail.com.

**Status**
Bloqueado

**Evidência**
`evidencias/ct-097-alterar-email.png`

#### CT-098 - Alterar senha com confirmação correta
**Objetivo**
Senha nova e confirmação iguais, com 6 ou mais caracteres, são aceitas.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Usar a conta de teste e devolver a senha original ao final.

**Passos**
1. Em Alterar senha, informar a mesma senha nova nos dois campos.
2. Salvar.
3. Entrar de novo e restaurar a senha anterior.

**Resultado esperado**
Aparece Senha atualizada com sucesso. O login seguinte aceita a senha nova, e a senha original volta no fim do caso.

**Resultado obtido**
Não executado. A troca de senha seria na conta real e o retorno para 123456** não foi arriscado nesta rodada.

**Status**
Bloqueado

**Evidência**
`evidencias/ct-098-alterar-senha.png`

#### CT-099 - Senhas diferentes
**Objetivo**
Confirmação diferente da senha nova é rejeitada.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Informar uma senha nova e outra confirmação.
2. Salvar.

**Resultado esperado**
A mensagem é As senhas não coincidem. A senha atual não muda.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-099-senhas-diferentes.png`

#### CT-100 - Senha com menos de 6 caracteres
**Objetivo**
Senha curta é rejeitada.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Informar 12345 nos dois campos.
2. Salvar.

**Resultado esperado**
A mensagem é Mínimo 6 caracteres. A senha atual não muda.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-100-senha-curta.png`

#### CT-101 - Badge do nível de acesso
**Objetivo**
O badge mostra a role de quem está logado.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Em /configuracoes, ler Seu nível de acesso.

**Resultado esperado**
O texto corresponde à role da sessão. Para SUPER_ADMIN, Super Admin.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-101-selo-de-acesso.png`

#### CT-102 - Super Admin cria usuário USER
**Objetivo**
O convite com role USER entra na lista.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Em Usuários do sistema, convidar ct-user@teste.com como Usuário.

**Resultado esperado**
O usuário aparece na lista como Usuário, com convite pendente.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-102-criar-usuario.png`

#### CT-103 - Super Admin cria usuário ADMIN
**Objetivo**
O convite pode ser criado como Admin.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Convidar ct-admin@teste.com como Admin.

**Resultado esperado**
O usuário aparece na lista como Admin.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-103-criar-admin.png`

#### CT-104 - Super Admin altera a role
**Objetivo**
A role de um usuário que não é Super Admin pode ser alterada.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.
- ct-admin@teste.com existe.

**Passos**
1. Mudar a role de ct-admin@teste.com para Usuário.

**Resultado esperado**
A lista passa a mostrar Usuário.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-104-alterar-papel.png`

#### CT-105 - Super Admin exclui usuário com confirmação
**Objetivo**
Excluir usuário pede confirmação.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Clicar em excluir ct-user@teste.com e cancelar.
2. Excluir de novo e confirmar.
3. Repetir a exclusão confirmada de ct-admin@teste.com.

**Resultado esperado**
Cancelar mantém o usuário. Confirmar remove da lista.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-105-excluir-usuario-com-confirmacao.png`

#### CT-106 - Impedir exclusão da própria conta
**Objetivo**
A linha do próprio Super Admin não oferece excluir.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Na lista de usuários, localizar a própria conta.

**Resultado esperado**
Não há botão de excluir nessa linha.

**Resultado obtido**
Pendente de execução em http://localhost:3000.

**Status**
Pendente

**Evidência**
`evidencias/ct-106-nao-excluir-a-propria-conta.png`

#### CT-107 - Menu lateral oculto abaixo de 1024px
**Objetivo**
Abaixo de 1024px a sidebar some.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.

**Passos**
1. Reduzir a janela para 375px de largura.
2. Observar o menu.

**Resultado esperado**
A sidebar não aparece. A navegação passa para a barra inferior.

**Resultado obtido**
Em 390px de largura, o menu lateral some. A barra inferior mostra Início, Membros e Mais.

**Status**
Passou

**Evidência**
`evidencias/ct-107-menu-lateral-oculto-no-celular.png`

#### CT-108 - Botão Mais abre o menu no mobile
**Objetivo**
No mobile o menu abre pelo botão Mais, não por um hambúrguer.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.
- Largura de 375px.

**Passos**
1. Na barra inferior, clicar em Mais.

**Resultado esperado**
O drawer abre com os itens do menu.

**Resultado obtido**
Mais abre o menu com Dashboard, Membros, Reuniões, PGMs, Ministérios, Tesouraria, Documentos, Relatórios e Configurações, e o botão Fechar menu.

**Status**
Passou

**Evidência**
`evidencias/ct-108-botao-mais-abre-o-menu.png`

#### CT-109 - Clique fora fecha o menu
**Objetivo**
O toque no overlay fecha o drawer.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.
- O drawer está aberto.

**Passos**
1. Clicar na área escura fora do drawer.

**Resultado esperado**
O drawer fecha.

**Resultado obtido**
O clique na área escurecida ao lado do menu removeu os links do menu. Ficaram a barra inferior e a lista.

**Status**
Passou

**Evidência**
`evidencias/ct-109-clique-fora-fecha-o-menu.png`

#### CT-110 - Formulário de cadastro em tela estreita
**Objetivo**
O cadastro de membro cabe na largura do celular.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.
- Largura de 375px.

**Passos**
1. Abrir /membros/novo.

**Resultado esperado**
Os campos ficam em uma coluna, sem cortar o botão Salvar para fora da tela.

**Resultado obtido**
Em 390px, Nome e Data de nascimento ficam em uma coluna. A aba Saúde & Extra termina em x=484 e Salvar membro tem 472px, terminando em x=488. Ver testes/bugs/bug-005-formulario-mobile-estoura-largura.md.

**Status**
Falhou

**Evidência**
`evidencias/ct-110-formulario-no-celular.png`

#### CT-111 - Tabela com rolagem horizontal
**Objetivo**
A tabela de membros rola na horizontal no mobile.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.
- Largura de 375px.

**Passos**
1. Abrir /membros.
2. Rolar a tabela para o lado, se a versão desktop estiver acessível, ou usar a lista mobile.

**Resultado esperado**
A lista é utilizável: ou a tabela rola na horizontal, ou a lista mobile mostra os membros sem estourar a largura.

**Resultado obtido**
Em 390px, /membros mostra cards (nome, status, telefone e ações) em vez da tabela larga. A lista cabe na largura e mostra 56 cadastrados.

**Status**
Passou

**Evidência**
`evidencias/ct-111-lista-no-celular.png`

#### CT-112 - Cards do dashboard empilhados
**Objetivo**
Os cards do dashboard se reorganizam em tela estreita.

**Pré-condição**
- Aplicação em http://localhost:3000.
- Sessão de SUPER_ADMIN.
- Largura de 375px.

**Passos**
1. Abrir /dashboard.

**Resultado esperado**
Os cards de resumo ficam em duas colunas ou empilhados, sem sobreposição.

**Resultado obtido**
Em 390px, os cards ficam em duas colunas, sem sobreposição: 56 total, 36 ativos, 0 visitantes, 0 afastados, 1 PGM e 7 ministérios.

**Status**
Passou

**Evidência**
`evidencias/ct-112-cards-no-celular.png`

## 3. Testes de CRUD por Módulo

### 3.1 Membros

#### CREATE — Cadastro de membro

**TC-MEM-001** — Cadastro mínimo (apenas nome)
```
Pré-condição: usuário logado como ADMIN ou SUPER_ADMIN
Ação: Preencher apenas "Nome completo" e salvar
Resultado: Membro criado com status "Membro Ativo" por padrão
```

**TC-MEM-002** — Cadastro completo
```
Pré-condição: usuário logado como ADMIN
Ação: Preencher todas as 5 abas e salvar
Resultado: Todos os campos salvos corretamente, visíveis no perfil
```

**TC-MEM-003** — Busca automática de CEP
```
Pré-condição: Aba "Contato" aberta
Ação: Digitar CEP válido (ex: 30130-010)
Resultado: Campos Rua, Bairro e Cidade preenchidos automaticamente
Verificar: ✓ aparece no campo CEP
```

**TC-MEM-004** — CEP inválido
```
Ação: Digitar CEP inexistente (ex: 99999-999)
Resultado: Campos de endereço permanecem em branco (sem erro visual)
```

**TC-MEM-005** — Máscara de telefone
```
Ação: Digitar "31999998888" no campo telefone
Resultado: Campo exibe "(31) 99999-8888"
```

**TC-MEM-006** — Admissão por ano (sem dia/mês)
```
Ação: Marcar "Não lembro o dia e mês" na data de admissão
Resultado: Campo de data some, select de ano aparece
Salvar: Ano salvo corretamente no banco
```

#### READ — Listagem e perfil

**TC-MEM-010** — Busca por nome
```
Ação: Digitar parte do nome no campo de busca
Resultado: Lista filtra em tempo real
```

**TC-MEM-011** — Busca por telefone
```
Ação: Digitar DDD e número no campo de busca
Resultado: Membro correspondente aparece
```

**TC-MEM-012** — Filtro por status
```
Ação: Selecionar "Pastor" no filtro de status
Resultado: Apenas membros com status "Pastor" aparecem
```

**TC-MEM-013** — Perfil completo
```
Ação: Clicar em "Ver" em qualquer membro
Resultado: Todas as seções (Pessoal, Contato, Família, Igreja, Saúde) visíveis
Verificar: Botão WhatsApp abre wa.me com número correto
Verificar: Botão e-mail abre cliente de e-mail
```

#### UPDATE — Edição

**TC-MEM-020** — Edição de campo simples
```
Ação: Editar telefone e salvar
Resultado: Novo telefone visível no perfil imediatamente
```

**TC-MEM-021** — Troca de status
```
Ação: Mudar status de "Membro Ativo" para "Afastado"
Resultado: Badge de status atualiza na lista e no perfil
```

**TC-MEM-022** — Campos vazios viram null
```
Ação: Apagar o conteúdo de um campo opcional e salvar
Resultado: Campo mostra "—" no perfil (não string vazia)
```

#### DELETE

**TC-MEM-030** — Exclusão com confirmação
```
Pré-condição: logado como SUPER_ADMIN
Ação: Clicar em "Excluir" no perfil
Resultado: Modal de confirmação aparece
Confirmar: Membro removido, redirecionado para /membros
```

**TC-MEM-031** — Botão excluir invisível para não-SUPER_ADMIN
```
Pré-condição: logado como ADMIN ou USER
Verificar: Botão "Excluir" não aparece no perfil de nenhum membro
```

---

### 3.2 PGMs (Células)

**TC-PGM-001** — Criar PGM com líder
```
Ação: Criar PGM selecionando um líder existente
Resultado: Card do PGM mostra nome do líder
```

**TC-PGM-002** — Adicionar membro ao PGM
```
Ação: Dentro de um PGM, buscar e adicionar membro
Resultado: Membro aparece na lista do PGM
Verificar: Contador "X membros" incrementa
```

**TC-PGM-003** — Remover membro do PGM
```
Ação: Clicar no ícone de lixeira ao lado de um membro
Resultado: Membro removido da lista do PGM
Verificar: Membro continua existindo em /membros (não foi deletado)
```

**TC-PGM-004** — Editar informações do PGM
```
Ação: Clicar no ícone de lápis no card do PGM
Resultado: Formulário abre com dados atuais
Salvar: Dados atualizados no card
```

---

### 3.3 Ministérios

**TC-MIN-001** — Adicionar membro com função
```
Ação: Buscar membro e preencher campo "Função" (ex: "Guitarrista")
Resultado: Tag colorida "Guitarrista" aparece ao lado do nome
```

**TC-MIN-002** — Editar função inline
```
Ação: Clicar na tag de função de um membro
Resultado: Campo de texto inline aparece
Editar e pressionar Enter: Função atualizada com nova cor
```

**TC-MIN-003** — Definir líder
```
Ação: Clicar em ★ ao lado de um membro
Resultado: Estrela fica amarela, card do líder aparece no topo com coroa
```

**TC-MIN-004** — Trocar líder
```
Ação: Clicar em ★ de outro membro quando já existe um líder
Resultado: Líder anterior perde a coroa, novo líder é destacado
```

**TC-MIN-005** — Líder visível na listagem
```
Verificar: Na página /ministerios, card mostra ★ + nome do líder
```

---

### 3.4 Reuniões

**TC-REU-001** — Criar reunião de ministério
```
Ação: Selecionar tipo "Ministério" e escolher um ministério
Resultado: Campo de ministério aparece ao selecionar tipo "Ministério"
```

**TC-REU-002** — Criar reunião sem participantes
```
Ação: Criar reunião sem adicionar ninguém
Resultado: Reunião criada com 0 participantes
```

**TC-REU-003** — Gerar ATA com IA
```
Pré-condição: GROQ_API_KEY configurada, pauta preenchida
Ação: Clicar em "Gerar ATA com IA"
Resultado: Texto formal em português aparece no editor em ~3 segundos
Verificar: Texto contém título, data, participantes e tópicos da pauta
```

**TC-REU-004** — Salvar ATA editada
```
Ação: Editar o texto da ATA e clicar em "Salvar ATA"
Resultado: Texto salvo, modo edição fecha, texto editado aparece
```

**TC-REU-005** — Download de PDF
```
Pré-condição: ATA salva
Ação: Clicar em "Baixar PDF"
Resultado: Arquivo .pdf é baixado com nome baseado no título da reunião
Verificar: PDF contém o texto completo da ATA
```

**TC-REU-006** — Finalizar reunião
```
Ação: Clicar em "Finalizar reunião"
Resultado: Status muda de "Rascunho" para "Finalizada"
Verificar: Badge verde "Finalizada" aparece
```

**TC-REU-007** — Confirmação de presença
```
Pré-condição: Membro com status "Pastor" vinculado ao user_id logado
Reunião finalizada
Ação: Acessar a reunião
Resultado: Botão "Confirmar minha presença" aparece
Clicar: Badge "Confirmado" aparece na lista de participantes
```

**TC-REU-008** — Filtro de data
```
Ação: Selecionar "De:" e "Até:" para um intervalo
Resultado: Apenas reuniões dentro do intervalo aparecem
Limpar: Todas as reuniões voltam a aparecer
```

---

### 3.5 Relatórios

**TC-REL-001** — Exportação sem filtros
```
Ação: Clicar em "Exportar Excel" sem filtros ativos
Resultado: Arquivo .xlsx baixado com todos os membros
Verificar: Duas abas — "Membros" e "Resumo"
```

**TC-REL-002** — Exportação com filtros
```
Ação: Filtrar por status "Pastor" e exportar
Resultado: Excel contém apenas membros com status "Pastor"
Verificar: Aba "Resumo" mostra "Status: Pastor" nos filtros aplicados
```

**TC-REL-003** — Múltiplos filtros combinados
```
Ação: Filtrar por gênero "Feminino" + integração "Concluiu"
Resultado: Lista mostra apenas mulheres que concluíram integração
```

### Casos de teste de permissão

**TC-PERM-001** — USER não vê botão "Cadastrar membro"
```
Pré-condição: Logado como USER
Verificar em /membros: Botão "Novo membro" não aparece
```

**TC-PERM-002** — USER não vê botão "Excluir" no perfil
```
Pré-condição: Logado como USER
Acessar perfil de qualquer membro
Verificar: Botão "Excluir" não aparece
```

**TC-PERM-003** — USER não vê botão "Editar" em membros de outros
```
Pré-condição: Logado como USER cujo user_id não está vinculado ao membro
Verificar: Botão "Editar" não aparece no perfil
```

**TC-PERM-004** — USER vê botão "Editar" no próprio registro
```
Pré-condição: USER com user_id vinculado a um membro
Acessar perfil do próprio membro
Verificar: Botão "Editar" aparece
```

**TC-PERM-005** — USER não vê seção de usuários em Configurações
```
Pré-condição: Logado como USER
Verificar em /configuracoes: Seção "Usuários do sistema" não aparece
```

**TC-PERM-006** — ADMIN não consegue criar usuário via API
```
Pré-condição: Logado como ADMIN
Tentar chamar POST /api/admin/criar-usuario
Resultado esperado: HTTP 403 Forbidden
```