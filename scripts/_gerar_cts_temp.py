# -*- coding: utf-8 -*-
from pathlib import Path

BASE = "http://localhost:3000"

def caso(num, titulo, objetivo, pre, passos, esperado, evidencia):
    pre_txt = "\n".join(f"- {p}" for p in pre)
    passos_txt = "\n".join(f"{i}. {p}" for i, p in enumerate(passos, 1))
    return f"""#### CT-{num:03d} - {titulo}
**Objetivo**
{objetivo}

**Pré-condição**
{pre_txt}

**Passos**
{passos_txt}

**Resultado esperado**
{esperado}

**Resultado obtido**
Pendente de execução em {BASE}.

**Status**
Pendente

**Evidência**
`evidence/{evidencia}`

"""

PRE_SA = [
    f"Aplicação em {BASE}.",
    "Sessão de SUPER_ADMIN.",
]
PRE_MEMBROS = PRE_SA + ["Existe ao menos um membro na lista."]

casos = []
def add(*a):
    casos.append(caso(*a))

add(16, "Busca por telefone",
    "A lista de membros filtra pelo telefone digitado.",
    PRE_MEMBROS + ["Um membro tem telefone preenchido."],
    ["Abrir /membros.",
     "No campo Buscar por nome, e-mail ou telefone, digitar parte do telefone desse membro.",
     "Conferir a lista."],
    "Só aparecem membros cujo telefone contém o texto.",
    "ct-016-search-by-phone.png")

add(17, "Filtro por status de membresia",
    "O filtro de status restringe a lista.",
    PRE_MEMBROS,
    ["Abrir /membros.",
     "No filtro de status, escolher Membro Ativo.",
     "Conferir que as linhas restantes têm esse status.",
     "Voltar para Todos os status."],
    "A lista mostra apenas o status escolhido e volta ao total ao limpar o filtro.",
    "ct-017-filter-by-status.png")

add(18, "Exibição do bairro na coluna da tabela",
    "A tabela de membros mostra o bairro.",
    PRE_MEMBROS,
    ["Abrir /membros no desktop.",
     "Localizar a coluna Bairro."],
    "Cada linha mostra o bairro do membro, ou — quando o campo está vazio.",
    "ct-018-neighborhood-column.png")

add(19, "Perfil completo com todas as seções visíveis",
    "O perfil do membro mostra as seções gravadas no cadastro.",
    PRE_MEMBROS,
    ["Abrir /membros e entrar no perfil de um membro.",
     "Percorrer Informações pessoais, Contato e endereço, Família, Dados eclesiásticos e Saúde e informações extras."],
    "As cinco seções aparecem. Campo preenchido mostra o valor; campo vazio mostra —.",
    "ct-019-full-profile.png")

add(20, "Foto de perfil exibida corretamente",
    "A foto salva no membro aparece no perfil.",
    PRE_MEMBROS,
    ["Abrir o perfil de um membro que tenha foto.",
     "Se nenhum tiver foto, registrar o estado do avatar com as iniciais."],
    "A imagem carregada aparece no topo do perfil. Sem foto, aparecem as iniciais do nome.",
    "ct-020-profile-photo.png")

add(21, "Campos carregam com dados atuais do membro",
    "A edição abre com os dados já salvos.",
    PRE_MEMBROS,
    ["No perfil, clicar em Editar.",
     "Comparar nome, telefone e status com o perfil."],
    "Os campos vêm preenchidos com os valores atuais, sem apagar o que já estava salvo.",
    "ct-021-edit-loads-current-data.png")

add(22, "Atualização de dados reflete imediatamente no perfil",
    "Uma alteração salva aparece no perfil em seguida.",
    PRE_SA + ["Usar um membro de teste com prefixo CT, ou anotar o valor anterior para restaurar."],
    ["Editar a profissão do membro para CT Profissao.",
     "Salvar e voltar ao perfil.",
     "Restaurar o valor anterior."],
    "O perfil mostra CT Profissao logo após salvar.",
    "ct-022-edit-reflects-on-profile.png")

add(23, "Campos vazios salvos como traço no perfil",
    "Campo opcional em branco aparece como — no perfil.",
    PRE_SA,
    ["Editar um membro de teste e deixar Naturalidade em branco.",
     "Salvar e abrir o perfil."],
    "Naturalidade exibe —.",
    "ct-023-empty-fields-as-dash.png")

