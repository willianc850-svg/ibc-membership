## BUG REPORT

**Título**
Excluir membro na ficha redireciona mesmo quando a exclusão não acontece

**Descrição**
No perfil do membro, o botão Excluir pede confirmação e, em seguida, volta para a lista sem verificar se o delete no Supabase deu certo. O membro continua cadastrado e a tela não mostra erro.

**Passos para Reproduzir**
1. Entrar em http://localhost:3000 com um SUPER_ADMIN.
2. Abrir o perfil de um membro que não pode ser removido, por exemplo Alessandra Lombardi Siqueira (`/membros/adf5a2a3-18a8-4cbd-beaa-72e7db3a1ffd`).
3. Clicar em Excluir e confirmar.
4. Voltar ao perfil pelo mesmo endereço.

**Resultado Esperado**
Se a exclusão falhar, o membro permanece na ficha e a tela mostra o erro. O redirecionamento para /membros só ocorre quando o registro foi removido.

**Resultado Obtido**
A confirmação nativa foi aceita, o botão passou a "Excluindo..." e a aplicação foi para /membros. Ao reabrir o perfil, Alessandra Lombardi Siqueira continua lá, inclusive na lista de líderes de PGM. O código em `src/app/(dashboard)/membros/[id]/page.tsx` chama o delete e faz `router.push('/membros')` sem ler o erro.

**Evidências**
Perfil ainda acessível em `/membros/adf5a2a3-18a8-4cbd-beaa-72e7db3a1ffd` depois da tentativa. CT-025.

**Ambientes**
localhost http://localhost:3000. Sessão willianc850@gmail.com. Next.js 16.2.4.

**Observações Adicionais**
A exclusão pela lista usa um modal que pode ser cancelado. Este defeito é o botão Excluir da ficha. Não repetir o passo em membros reais.
