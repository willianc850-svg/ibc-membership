import { readFileSync, writeFileSync } from 'node:fs'

const path = 'testes/plano-de-testes-ibc/casos-de-teste/casos-de-teste.md'
let text = readFileSync(path, 'utf8')

const updates = {
  'CT-107': ['Em 390px de largura, o menu lateral some. A barra inferior mostra Início, Membros e Mais.', 'Passou'],
  'CT-108': ['Mais abre o menu com Dashboard, Membros, Reuniões, PGMs, Ministérios, Tesouraria, Documentos, Relatórios e Configurações, e o botão Fechar menu.', 'Passou'],
  'CT-109': ['O clique na área escurecida ao lado do menu removeu os links do menu. Ficaram a barra inferior e a lista.', 'Passou'],
  'CT-110': ['Em 390px, Nome e Data de nascimento ficam em uma coluna. A aba Saúde & Extra termina em x=484 e Salvar membro tem 472px, terminando em x=488. Ver testes/bugs/bug-005-formulario-mobile-estoura-largura.md.', 'Falhou'],
  'CT-111': ['Em 390px, /membros mostra cards (nome, status, telefone e ações) em vez da tabela larga. A lista cabe na largura e mostra 56 cadastrados.', 'Passou'],
  'CT-112': ['Em 390px, os cards ficam em duas colunas, sem sobreposição: 56 total, 36 ativos, 0 visitantes, 0 afastados, 1 PGM e 7 ministérios.', 'Passou'],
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