add(24, "Troca de foto de perfil",
    "É possível substituir a foto na edição.",
    PRE_SA,
    ["Em Editar, na aba Pessoal, enviar uma imagem JPEG ou PNG de até 5 MB.",
     "Salvar e abrir o perfil."],
    "O perfil passa a mostrar a imagem nova.",
    "ct-024-change-profile-photo.png")

add(25, "Modal de confirmação antes de excluir",
    "Excluir um membro pede confirmação.",
    PRE_SA,
    ["Abrir o perfil de um membro.",
     "Clicar em Excluir.",
     "Não confirmar ainda."],
    "Abre um diálogo de confirmação. O membro continua na lista enquanto a exclusão não é confirmada.",
    "ct-025-delete-confirmation-modal.png")

add(26, "Membro removido da lista após confirmação",
    "Confirmar a exclusão tira o membro da lista.",
    PRE_SA + ["O membro excluído é um registro criado para o teste, com prefixo CT."],
    ["No diálogo de exclusão, confirmar.",
     "Voltar para /membros e buscar o nome."],
    "O membro CT não aparece mais na lista.",
    "ct-026-member-removed-from-list.png")

add(27, "Cancelamento não exclui o membro",
    "Cancelar o diálogo mantém o membro.",
    PRE_SA,
    ["Abrir Excluir no perfil de um membro que deve permanecer.",
     "Cancelar.",
     "Buscar o nome em /membros."],
    "O membro continua na lista.",
    "ct-027-cancel-delete.png")

add(28, "Criar PGM",
    "Criar um PGM com nome, líder, bairro, dia e horário.",
    PRE_SA,
    ["Abrir /pgm.",
     "Clicar em Novo PGM.",
     "Preencher nome CT PGM, líder, bairro, dia e horário.",
     "Clicar em Criar PGM."],
    "O card CT PGM aparece na listagem com os dados informados.",
    "ct-028-create-pgm.png")

add(29, "Editar PGM",
    "Alterar um PGM existente.",
    PRE_SA + ["O PGM CT PGM existe."],
    ["Abrir a edição do CT PGM.",
     "Mudar o bairro e salvar."],
    "O card mostra o bairro novo.",
    "ct-029-edit-pgm.png")

add(30, "Excluir PGM com confirmação",
    "Excluir o PGM de teste só depois de confirmar.",
    PRE_SA + ["O PGM CT PGM existe."],
    ["Acionar excluir no CT PGM.",
     "Cancelar e confirmar que o card permanece.",
     "Excluir de novo e confirmar."],
    "O cancelamento mantém o PGM. A confirmação remove o card.",
    "ct-030-delete-pgm.png")

add(31, "Adicionar membro a um PGM",
    "Vincular um membro ao PGM pela busca de nome.",
    PRE_SA + ["Existe um PGM e um membro."],
    ["Abrir o detalhe do PGM.",
     "Buscar um membro pelo nome e adicionar."],
    "O membro aparece na lista do PGM e continua em /membros.",
    "ct-031-add-member-to-pgm.png")

add(32, "Remover membro do PGM",
    "Tirar o vínculo não apaga o membro do sistema.",
    PRE_SA + ["O membro está no PGM."],
    ["Remover o membro do PGM.",
     "Buscar o mesmo nome em /membros."],
    "Some do PGM e permanece na lista de membros.",
    "ct-032-remove-member-from-pgm.png")

add(33, "Contador de membros do PGM",
    "O número de membros do PGM acompanha inclusão e remoção.",
    PRE_SA,
    ["Anotar o contador.",
     "Adicionar um membro e reler o contador.",
     "Remover o membro e reler o contador."],
    "O contador sobe um ao adicionar e volta ao valor anterior ao remover.",
    "ct-033-pgm-member-counter.png")

add(34, "Líder no card do PGM",
    "O card da listagem mostra o líder escolhido.",
    PRE_SA,
    ["Abrir /pgm.",
     "Ler a linha Líder do card."],
    "O nome exibido é o líder salvo no PGM.",
    "ct-034-pgm-leader-on-card.png")

add(35, "Criar ministério",
    "Criar um ministério com nome e descrição.",
    PRE_SA,
    ["Abrir /ministerios.",
     "Informar nome CT Ministerio e uma descrição.",
     "Salvar."],
    "O card CT Ministerio aparece com a descrição.",
    "ct-035-create-ministry.png")

