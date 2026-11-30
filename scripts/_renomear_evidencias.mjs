import { readdirSync, renameSync, readFileSync, writeFileSync, existsSync } from 'node:fs'
import { join } from 'node:path'

const raiz = 'testes/plano-de-testes-ibc/casos-de-teste'
const pastaAtual = join(raiz, 'evidence')
const pastaNova = join(raiz, 'evidencias')

const nomes = {
  'ct-001-successful-login.png': 'ct-001-login-com-sucesso.png',
  'ct-002-invalid-email-login.png': 'ct-002-login-email-invalido.png',
  'ct-003-invalid-password-login.png': 'ct-003-login-senha-invalida.png',
  'ct-004-blank-fields-login.png': 'ct-004-login-campos-em-branco.png',
  'ct-005-access-through-route-without-sessionmp4.mp4': 'ct-005-acesso-rota-sem-sessao.mp4',
  'ct-006-logout-and-session-invalidation.mp4': 'ct-006-sair-e-invalidar-sessao.mp4',
  'ct-008-save-without-filling-information.png': 'ct-008-salvar-sem-preencher.png',
  'ct-009-all-fields-filled-registration.mp4': 'ct-009-cadastro-completo.mp4',
  'ct-010-tab-navigation.mp4': 'ct-010-navegacao-entre-abas.mp4',
  'ct-011-cep-searching.png': 'ct-011-busca-de-cep.png',
  'ct-013-profile-picture-upload.mp4': 'ct-013-envio-foto-perfil.mp4',
  'ct-015-search-filter.png': 'ct-015-filtro-de-busca.png',
  'ct-016-search-by-phone.png': 'ct-016-busca-por-telefone.png',
  'ct-017-filter-by-status.png': 'ct-017-filtro-por-status.png',
  'ct-018-neighborhood-column.png': 'ct-018-coluna-bairro.png',
  'ct-019-full-profile.png': 'ct-019-perfil-completo.png',
  'ct-020-profile-photo.png': 'ct-020-foto-de-perfil.png',
  'ct-021-edit-loads-current-data.png': 'ct-021-edicao-carrega-dados.png',
  'ct-022-edit-reflects-on-profile.png': 'ct-022-edicao-reflete-no-perfil.png',
  'ct-023-empty-fields-as-dash.png': 'ct-023-campos-vazios-como-traco.png',
  'ct-024-change-profile-photo.png': 'ct-024-troca-de-foto.png',
  'ct-025-delete-confirmation-modal.png': 'ct-025-confirmacao-antes-de-excluir.png',
  'ct-026-member-removed-from-list.png': 'ct-026-membro-removido-da-lista.png',
  'ct-027-cancel-delete.png': 'ct-027-cancelar-exclusao.png',
  'ct-028-create-pgm.png': 'ct-028-criar-pgm.png',
  'ct-029-edit-pgm.png': 'ct-029-editar-pgm.png',
  'ct-030-delete-pgm.png': 'ct-030-excluir-pgm.png',
  'ct-031-add-member-to-pgm.png': 'ct-031-adicionar-membro-ao-pgm.png',
  'ct-032-remove-member-from-pgm.png': 'ct-032-remover-membro-do-pgm.png',
  'ct-033-pgm-member-counter.png': 'ct-033-contador-de-membros-do-pgm.png',
  'ct-034-pgm-leader-on-card.png': 'ct-034-lider-no-card-do-pgm.png',
  'ct-035-create-ministry.png': 'ct-035-criar-ministerio.png',
  'ct-036-edit-ministry.png': 'ct-036-editar-ministerio.png',
  'ct-037-delete-ministry.png': 'ct-037-excluir-ministerio.png',
  'ct-038-add-member-with-role.png': 'ct-038-adicionar-membro-com-funcao.png',
  'ct-039-role-tag.png': 'ct-039-tag-de-funcao.png',
  'ct-040-inline-role-edit.png': 'ct-040-editar-funcao-na-lista.png',
  'ct-041-set-leader-star.png': 'ct-041-definir-lider-pela-estrela.png',
  'ct-042-switch-leader.png': 'ct-042-trocar-lider.png',
  'ct-043-leader-on-ministry-card.png': 'ct-043-lider-no-card-do-ministerio.png',
  'ct-044-remove-member-from-ministry.png': 'ct-044-remover-membro-do-ministerio.png',
  'ct-045-create-meeting.png': 'ct-045-criar-reuniao.png',
  'ct-046-create-ministry-meeting.png': 'ct-046-criar-reuniao-de-ministerio.png',
  'ct-047-add-meeting-participants.png': 'ct-047-adicionar-participantes.png',
  'ct-048-remove-participant-before-save.png': 'ct-048-remover-participante-antes-de-salvar.png',
  'ct-049-filter-meeting-type.png': 'ct-049-filtro-por-tipo-de-reuniao.png',
  'ct-050-filter-meeting-dates.png': 'ct-050-filtro-por-datas.png',
  'ct-051-type-meeting-minutes.png': 'ct-051-registrar-ata.png',
  'ct-052-edit-meeting-minutes.png': 'ct-052-editar-ata.png',
  'ct-053-minutes-persist-after-reload.png': 'ct-053-ata-persiste-ao-recarregar.png',
  'ct-054-download-minutes-pdf.png': 'ct-054-baixar-pdf-da-ata.png',
  'ct-055-finish-meeting.png': 'ct-055-finalizar-reuniao.png',
  'ct-056-attendance-for-allowed-status.png': 'ct-056-presenca-para-status-permitido.png',
  'ct-057-attendance-timestamp.png': 'ct-057-presenca-registra-data-e-hora.png',
  'ct-058-attendance-hidden-for-other-status.png': 'ct-058-presenca-oculta-para-outro-status.png',
  'ct-059-delete-meeting.png': 'ct-059-excluir-reuniao.png',
  'ct-060-dashboard-summary-cards.png': 'ct-060-cards-de-resumo.png',
  'ct-061-membership-status-chart.png': 'ct-061-grafico-de-status.png',
  'ct-062-gender-chart.png': 'ct-062-grafico-de-genero.png',
  'ct-063-age-chart.png': 'ct-063-grafico-de-faixa-etaria.png',
  'ct-064-education-chart.png': 'ct-064-grafico-de-escolaridade.png',
  'ct-065-neighborhood-chart.png': 'ct-065-grafico-de-bairros.png',
  'ct-066-monthly-growth-chart.png': 'ct-066-grafico-de-novos-membros.png',
  'ct-067-empty-dashboard.png': 'ct-067-painel-sem-dados.png',
  'ct-068-report-table.png': 'ct-068-tabela-do-relatorio.png',
  'ct-069-report-filter-status.png': 'ct-069-filtro-relatorio-status.png',
  'ct-070-report-filter-gender.png': 'ct-070-filtro-relatorio-genero.png',
  'ct-071-report-filter-education.png': 'ct-071-filtro-relatorio-escolaridade.png',
  'ct-072-report-filter-city.png': 'ct-072-filtro-relatorio-cidade.png',
  'ct-073-report-filter-children.png': 'ct-073-filtro-relatorio-filhos.png',
  'ct-074-report-filter-integration.png': 'ct-074-filtro-relatorio-integracao.png',
  'ct-075-report-filter-image.png': 'ct-075-filtro-relatorio-imagem.png',
  'ct-076-report-filter-baptism.png': 'ct-076-filtro-relatorio-batismo.png',
  'ct-077-combined-filters.png': 'ct-077-filtros-combinados.png',
  'ct-078-clear-filters.png': 'ct-078-limpar-filtros.png',
  'ct-079-export-excel-unfiltered.png': 'ct-079-exportar-excel-sem-filtro.png',
  'ct-080-export-excel-filtered.png': 'ct-080-exportar-excel-com-filtro.png',
  'ct-081-excel-sheets.png': 'ct-081-abas-do-excel.png',
  'ct-082-super-admin-menu.png': 'ct-082-menu-super-admin.png',
  'ct-083-users-section.png': 'ct-083-secao-usuarios.png',
  'ct-084-manage-users.png': 'ct-084-gerenciar-usuarios.png',
  'ct-085-super-admin-delete-member.png': 'ct-085-super-admin-excluir-membro.png',
  'ct-086-super-admin-create-member.png': 'ct-086-super-admin-cadastrar-membro.png',
  'ct-087-admin-edit-any-member.png': 'ct-087-admin-editar-qualquer-membro.png',
  'ct-088-admin-create-member.png': 'ct-088-admin-cadastrar-membro.png',
  'ct-089-admin-limited-users.png': 'ct-089-admin-usuarios-limitados.png',
  'ct-090-admin-cannot-delete-member.png': 'ct-090-admin-nao-exclui-membro.png',
  'ct-091-user-allowed-screens.png': 'ct-091-usuario-telas-permitidas.png',
  'ct-092-user-no-new-member.png': 'ct-092-usuario-sem-novo-membro.png',
  'ct-093-user-no-delete.png': 'ct-093-usuario-sem-excluir.png',
  'ct-094-user-no-edit-others.png': 'ct-094-usuario-nao-edita-outros.png',
  'ct-095-user-edit-own.png': 'ct-095-usuario-edita-o-proprio.png',
  'ct-096-user-no-users-section.png': 'ct-096-usuario-sem-secao-de-usuarios.png',
  'ct-097-change-email.png': 'ct-097-alterar-email.png',
  'ct-098-change-password.png': 'ct-098-alterar-senha.png',
  'ct-099-password-mismatch.png': 'ct-099-senhas-diferentes.png',
  'ct-100-short-password.png': 'ct-100-senha-curta.png',
  'ct-101-access-badge.png': 'ct-101-selo-de-acesso.png',
  'ct-102-create-user-role.png': 'ct-102-criar-usuario.png',
  'ct-103-create-admin-role.png': 'ct-103-criar-admin.png',
  'ct-104-change-role.png': 'ct-104-alterar-papel.png',
  'ct-105-delete-user-confirmation.png': 'ct-105-excluir-usuario-com-confirmacao.png',
  'ct-106-cannot-delete-own-account.png': 'ct-106-nao-excluir-a-propria-conta.png',
  'ct-107-sidebar-hidden-mobile.png': 'ct-107-menu-lateral-oculto-no-celular.png',
  'ct-108-more-button-opens-menu.png': 'ct-108-botao-mais-abre-o-menu.png',
  'ct-109-overlay-closes-menu.png': 'ct-109-clique-fora-fecha-o-menu.png',
  'ct-110-mobile-member-form.png': 'ct-110-formulario-no-celular.png',
  'ct-111-mobile-table-scroll.png': 'ct-111-lista-no-celular.png',
  'ct-112-mobile-dashboard-cards.png': 'ct-112-cards-no-celular.png',
  'bug-dashboard-pgm-count.png': 'bug-contagem-de-pgms-no-painel.png',
  'bug-edit-null-date.png': 'bug-data-de-nascimento-nula.png',
}

