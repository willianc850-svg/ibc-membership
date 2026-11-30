import { readFileSync, writeFileSync } from 'node:fs'

const path = 'testes/plano-de-testes-ibc/casos-de-teste/casos-de-teste.md'
let text = readFileSync(path, 'utf8')

const updates = {
  'CT-016': ['Busca por "99996" em /membros mostrou somente Célia Soares Brito Atela, telefone (31) 99996-2816.', 'Passou'],
  'CT-017': ['Filtro "Líder de Ministério" deixou exatamente 5 linhas, todas com esse status: Alessandra Lombardi Siqueira, Elaine Franciny Santos Jardim, Kiviny Brito Miranda Martins, Leandro Da Silva Cruz e Thalyta Marques Carvalho de Moura.', 'Passou'],
  'CT-018': ['A coluna Bairro aparece na lista. Célia Soares Brito Atela está com Centro. Quando o bairro está vazio, a célula mostra —.', 'Passou'],
  'CT-019': ['O perfil de Alessandra Lombardi Siqueira exibe Informações pessoais, Contato e endereço, Família, Dados eclesiásticos e Saúde e informações extras. Campos sem valor aparecem como —.', 'Passou'],
  'CT-020': ['Sem foto enviada, o perfil mostra as iniciais. Alessandra aparece como AL e o membro de teste CT Membro Teste como CM.', 'Passou'],
  'CT-021': ['A edição de CT Membro Teste abriu com o nome atual. O Next.js exibiu erro de console porque data_nascimento nula chega como value null no input de data. Ver testes/bugs/bug-002-data-nascimento-nula.md.', 'Passou'],
  'CT-022': ['A profissão foi alterada para CT Profissao. Depois de salvar, o perfil de CT Membro Teste mostra CT Profissao.', 'Passou'],
  'CT-023': ['A naturalidade ficou em branco. No perfil, o valor aparece como —.', 'Passou'],
  'CT-024': ['Não executado. O navegador de teste não enviou arquivo no campo de foto.', 'Bloqueado'],
  'CT-025': ['No perfil de Alessandra Lombardi Siqueira, Excluir dispara window.confirm. Depois da confirmação a tela foi para /membros sem mensagem de erro, e o membro continuou existindo. Ver testes/bugs/bug-001-excluir-membro-ignora-erro.md.', 'Falhou'],
  'CT-028': ['PGM "CT PGM" criado com bairro Centro, líder CT Membro Teste e Quarta às 19:00. O card entrou na lista com 0 membros.', 'Passou'],
  'CT-034': ['O card de CT PGM mostra "Líder: CT Membro Teste".', 'Passou'],
  'CT-043': ['Os cards com líder mostram o nome: Acolhimento (Willian Cristian Vieira Freitas), Comunicação (Kiviny Brito Miranda Martins) e Missões (Alessandra Lombardi Siqueira). Ensino, Eventos, Infantil e Louvor não têm líder no card.', 'Passou'],
  'CT-049': ['Filtro Diretoria manteve as duas reuniões, ambas do tipo Diretoria. O filtro Ministério, sem reuniões desse tipo, mostrou "Nenhuma reunião encontrada".', 'Passou'],
  'CT-050': ['Intervalo 01/10/2026 a 31/10/2026 deixou somente "Reunião Diretoria 22/10/2026". A reunião de 02/11/2026 saiu da lista.', 'Passou'],
  'CT-060': ['Na leitura do dashboard: Total de membros 55, Membros ativos 35, Visitantes 0 e Afastados 0. A lista em /membros tinha 55 cadastrados nesse momento. Depois do cadastro de CT Membro Teste a lista passou a 56. O card "PGMs ativos" mostrava 1 enquanto /pgm estava vazio; ver testes/bugs/bug-003-dashboard-conta-celulas.md.', 'Passou'],
  'CT-063': ['O gráfico Faixa etária renderizou com barras. Os dois intervalos de adulto aparecem no eixo com o rótulo "Adulto", porque o eixo usa só a primeira palavra do nome da faixa.', 'Passou'],
  'CT-082': ['O menu da sessão willianc850@gmail.com mostra Dashboard, Membros, Reuniões, PGMs, Ministérios, Tesouraria, Documentos, Relatórios e Configurações.', 'Passou'],
  'CT-085': ['O perfil do membro exibe o botão Excluir para esta sessão de SUPER_ADMIN.', 'Passou'],
  'CT-086': ['O formulário Novo membro abriu e o cadastro de CT Membro Teste foi salvo. A lista passou de 55 para 56 cadastrados.', 'Passou'],
}

for (const [id, [obtido, status]] of Object.entries(updates)) {
  const heading = `#### ${id} -`
  const start = text.indexOf(heading)
  if (start < 0) throw new Error('sem ' + id)
  const next = text.indexOf('\n#### CT-', start + heading.length)
  const end = next < 0 ? text.length : next
  const section = text.slice(start, end)
  const replaced = section.replace(
    '**Resultado obtido**\nPendente de execução em http://localhost:3000.\n\n**Status**\nPendente',
    `**Resultado obtido**\n${obtido}\n\n**Status**\n${status}`,
  )
  if (replaced === section) throw new Error('sem troca ' + id)
  text = text.slice(0, start) + replaced + text.slice(end)
}

writeFileSync(path, text)
console.log('atualizados', Object.keys(updates).length)