add(36, "Editar ministério",
    "Alterar nome ou descrição.",
    PRE_SA + ["CT Ministerio existe."],
    ["Editar a descrição e salvar."],
    "O card mostra a descrição nova.",
    "ct-036-edit-ministry.png")

add(37, "Excluir ministério com confirmação",
    "A exclusão do ministério de teste pede confirmação.",
    PRE_SA,
    ["Acionar excluir em CT Ministerio e cancelar.",
     "Excluir de novo e confirmar."],
    "Cancelar mantém o card. Confirmar remove o ministério.",
    "ct-037-delete-ministry.png")

add(38, "Adicionar membro com função",
    "Incluir um membro no ministério com uma função.",
    PRE_SA,
    ["Abrir o detalhe de um ministério.",
     "Buscar um membro, informar a função Cantor e adicionar."],
    "O membro entra na lista com a função Cantor.",
    "ct-038-add-member-with-role.png")

add(39, "Tag colorida de função",
    "A função aparece como uma etiqueta colorida.",
    PRE_SA + ["Há um membro com função no ministério."],
    ["Na lista do ministério, observar a etiqueta da função."],
    "A função é uma tag colorida, legível, ao lado do nome.",
    "ct-039-role-tag.png")

add(40, "Editar função na lista",
    "A função pode ser alterada na própria lista.",
    PRE_SA,
    ["Na linha do membro, editar a função para Baterista e salvar."],
    "A tag passa a mostrar Baterista sem sair da página.",
    "ct-040-inline-role-edit.png")

add(41, "Definir líder pela estrela",
    "O clique na estrela define o líder.",
    PRE_SA,
    ["Na lista do ministério, clicar na estrela de um membro."],
    "Esse membro fica marcado como líder.",
    "ct-041-set-leader-star.png")

add(42, "Trocar líder",
    "O líder anterior perde o destaque quando outro é escolhido.",
    PRE_SA + ["O ministério tem ao menos dois membros."],
    ["Marcar um segundo membro como líder."],
    "O novo líder recebe a coroa. O anterior deixa de ser líder.",
    "ct-042-switch-leader.png")

add(43, "Líder no card da listagem",
    "O card em /ministerios destaca o líder.",
    PRE_SA,
    ["Voltar para /ministerios e ler o card."],
    "O nome do líder atual aparece em destaque no card.",
    "ct-043-leader-on-ministry-card.png")

add(44, "Remover membro do ministério",
    "Remover o vínculo não apaga o membro do sistema.",
    PRE_SA,
    ["Remover o membro do ministério.",
     "Buscar o nome em /membros."],
    "O membro sai do ministério e continua em /membros.",
    "ct-044-remove-member-from-ministry.png")

add(45, "Criar reunião com título e data",
    "Título e data são suficientes para criar a reunião.",
    PRE_SA,
    ["Abrir /reunioes/nova.",
     "Preencher título CT Reuniao e a data.",
     "Salvar."],
    "A reunião CT Reuniao aparece na lista.",
    "ct-045-create-meeting.png")

add(46, "Criar reunião de ministério",
    "Uma reunião pode ficar vinculada a um ministério.",
    PRE_SA + ["Existe um ministério."],
    ["Criar outra reunião, tipo Ministério, escolhendo o ministério.",
     "Salvar."],
    "A reunião fica ligada ao ministério escolhido.",
    "ct-046-create-ministry-meeting.png")

add(47, "Adicionar participantes",
    "Participantes entram pela busca de nome.",
    PRE_SA,
    ["Na reunião, buscar um membro e adicioná-lo."],
    "O nome aparece na lista de participantes.",
    "ct-047-add-meeting-participants.png")

add(48, "Remover participante antes de salvar",
    "Dá para tirar um participante da lista antes de gravar.",
    PRE_SA,
    ["Adicionar um participante.",
     "Removê-lo antes de salvar.",
     "Salvar e reabrir."],
    "O participante removido não fica gravado na reunião.",
    "ct-048-remove-participant-before-save.png")

add(49, "Filtro por tipo de reunião",
    "A lista filtra por tipo.",
    PRE_SA + ["Existe reunião de mais de um tipo, ou ao menos Diretoria."],
    ["Em /reunioes, filtrar por Diretoria.",
     "Conferir as linhas."],
    "Só permanecem reuniões do tipo escolhido.",
    "ct-049-filter-meeting-type.png")