let renomeados = 0
for (const arquivo of readdirSync(pastaAtual)) {
  const novo = nomes[arquivo]
  if (!novo || novo === arquivo) continue
  renameSync(join(pastaAtual, arquivo), join(pastaAtual, novo))
  renomeados += 1
}
renameSync(pastaAtual, pastaNova)

const apiEvidence = 'testes/api-performance/evidence'
if (existsSync(apiEvidence)) {
  renameSync(join(apiEvidence, 'screenshots'), join(apiEvidence, 'capturas'))
  renameSync(join(apiEvidence, 'findings'), join(apiEvidence, 'achados'))
  renameSync(apiEvidence, 'testes/api-performance/evidencias')
}

const alvos = [
  'testes/plano-de-testes-ibc/casos-de-teste/casos-de-teste.md',
  'testes/bugs/bug-002-data-nascimento-nula.md',
  'testes/bugs/bug-003-dashboard-conta-celulas.md',
  'testes/bugs/bug-004-filtro-status-relatorio.md',
  'testes/bugs/bug-005-formulario-mobile-estoura-largura.md',
  'testes/api-performance/README.md',
  'testes/api-performance/POSTMAN-DESKTOP.md',
  'testes/api-performance/STRATEGY.md',
]

for (const caminho of alvos) {
  let texto = readFileSync(caminho, 'utf8')
  for (const [antigo, novo] of Object.entries(nomes)) {
    texto = texto.split(antigo).join(novo)
  }
  texto = texto.split('evidence/screenshots/').join('evidencias/capturas/')
  texto = texto.split('evidence/findings/').join('evidencias/achados/')
  texto = texto.split('evidence/').join('evidencias/')
  writeFileSync(caminho, texto)
}

console.log('arquivos renomeados', renomeados)
