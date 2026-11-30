## BUG REPORT

**Título**
Cadastro de membro estoura a largura no celular

**Descrição**
Em uma viewport de 390px, a barra de abas e os botões do formulário Novo membro passam da largura da tela. A aba Saúde & Extra e os botões Anterior, Próximo e Salvar membro ficam cortados.

**Passos para Reproduzir**

1. Entrar em http://localhost:3000 com um SUPER_ADMIN.
2. Reduzir a janela para 390px de largura.
3. Abrir /membros/novo.
4. Medir a posição dos botões da aba e de Salvar membro.

**Resultado Esperado**
Os campos ficam em uma coluna e Salvar membro permanece inteiro dentro da largura da tela.

**Resultado Obtido**
`innerWidth` é 390 e o documento não cria rolagem horizontal (`scrollWidth` 390). A aba Saúde & Extra começa em x=364 e termina em x=484. Anterior, Próximo e Salvar membro têm 472px de largura e terminam em x=488, fora da tela.

**Evidências**
`testes/plano-de-testes-ibc/casos-de-teste/evidencias/ct-110-formulario-no-celular.png`. CT-110.

**Ambientes**
localhost http://localhost:3000. Viewport 390x844. Sessão willianc850@gmail.com.

**Observações Adicionais**
Os cards do dashboard, na mesma largura, ficam em duas colunas sem sobreposição. A lista de membros vira cards e cabe na tela.