add(50, "Filtro por intervalo de datas",
    "A lista respeita data inicial e final.",
    PRE_SA,
    ["Informar um intervalo que cubra a reunião CT e outro que a exclua."],
    "No intervalo que cobre, a reunião aparece. Fora dele, some.",
    "ct-050-filter-meeting-dates.png")

add(51, "Registrar ATA digitada",
    "A ATA é um texto digitado ou colado. Não há geração por IA.",
    PRE_SA,
    ["Abrir a reunião CT Reuniao.",
     "Na ATA, colar um texto curto.",
     "Clicar em Salvar ATA."],
    "O texto fica salvo. Não existe botão de gerar ATA com IA.",
    "ct-051-type-meeting-minutes.png")

add(52, "Editar texto da ATA",
    "O texto salvo pode ser alterado.",
    PRE_SA + ["A ATA da reunião CT já tem texto."],
    ["Mudar uma frase da ATA e salvar."],
    "A tela mostra o texto novo.",
    "ct-052-edit-meeting-minutes.png")

add(53, "ATA persiste ao recarregar",
    "O texto da ATA continua depois de atualizar a página.",
    PRE_SA,
    ["Recarregar a página da reunião."],
    "A ATA continua com o último texto salvo.",
    "ct-053-minutes-persist-after-reload.png")

add(54, "Download do PDF da ATA",
    "A ATA salva pode ser baixada em PDF.",
    PRE_SA,
    ["Clicar em baixar o PDF da ATA."],
    "O navegador baixa um PDF cujo nome começa com ata-.",
    "ct-054-download-minutes-pdf.png")

add(55, "Finalizar reunião",
    "Finalizar muda o status para Finalizada.",
    PRE_SA,
    ["Clicar em Finalizar reunião e confirmar."],
    "O status da reunião passa a Finalizada.",
    "ct-055-finish-meeting.png")

add(56, "Confirmação de presença para status permitido",
    "Pastor, Diretoria e Líder de Ministério veem Confirmar presença depois que a reunião está finalizada.",
    PRE_SA + ["A reunião está finalizada e o usuário logado está vinculado a um membro com um desses status."],
    ["Abrir a reunião finalizada com essa sessão.",
     "Procurar Confirmar presença."],
    "O botão aparece para Pastor, Diretoria ou Líder de Ministério.",
    "ct-056-attendance-for-allowed-status.png")

add(57, "Confirmação registra data e hora",
    "Confirmar presença grava data e hora.",
    PRE_SA + ["O botão Confirmar presença está visível."],
    ["Clicar em Confirmar presença.",
     "Ler o registro na lista de participantes."],
    "A linha mostra a data e a hora da confirmação.",
    "ct-057-attendance-timestamp.png")

add(58, "Sem botão de confirmação para outro status",
    "Membro Ativo, Congregado ou sessão sem vínculo não vê o botão.",
    ["Aplicação em " + BASE + ".",
     "Sessão de um membro que não é Pastor, Diretoria nem Líder de Ministério, ou sessão sem ficha vinculada."],
    ["Abrir a mesma reunião finalizada.",
     "Procurar Confirmar presença."],
    "O botão não aparece.",
    "ct-058-attendance-hidden-for-other-status.png")

add(59, "Excluir reunião com confirmação",
    "Excluir a reunião de teste pede confirmação.",
    PRE_SA,
    ["Na reunião CT, acionar excluir e cancelar.",
     "Excluir de novo e confirmar.",
     "Buscar CT Reuniao na lista."],
    "Cancelar mantém a reunião. Confirmar remove da lista.",
    "ct-059-delete-meeting.png")

add(60, "Cards de resumo",
    "Os cards mostram total, membros ativos, visitantes e afastados.",
    PRE_SA,
    ["Abrir /dashboard.",
     "Ler Total de membros, Membros ativos, Visitantes e Afastados.",
     "Comparar o total com a quantidade em /membros."],
    "O total de membros coincide com a lista. Ativos são status Membro Ativo. Visitantes são status Visitante. Afastados são status Afastado.",
    "ct-060-dashboard-summary-cards.png")

add(61, "Gráfico de status de membresia",
    "O gráfico de status renderiza.",
    PRE_SA,
    ["Em /dashboard, localizar Status de membresia."],
    "O gráfico aparece, ou a mensagem Sem dados quando não há status para plotar. A página não quebra.",
    "ct-061-membership-status-chart.png")

