## BUG REPORT

**Título**
Edição de membro sem data de nascimento quebra o input de data

**Descrição**
Ao abrir a edição de um membro com `data_nascimento` nula, o input de data recebe `value={null}`. O React avisa que a prop value não pode ser null, e o overlay de erro do Next.js cobre a tela.

**Passos para Reproduzir**
1. Entrar em http://localhost:3000 com um SUPER_ADMIN.
2. Abrir a edição de um membro sem data de nascimento. Nesta execução: CT Membro Teste, `/membros/271ebc3c-400e-4d43-8e9f-bae9547fea24/editar`.
3. Olhar o console ou o aviso do Next.js.

**Resultado Esperado**
O campo Data de nascimento abre vazio, com value string vazia, e o formulário permanece utilizável.

**Resultado Obtido**
Console Error: "'value' prop on 'input' should not be null. Consider using an empty string to clear the component or 'undefined' for uncontrolled components." A origem é `src/app/(dashboard)/membros/[id]/editar/page.tsx` linha 357, `value={form.data_nascimento}`. O overlay do Next.js intercepta os cliques em Salvar alterações.

**Evidências**
`testes/plano-de-testes-ibc/casos-de-teste/evidencias/bug-data-de-nascimento-nula.png`. CT-021.

**Ambientes**
localhost http://localhost:3000. Next.js 16.2.4 (Turbopack), React 19.

**Observações Adicionais**
O restante do formulário carregou o nome CT Membro Teste. A profissão CT Profissao foi salva depois que o overlay deixou de interceptar o botão.
