import { readFileSync, writeFileSync } from 'node:fs'

const path = 'testes/plano-de-testes-ibc/casos-de-teste/casos-de-teste.md'
let text = readFileSync(path, 'utf8')

const updates = {
  'CT-061': ['O gráfico Status de membresia renderizou: Membro Ativo 97% e Congregado 3%.', 'Passou'],
  'CT-062': ['O gráfico Distribuição por gênero renderizou: Masculino 18 e Feminino 36.', 'Passou'],
  'CT-064': ['O gráfico Escolaridade renderizou com barras, entre elas Médio C., Pós-graduação, Superior C. e Superior I.', 'Passou'],
  'CT-065': ['O gráfico Principais bairros renderizou. Cidade Nova é a barra maior, seguida de Novo Cruzeiro, Ilha do Rio Doce, Iguaçu, Bethânia e Vila Celeste.', 'Passou'],
  'CT-066': ['O gráfico Novos membros (últimos 6 meses) renderizou de jun. de 26 a nov. de 26, com uma barra em ago. de 26.', 'Passou'],
  'CT-067': ['Não executado. Esvaziar o dashboard apagaria os membros reais (56 cadastrados nesta sessão).', 'Bloqueado'],
  'CT-068': ['A tabela abriu com 56 de 56 membros e as colunas Nome, Status, Gênero, Idade, Cidade, Admissão, Integração e Img. A paginação mostrou 1–25 de 56.', 'Passou'],
  'CT-069': ['Filtro Membro Ativo reduziu para 36 de 56. As linhas visíveis tinham esse status. O filtro não oferece Líder de Ministério nem Diretoria, que aparecem na tabela. Ver testes/bugs/bug-004-filtro-status-relatorio.md.', 'Passou'],
  'CT-070': ['Com Status em Membro Ativo e Gênero em Feminino, a lista ficou em 23 de 56. As linhas visíveis eram Feminino.', 'Passou'],
  'CT-071': ['Escolaridade Ensino Médio Completo, sozinha, ficou em 13 de 56.', 'Passou'],
  'CT-072': ['Cidade Ipatinga, junto com Membro Ativo e Feminino, ficou em 14 de 56. As linhas visíveis eram de Ipatinga.', 'Passou'],
  'CT-073': ['Tem filhos em Sim, sozinho, ficou em 10 de 56.', 'Passou'],
  'CT-074': ['Integração em Concluiu, sozinha, ficou em 26 de 56.', 'Passou'],
  'CT-075': ['Autorização de imagem em Autorizou, sozinha, ficou em 40 de 56.', 'Passou'],
  'CT-076': ['Batismo nas águas em Batizados, sozinho, ficou em 11 de 56.', 'Passou'],
  'CT-077': ['Membro Ativo + Feminino + Ipatinga ficaram ativos ao mesmo tempo e a lista foi para 14 de 56. O botão mostrou Filtros (3).', 'Passou'],
  'CT-078': ['Limpar filtros devolveu todos os campos para Todos/Todas e a lista para 56 de 56.', 'Passou'],
  'CT-083': ['Configurações mostra a seção Usuários do sistema, com Novo usuário, papéis e o vínculo de ficha. A sessão aparece como Super Admin.', 'Passou'],
  'CT-084': ['Não executado. Criar, trocar papel ou excluir usuário mexeria em contas reais ou enviaria convite.', 'Bloqueado'],
  'CT-087': ['Não executado. A sessão disponível é SUPER_ADMIN. As contas diretoria@teste.com, tesoureiro@teste.com e usuario@teste.com não autenticam neste Supabase.', 'Bloqueado'],
  'CT-088': ['Não executado. Sem sessão de ADMIN.', 'Bloqueado'],
  'CT-089': ['Não executado. Sem sessão de ADMIN.', 'Bloqueado'],
  'CT-090': ['Não executado. Sem sessão de ADMIN.', 'Bloqueado'],
  'CT-091': ['Não executado. Sem sessão de USER.', 'Bloqueado'],
  'CT-092': ['Não executado. Sem sessão de USER.', 'Bloqueado'],
  'CT-093': ['Não executado. Sem sessão de USER.', 'Bloqueado'],
  'CT-094': ['Não executado. Sem sessão de USER.', 'Bloqueado'],
  'CT-095': ['Não executado. Sem sessão de USER.', 'Bloqueado'],
  'CT-096': ['Não executado. Sem sessão de USER.', 'Bloqueado'],
  'CT-097': ['Não executado. A troca de e-mail seria na conta real willianc850@gmail.com.', 'Bloqueado'],
  'CT-098': ['Não executado. A troca de senha seria na conta real e o retorno para 123456** não foi arriscado nesta rodada.', 'Bloqueado'],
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