add(62, "Gráfico de gênero",
    "O gráfico de gênero renderiza.",
    PRE_SA,
    ["Localizar Distribuição por gênero."],
    "O gráfico aparece, ou Sem dados. A página não quebra.",
    "ct-062-gender-chart.png")

add(63, "Gráfico de faixa etária",
    "O gráfico de faixa etária renderiza.",
    PRE_SA,
    ["Localizar Faixa etária."],
    "O gráfico aparece, ou Sem dados de nascimento. A página não quebra.",
    "ct-063-age-chart.png")

add(64, "Gráfico de escolaridade",
    "O gráfico de escolaridade renderiza.",
    PRE_SA,
    ["Localizar Escolaridade."],
    "O gráfico aparece, ou Sem dados. A página não quebra.",
    "ct-064-education-chart.png")

add(65, "Gráfico de principais bairros",
    "O gráfico de bairros renderiza.",
    PRE_SA,
    ["Localizar Principais bairros."],
    "O gráfico aparece, ou Sem dados de bairro. A página não quebra.",
    "ct-065-neighborhood-chart.png")

add(66, "Gráfico de novos membros",
    "O gráfico dos últimos 6 meses renderiza.",
    PRE_SA,
    ["Localizar Novos membros (últimos 6 meses)."],
    "O gráfico aparece, ou Sem admissões registradas. A página não quebra.",
    "ct-066-monthly-growth-chart.png")

add(67, "Gráficos sem dados",
    "Com a lista de membros vazia, os gráficos mostram estado vazio sem erro.",
    PRE_SA,
    ["Não apagar os membros do banco local.",
     "Registrar se o estado vazio pode ser observado sem zerar a base."],
    "Sem membros, cada gráfico mostra Sem dados (ou o texto vazio próprio) e o dashboard não entra em erro. Se a base local tiver membros, o caso fica bloqueado para não apagá-los.",
    "ct-067-empty-dashboard.png")

add(68, "Tabela com os membros",
    "O relatório lista os membros.",
    PRE_SA,
    ["Abrir /relatorios.",
     "Comparar a quantidade com /membros."],
    "A tabela carrega os membros sem erro.",
    "ct-068-report-table.png")

add(69, "Filtro por status",
    "O relatório filtra por status.",
    PRE_SA,
    ["Abrir Filtros.",
     "Escolher Membro Ativo."],
    "A tabela fica só com Membro Ativo.",
    "ct-069-report-filter-status.png")

add(70, "Filtro por gênero",
    "O relatório filtra por gênero.",
    PRE_SA,
    ["Em Filtros, escolher Feminino."],
    "A tabela fica só com o gênero escolhido.",
    "ct-070-report-filter-gender.png")

add(71, "Filtro por escolaridade",
    "O relatório filtra por escolaridade.",
    PRE_SA,
    ["Em Filtros, escolher uma escolaridade."],
    "A tabela fica só com essa escolaridade.",
    "ct-071-report-filter-education.png")

add(72, "Filtro por cidade",
    "O relatório filtra por cidade.",
    PRE_SA,
    ["Em Filtros, informar uma cidade que exista na base."],
    "A tabela fica só com essa cidade.",
    "ct-072-report-filter-city.png")

add(73, "Filtro por tem filhos",
    "O relatório filtra por quem tem filhos.",
    PRE_SA,
    ["Em Filtros, escolher Sim em tem filhos."],
    "A tabela fica só com membros marcados como tendo filhos.",
    "ct-073-report-filter-children.png")

add(74, "Filtro por integração concluída",
    "O relatório filtra por integração.",
    PRE_SA,
    ["Em Filtros, escolher integração concluída."],
    "A tabela fica só com quem concluiu a integração.",
    "ct-074-report-filter-integration.png")

add(75, "Filtro por autorização de imagem",
    "O relatório filtra por autorização de imagem.",
    PRE_SA,
    ["Em Filtros, escolher autorização de imagem Sim."],
    "A tabela fica só com quem autorizou.",
    "ct-075-report-filter-image.png")

add(76, "Filtro por batismo nas águas",
    "O relatório filtra por batismo.",
    PRE_SA,
    ["Em Filtros, escolher batismo nas águas."],
    "A tabela fica só com quem tem batismo informado.",
    "ct-076-report-filter-baptism.png")

add(77, "Múltiplos filtros combinados",
    "Dois filtros valem ao mesmo tempo.",
    PRE_SA,
    ["Limpar os filtros.",
     "Escolher um status e um gênero."],
    "A tabela mostra só quem atende aos dois critérios.",
    "ct-077-combined-filters.png")

add(78, "Limpar filtros",
    "Limpar filtros restaura a lista.",
    PRE_SA,
    ["Com filtros ativos, anotar a quantidade.",
     "Clicar em Limpar filtros."],
    "A quantidade volta à lista completa.",
    "ct-078-clear-filters.png")

add(79, "Exportar Excel sem filtros",
    "Exportar sem filtro inclui os membros da lista completa.",
    PRE_SA,
    ["Limpar filtros.",
     "Clicar em Exportar Excel.",
     "Abrir a aba Membros."],
    "O arquivo baixa e a aba Membros tem os membros da lista sem filtro.",
    "ct-079-export-excel-unfiltered.png")

add(80, "Exportar Excel com filtros",
    "Exportar com filtro inclui só a lista filtrada.",
    PRE_SA,
    ["Filtrar por um status.",
     "Exportar Excel.",
     "Conferir a aba Membros."],
    "O arquivo só contém os membros do filtro ativo.",
    "ct-080-export-excel-filtered.png")

add(81, "Abas Membros e Resumo",
    "O Excel tem as abas Membros e Resumo.",
    PRE_SA,
    ["Abrir o arquivo exportado e ler os nomes das abas."],
    "Existem as abas Membros e Resumo.",
    "ct-081-excel-sheets.png")

add(82, "Acesso às funcionalidades do Super Admin",
    "SUPER_ADMIN vê o menu completo, inclusive Tesouraria e Documentos.",
    PRE_SA,
    ["Ler o menu lateral."],
    "Aparecem Dashboard, Membros, Reuniões, PGMs, Ministérios, Tesouraria, Documentos, Relatórios e Configurações.",
    "ct-082-super-admin-menu.png")

add(83, "Seção Usuários do sistema",
    "SUPER_ADMIN vê a gestão de usuários.",
    PRE_SA,
    ["Abrir /configuracoes.",
     "Localizar Usuários do sistema."],
    "A seção está visível.",
    "ct-083-users-section.png")

add(84, "Criar, alterar role e excluir usuários",
    "SUPER_ADMIN cria, muda a role e exclui um usuário de teste.",
    PRE_SA,
    ["Convidar um usuário ct-role@teste.com como USER.",
     "Alterar a role desse usuário.",
     "Excluir esse usuário e confirmar."],
    "O convite entra na lista, a role muda e a exclusão confirmada tira o usuário da lista. A conta do próprio Super Admin não é usada nesse passo.",
    "ct-084-manage-users.png")

add(85, "Excluir membros",
    "SUPER_ADMIN vê Excluir no perfil.",
    PRE_SA,
    ["Abrir o perfil de um membro."],
    "O botão Excluir está visível. Não confirmar a exclusão neste caso.",
    "ct-085-super-admin-delete-member.png")

add(86, "Cadastrar novos membros",
    "SUPER_ADMIN acessa o cadastro de membro.",
    PRE_SA,
    ["Em /membros, clicar em Novo membro."],
    "Abre /membros/novo, sem a mensagem de acesso restrito.",
    "ct-086-super-admin-create-member.png")

add(87, "Editar qualquer membro",
    "ADMIN edita o perfil de um membro qualquer.",
    ["Aplicação em " + BASE + ".", "Sessão de ADMIN (diretoria@teste.com)."],
    ["Abrir o perfil de um membro que não é o próprio usuário.",
     "Clicar em Editar."],
    "A tela de edição abre.",
    "ct-087-admin-edit-any-member.png")

add(88, "Cadastrar novos membros como admin",
    "ADMIN vê Novo membro.",
    ["Aplicação em " + BASE + ".", "Sessão de ADMIN."],
    ["Abrir /membros."],
    "O botão Novo membro aparece.",
    "ct-088-admin-create-member.png")

add(89, "Seção de usuários limitada",
    "ADMIN vê Usuários do sistema, cria só USER e só enxerga quem ele mesmo criou.",
    ["Aplicação em " + BASE + ".", "Sessão de ADMIN."],
    ["Abrir /configuracoes.",
     "Abrir o convite e olhar as roles oferecidas."],
    "A seção aparece. O seletor de role do convite não oferece ADMIN nem Tesoureiro para quem não é Super Admin. A lista não mostra usuários criados por outra pessoa.",
    "ct-089-admin-limited-users.png")

add(90, "Não exclui membros",
    "ADMIN não vê Excluir no perfil do membro.",
    ["Aplicação em " + BASE + ".", "Sessão de ADMIN."],
    ["Abrir o perfil de um membro."],
    "Não há botão Excluir.",
    "ct-090-admin-cannot-delete-member.png")

add(91, "Telas permitidas ao usuário",
    "USER consulta membros, PGMs e ministérios. Não vê Reuniões, Relatórios, Tesouraria nem Documentos.",
    ["Aplicação em " + BASE + ".", "Sessão de USER (usuario@teste.com)."],
    ["Ler o menu.",
     "Abrir direto /reunioes e /relatorios."],
    "O menu não tem Reuniões, Relatórios, Tesouraria nem Documentos. A URL direta mostra Acesso restrito.",
    "ct-091-user-allowed-screens.png")

add(92, "Sem botão Novo membro",
    "USER não cadastra membro.",
    ["Aplicação em " + BASE + ".", "Sessão de USER."],
    ["Abrir /membros."],
    "Não há botão Novo membro.",
    "ct-092-user-no-new-member.png")

add(93, "Sem botão Excluir",
    "USER não exclui membro.",
    ["Aplicação em " + BASE + ".", "Sessão de USER."],
    ["Abrir um perfil."],
    "Não há botão Excluir.",
    "ct-093-user-no-delete.png")

add(94, "Sem Editar no registro de outro membro",
    "USER não edita a ficha de outra pessoa.",
    ["Aplicação em " + BASE + ".", "Sessão de USER."],
    ["Abrir o perfil de um membro que não está vinculado a essa conta."],
    "Não há botão Editar.",
    "ct-094-user-no-edit-others.png")

add(95, "Editar o próprio registro",
    "USER edita a própria ficha quando membros.user_id está preenchido.",
    ["Aplicação em " + BASE + ".", "USER com ficha vinculada."],
    ["Abrir o perfil do membro ligado a essa conta."],
    "O botão Editar aparece. Se a conta de teste não tiver ficha vinculada, o caso fica bloqueado.",
    "ct-095-user-edit-own.png")

add(96, "Sem seção de usuários",
    "USER não gerencia usuários.",
    ["Aplicação em " + BASE + ".", "Sessão de USER."],
    ["Abrir /configuracoes."],
    "A seção Usuários do sistema não aparece.",
    "ct-096-user-no-users-section.png")

add(97, "Alterar e-mail da conta",
    "O formulário de e-mail aceita a alteração sem trocar o login de imediato para um endereço confirmado.",
    PRE_SA,
    ["Em /configuracoes, no e-mail da conta, informar outro endereço e salvar.",
     "Não confirmar o link enviado, para não perder o login.",
     "Deixar o e-mail original no campo se a tela permitir reverter antes da confirmação."],
    "A tela confirma o pedido ou explica que é preciso verificar a caixa de entrada. A sessão atual continua utilizável.",
    "ct-097-change-email.png")

add(98, "Alterar senha com confirmação correta",
    "Senha nova e confirmação iguais, com 6 ou mais caracteres, são aceitas.",
    ["Aplicação em " + BASE + ".", "Usar a conta de teste e devolver a senha original ao final."],
    ["Em Alterar senha, informar a mesma senha nova nos dois campos.",
     "Salvar.",
     "Entrar de novo e restaurar a senha anterior."],
    "Aparece Senha atualizada com sucesso. O login seguinte aceita a senha nova, e a senha original volta no fim do caso.",
    "ct-098-change-password.png")

add(99, "Senhas diferentes",
    "Confirmação diferente da senha nova é rejeitada.",
    PRE_SA,
    ["Informar uma senha nova e outra confirmação.",
     "Salvar."],
    "A mensagem é As senhas não coincidem. A senha atual não muda.",
    "ct-099-password-mismatch.png")

add(100, "Senha com menos de 6 caracteres",
    "Senha curta é rejeitada.",
    PRE_SA,
    ["Informar 12345 nos dois campos.",
     "Salvar."],
    "A mensagem é Mínimo 6 caracteres. A senha atual não muda.",
    "ct-100-short-password.png")

add(101, "Badge do nível de acesso",
    "O badge mostra a role de quem está logado.",
    PRE_SA,
    ["Em /configuracoes, ler Seu nível de acesso."],
    "O texto corresponde à role da sessão. Para SUPER_ADMIN, Super Admin.",
    "ct-101-access-badge.png")

add(102, "Super Admin cria usuário USER",
    "O convite com role USER entra na lista.",
    PRE_SA,
    ["Em Usuários do sistema, convidar ct-user@teste.com como Usuário."],
    "O usuário aparece na lista como Usuário, com convite pendente.",
    "ct-102-create-user-role.png")

add(103, "Super Admin cria usuário ADMIN",
    "O convite pode ser criado como Admin.",
    PRE_SA,
    ["Convidar ct-admin@teste.com como Admin."],
    "O usuário aparece na lista como Admin.",
    "ct-103-create-admin-role.png")

add(104, "Super Admin altera a role",
    "A role de um usuário que não é Super Admin pode ser alterada.",
    PRE_SA + ["ct-admin@teste.com existe."],
    ["Mudar a role de ct-admin@teste.com para Usuário."],
    "A lista passa a mostrar Usuário.",
    "ct-104-change-role.png")

add(105, "Super Admin exclui usuário com confirmação",
    "Excluir usuário pede confirmação.",
    PRE_SA,
    ["Clicar em excluir ct-user@teste.com e cancelar.",
     "Excluir de novo e confirmar.",
     "Repetir a exclusão confirmada de ct-admin@teste.com."],
    "Cancelar mantém o usuário. Confirmar remove da lista.",
    "ct-105-delete-user-confirmation.png")

add(106, "Impedir exclusão da própria conta",
    "A linha do próprio Super Admin não oferece excluir.",
    PRE_SA,
    ["Na lista de usuários, localizar a própria conta."],
    "Não há botão de excluir nessa linha.",
    "ct-106-cannot-delete-own-account.png")

add(107, "Menu lateral oculto abaixo de 1024px",
    "Abaixo de 1024px a sidebar some.",
    PRE_SA,
    ["Reduzir a janela para 375px de largura.",
     "Observar o menu."],
    "A sidebar não aparece. A navegação passa para a barra inferior.",
    "ct-107-sidebar-hidden-mobile.png")

add(108, "Botão Mais abre o menu no mobile",
    "No mobile o menu abre pelo botão Mais, não por um hambúrguer.",
    PRE_SA + ["Largura de 375px."],
    ["Na barra inferior, clicar em Mais."],
    "O drawer abre com os itens do menu.",
    "ct-108-more-button-opens-menu.png")

add(109, "Clique fora fecha o menu",
    "O toque no overlay fecha o drawer.",
    PRE_SA + ["O drawer está aberto."],
    ["Clicar na área escura fora do drawer."],
    "O drawer fecha.",
    "ct-109-overlay-closes-menu.png")

add(110, "Formulário de cadastro em tela estreita",
    "O cadastro de membro cabe na largura do celular.",
    PRE_SA + ["Largura de 375px."],
    ["Abrir /membros/novo."],
    "Os campos ficam em uma coluna, sem cortar o botão Salvar para fora da tela.",
    "ct-110-mobile-member-form.png")

add(111, "Tabela com rolagem horizontal",
    "A tabela de membros rola na horizontal no mobile.",
    PRE_SA + ["Largura de 375px."],
    ["Abrir /membros.",
     "Rolar a tabela para o lado, se a versão desktop estiver acessível, ou usar a lista mobile."],
    "A lista é utilizável: ou a tabela rola na horizontal, ou a lista mobile mostra os membros sem estourar a largura.",
    "ct-111-mobile-table-scroll.png")

add(112, "Cards do dashboard empilhados",
    "Os cards do dashboard se reorganizam em tela estreita.",
    PRE_SA + ["Largura de 375px."],
    ["Abrir /dashboard."],
    "Os cards de resumo ficam em duas colunas ou empilhados, sem sobreposição.",
    "ct-112-mobile-dashboard-cards.png")

corpo = "".join(casos)
alvo = Path(r"c:\Willian-git\ibc-membership\testes\plano-de-testes-ibc\casos-de-teste\casos-de-teste.md")
texto = alvo.read_text(encoding="utf-8")
ini = texto.index("#### CT-019 - Perfil completo")
fim = texto.index("## 3. Testes de CRUD por Módulo")
alvo.write_text(texto[:ini] + corpo + texto[fim:], encoding="utf-8")
print(f"casos={len(casos)} chars={len(corpo)}")
