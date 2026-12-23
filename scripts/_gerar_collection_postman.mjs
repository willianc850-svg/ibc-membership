import fs from 'node:fs'

const descricaoCollection = `
Collection pronta para o environment IBC Homolog. Não contém senha, token nem cookie.

Importe este arquivo. Não recrie os requests à mão.

Antes do primeiro Send, confira o environment:

1. baseUrl é só a origem, sem /login e sem barra no fim.
   Certo: https://ibc-membership-git-develop-willian-s-projects1.vercel.app
   Errado: a mesma URL terminando em /login. Nesse caso {{baseUrl}}/api/admin vira .../login/api/admin e responde 404.
2. supabaseUrl tem de ser o projeto de homologação (na tela: lebpydivbspqtrmdpqyk).
   A conta superadmin@teste.com foi criada no projeto cexkkbnukyxzydvpwcjd (o do .env.local), não neste.
   Se o login der 400, o e-mail de {{email}} não existe neste Supabase. Crie o usuário em Authentication → Users deste projeto.
3. Rotas /api/admin e /api/cadastro/pendentes usam cookie do browser (sb-<ref>-auth-token), não o Bearer {{access_token}}.
   Sem o cookie, 401 é o resultado certo. Bearer não autentica essas rotas.
4. POST /api/gerar-ata não existe mais. Não está nesta collection.
5. POST /api/admin, reenviar convite e aprovar cadastro com e-mail disparam convite real. Esses requests abortam até a variável rodar_convite ser sim.
6. diretoria@teste.com, tesoureiro@teste.com e usuario@teste.com não estavam no banco consultado. A pasta 04-authz testa o papel do environment atual (SUPER_ADMIN).
7. GET pastas_documentos responde erro de schema cache se docs/migrations-pastas-documentos.sql não rodou neste Supabase.
8. POST documentos grava a linha sem arquivo no Storage. O arquivo não abre na tela.
9. No PostgREST, GET sem permissão costuma ser 200 com [] , não 403.

Ordem do runner: 00-auth primeiro. Escrita usa o prefixo API-TEST- e o DELETE apaga só o id salvo.
`.trim()

function linhas(texto) {
  return texto.trim().split('\n').map((linha) => linha.trimEnd())
}

function evento(escuta, texto) {
  return { listen: escuta, script: { type: 'text/javascript', exec: linhas(texto) } }
}

function cabecalho(chave, valor) {
  return { key: chave, value: valor, type: 'text' }
}

const apikey = cabecalho('apikey', '{{anonKey}}')
const prefer = cabecalho('Prefer', 'return=representation')
const jsonHeader = cabecalho('Content-Type', 'application/json')

const testeBaseUrl = `
const base = pm.environment.get('baseUrl') || '';
pm.test('baseUrl é só a origem, sem /login e sem barra no fim', function () {
  pm.expect(base.includes('/login'), 'Troque baseUrl para https://ibc-membership-git-develop-willian-s-projects1.vercel.app').to.eql(false);
  pm.expect(base.endsWith('/'), 'baseUrl não pode terminar com /').to.eql(false);
});
`

const travaConvite = `
if (pm.environment.get('rodar_convite') !== 'sim') {
  throw new Error('Fora do runner: este request dispara e-mail real do Supabase. Crie rodar_convite=sim no environment só para um Send manual.');
}
`

function request({ nome, metodo, url, descricao, auth, headers = [], body, eventos = [] }) {
  const item = {
    name: nome,
    request: {
      method: metodo,
      header: headers,
      url,
      description: descricao.trim(),
    },
  }
  if (auth) item.request.auth = auth
  if (body) item.request.body = body
  if (eventos.length) item.event = eventos
  return item
}

const noauth = { type: 'noauth' }

function jsonBody(objeto) {
  return {
    mode: 'raw',
    raw: JSON.stringify(objeto, null, 2),
    options: { raw: { language: 'json' } },
  }
}

function formBody(campos) {
  return {
    mode: 'formdata',
    formdata: campos.map(([key, value]) => ({ key, value, type: 'text' })),
  }
}

function getPostgrest(nome, caminho, descricao, testeExtra = '') {
  return request({
    nome,
    metodo: 'GET',
    url: `{{supabaseUrl}}/rest/v1/${caminho}`,
    descricao,
    headers: [apikey],
    eventos: [evento('test', `
pm.test('status 200', function () { pm.response.to.have.status(200); });
pm.test('é array', function () { pm.expect(pm.response.json()).to.be.an('array'); });
${testeExtra}
`)],
  })
}

function exigeId(variavel) {
  return evento('prerequest', `
const id = pm.environment.get('${variavel}');
if (!id) {
  throw new Error('Rode o POST deste recurso antes. ${variavel} está vazio.');
}
`)
}

function postRecurso(nome, tabela, body, variavel, descricao) {
  return request({
    nome,
    metodo: 'POST',
    url: `{{supabaseUrl}}/rest/v1/${tabela}`,
    descricao,
    headers: [apikey, prefer, jsonHeader],
    body: jsonBody(body),
    eventos: [evento('test', `
pm.test('criou (201 ou 200)', function () {
  pm.expect(pm.response.code).to.be.oneOf([200, 201]);
});
const corpo = pm.response.json();
const linha = Array.isArray(corpo) ? corpo[0] : corpo;
pm.test('tem id', function () { pm.expect(linha && linha.id).to.be.a('string'); });
if (linha && linha.id) pm.environment.set('${variavel}', linha.id);
if (pm.response.code >= 400) {
  console.warn('Se o 400 citar uma coluna, esse campo é obrigatório neste banco. Ajuste o body e rode de novo.');
}
`)],
  })
}

function patchRecurso(nome, tabela, body, variavel, descricao) {
  return request({
    nome,
    metodo: 'PATCH',
    url: `{{supabaseUrl}}/rest/v1/${tabela}?id=eq.{{${variavel}}}`,
    descricao,
    headers: [apikey, prefer, jsonHeader],
    body: jsonBody(body),
    eventos: [
      exigeId(variavel),
      evento('test', `
pm.test('atualizou', function () { pm.expect(pm.response.code).to.be.oneOf([200, 204]); });
`),
    ],
  })
}

function deleteRecurso(nome, tabela, variavel, descricao) {
  return request({
    nome,
    metodo: 'DELETE',
    url: `{{supabaseUrl}}/rest/v1/${tabela}?id=eq.{{${variavel}}}`,
    descricao,
    headers: [apikey, prefer],
    eventos: [
      exigeId(variavel),
      evento('test', `
pm.test('apagou só o registro API-TEST', function () {
  pm.expect(pm.response.code).to.be.oneOf([200, 204]);
});
pm.environment.unset('${variavel}');
`),
    ],
  })
}

const cookieNota = `
Problema conhecido: esta rota lê o cookie sb-<ref>-auth-token do @supabase/ssr. O Bearer {{access_token}} não autentica.

Sem cookie, 401 { "error": "Não autenticado" } é o resultado certo.
Para ver 200: faça login na homologação no Chrome, copie o cookie sb-<ref>-auth-token (e os pedaços .0 e .1, se existirem) para o domínio de {{baseUrl}} no Postman.

Cookie de USER nesta rota: 403 { "error": "Não autorizado" }.
`.trim()

const collection = {
  info: {
    name: 'IBC API',
    description: descricaoCollection,
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
  },
  auth: {
    type: 'bearer',
    bearer: [{ key: 'token', value: '{{access_token}}', type: 'string' }],
  },
  item: [
    {
      name: '00-auth',
      description: 'Rode este login antes de qualquer PostgREST. Ele grava access_token e user_id no environment.',
      item: [
        request({
          nome: 'Login password grant',
          metodo: 'POST',
          url: '{{supabaseUrl}}/auth/v1/token?grant_type=password',
          auth: noauth,
          headers: [apikey, jsonHeader],
          body: jsonBody({ email: '{{email}}', password: '{{password}}' }),
          descricao: `
Login do environment atual. Headers: apikey {{anonKey}}. Body usa {{email}} e {{password}}.

Se responder 400: a conta não existe neste Supabase, ou a senha está errada. Não é falha do request.
O projeto da tela de homologação é lebpydivbspqtrmdpqyk. superadmin@teste.com foi criado em cexkkbnukyxzydvpwcjd, não neste. O login falha até você criar esse usuário no Auth de lebpydivbspqtrmdpqyk. A senha é a de {{password}}, não está neste arquivo.
A tela do environment mostrou willianc850@gmail.com. O request usa o valor atual de {{email}}.

O teste também recusa baseUrl com /login ou com barra no fim.
`,
          eventos: [evento('test', `
${testeBaseUrl}
pm.test('login 200', function () { pm.response.to.have.status(200); });
const json = pm.response.json();
pm.test('tem access_token', function () { pm.expect(json.access_token).to.be.a('string'); });
if (json.access_token) pm.environment.set('access_token', json.access_token);
if (json.user && json.user.id) pm.environment.set('user_id', json.user.id);
if (pm.response.code === 400) {
  console.warn('Login 400: conta inexistente neste supabaseUrl ou senha errada. superadmin@teste.com não está no projeto lebpydivbspqtrmdpqyk até ser criado lá.');
}
`)],
        }),
      ],
    },
    {
      name: '01-smoke',
      description: 'Leitura rápida depois do login. O GET /api/admin não usa o token: sem cookie ele fica em 401 de propósito.',
      item: [
        getPostgrest(
          'GET membros',
          'membros?select=id,nome_completo,status_membresia&limit=5',
          'Smoke do CRUD da tela. Exige o access_token do 00-auth.',
        ),
        getPostgrest(
          'GET pgm',
          'pgm?select=id,nome&limit=5',
          'Smoke. USER autenticado também consulta. Mutação fica na pasta 03.',
        ),
        getPostgrest(
          'GET ministerios',
          'ministerios?select=id,nome&limit=5',
          'Smoke. USER autenticado também consulta.',
        ),
        request({
          nome: 'GET api admin (cookie)',
          metodo: 'GET',
          url: '{{baseUrl}}/api/admin',
          auth: noauth,
          descricao: `${cookieNota}\n\nO teste aceita 401 (sem cookie) e 200 (cookie de SUPER_ADMIN, ADMIN ou TESOUREIRO). Não cobra 200.`,
          eventos: [evento('test', `
${testeBaseUrl}
pm.test('401 sem cookie ou 200 com cookie de admin', function () {
  pm.expect(pm.response.code).to.be.oneOf([200, 401]);
});
if (pm.response.code === 401) {
  console.warn('Sem cookie. Cole sb-<ref>-auth-token do Chrome para obter 200. Bearer não serve nesta rota.');
}
`)],
        }),
      ],
    },
    {
      name: '02-next-api',
      description: 'Cadastro público funciona sem login. Admin e pendentes precisam do cookie. Convite real fica bloqueado.',
      item: [
        request({
          nome: 'POST cadastro nome valido',
          metodo: 'POST',
          url: '{{baseUrl}}/api/cadastro',
          auth: noauth,
          body: formBody([['nome_completo', 'API-TEST-Pendente']]),
          descricao: 'Público. Body form-data, não JSON. Esperado 200 { "ok": true }. Grava em cadastros_pendentes. Não envia e-mail.',
          eventos: [evento('test', `
${testeBaseUrl}
pm.test('cadastro 200', function () { pm.response.to.have.status(200); });
pm.test('ok true', function () { pm.expect(pm.response.json().ok).to.eql(true); });
`)],
        }),
        request({
          nome: 'GET cadastro pendentes',
          metodo: 'GET',
          url: '{{baseUrl}}/api/cadastro/pendentes',
          auth: noauth,
          descricao: `${cookieNota}\n\nCom cookie de SUPER_ADMIN, ADMIN ou TESOUREIRO: 200 { "cadastros": [...] }.`,
          eventos: [evento('test', `
${testeBaseUrl}
pm.test('401 sem cookie ou 200 com cookie', function () {
  pm.expect(pm.response.code).to.be.oneOf([200, 401]);
});
`)],
        }),
        request({
          nome: 'POST cadastro pendentes',
          metodo: 'POST',
          url: '{{baseUrl}}/api/cadastro/pendentes',
          auth: noauth,
          headers: [jsonHeader],
          body: jsonBody({ id: '{{pendente_id}}', acao: 'recusar' }),
          descricao: `
${cookieNota}

Body: { "id": "<uuid>", "acao": "aprovar" } ou "recusar".
acao aprovar com e-mail no cadastro dispara convite real. Este exemplo usa recusar e mesmo assim fica fora do runner.
Preencha pendente_id com um id de GET cadastro pendentes. Recusar apaga o pendente.
`,
          eventos: [
            evento('prerequest', travaConvite),
            evento('test', `
pm.test('respondeu', function () {
  pm.expect(pm.response.code).to.be.oneOf([200, 400, 401, 404]);
});
`),
          ],
        }),
        request({
          nome: 'POST api admin criar USER',
          metodo: 'POST',
          url: '{{baseUrl}}/api/admin',
          auth: noauth,
          headers: [jsonHeader],
          body: jsonBody({
            email: 'api-test-descartavel@example.com',
            nome: 'API-TEST-Usuario',
            role: 'USER',
          }),
          descricao: `
${cookieNota}

Não existe POST /api/admin/criar-usuario. Criar usuário é este POST.
Dispara e-mail de convite do Supabase. Use um endereço descartável, nunca e-mail de membro real.
Fora do runner até rodar_convite=sim.
SUPER_ADMIN, ADMIN e TESOUREIRO criam USER (200). ADMIN ou TESOUREIRO criando ADMIN/TESOUREIRO: 403. USER: 403.
`,
          eventos: [evento('prerequest', travaConvite)],
        }),
        request({
          nome: 'POST api admin vincular',
          metodo: 'POST',
          url: '{{baseUrl}}/api/admin/vincular',
          auth: noauth,
          headers: [jsonHeader],
          body: jsonBody({ usuario_id: '{{usuario_id}}', membro_id: '{{membro_id}}' }),
          descricao: `${cookieNota}\n\nLiga conta e ficha. Preencha usuario_id e membro_id. Fora do runner até rodar_convite=sim, porque altera dado real.`,
          eventos: [evento('prerequest', travaConvite)],
        }),
        request({
          nome: 'POST api admin reenviar convite',
          metodo: 'POST',
          url: '{{baseUrl}}/api/admin/usuarios/reenviar',
          auth: noauth,
          headers: [jsonHeader],
          body: jsonBody({ usuario_id: '{{usuario_id}}' }),
          descricao: `${cookieNota}\n\nReenvia e-mail real. Fora do runner até rodar_convite=sim.`,
          eventos: [evento('prerequest', travaConvite)],
        }),
      ],
    },
    {
      name: '03-postgrest-crud',
      description: 'Rode em ordem. DELETE só apaga o id gravado pelo POST (prefixo API-TEST-). Exige login em 00-auth.',
      item: [
        postRecurso(
          'POST membro',
          'membros',
          { nome_completo: 'API-TEST-Membro' },
          'membro_id',
          'Body mínimo da tela: nome_completo. Se vier 400, o texto cita a coluna obrigatória que falta neste banco. Guarda membro_id.',
        ),
        patchRecurso(
          'PATCH membro',
          'membros',
          { nome_completo: 'API-TEST-Membro-editado' },
          'membro_id',
          'Atualiza só o membro criado acima. USER só altera a própria ficha se membros.user_id estiver preenchido. Depois do reset SQL esse vínculo vem vazio.',
        ),
        deleteRecurso(
          'DELETE membro',
          'membros',
          'membro_id',
          'Apaga somente API-TEST-Membro. Não rode sem o POST anterior.',
        ),
        postRecurso(
          'POST pgm',
          'pgm',
          { nome: 'API-TEST-PGM' },
          'pgm_id',
          'A tela grava nome. bairro, dia_semana, horario e lider_id são opcionais.',
        ),
        patchRecurso(
          'PATCH pgm',
          'pgm',
          { nome: 'API-TEST-PGM-editado' },
          'pgm_id',
          'Atualiza só o PGM API-TEST.',
        ),
        deleteRecurso(
          'DELETE pgm',
          'pgm',
          'pgm_id',
          'Apaga somente o PGM criado acima.',
        ),
        postRecurso(
          'POST ministerio',
          'ministerios',
          { nome: 'API-TEST-Ministerio' },
          'ministerio_id',
          'A tela grava nome e descricao opcional.',
        ),
        patchRecurso(
          'PATCH ministerio',
          'ministerios',
          { nome: 'API-TEST-Ministerio-editado' },
          'ministerio_id',
          'Atualiza só o ministério API-TEST.',
        ),
        deleteRecurso(
          'DELETE ministerio',
          'ministerios',
          'ministerio_id',
          'Apaga somente o ministério criado acima.',
        ),
        getPostgrest(
          'GET reunioes',
          'reunioes?select=id,titulo,tipo,data_reuniao&limit=5',
          'USER não lê reuniões: o GET pode voltar 200 com []. Isso não é 403.',
        ),
        postRecurso(
          'POST reuniao',
          'reunioes',
          {
            titulo: 'API-TEST-Reuniao',
            tipo: 'Diretoria',
            data_reuniao: '2026-12-09',
            created_by: '{{user_id}}',
          },
          'reuniao_id',
          'Obrigatórios na tela: titulo, tipo e data_reuniao. tipo de exemplo: Diretoria. created_by usa {{user_id}} do login. Se 400, o body nomeia a coluna que falta.',
        ),
        deleteRecurso(
          'DELETE reuniao',
          'reunioes',
          'reuniao_id',
          'Apaga somente a reunião API-TEST.',
        ),
        getPostgrest(
          'GET lancamentos',
          'lancamentos_financeiros?select=id,descricao,valor,tipo,categoria&limit=5',
          'SUPER_ADMIN e TESOUREIRO enxergam. ADMIN e USER: em geral 200 com [] ou erro de RLS no POST, não 403 no GET.',
        ),
        postRecurso(
          'POST lancamento',
          'lancamentos_financeiros',
          {
            descricao: 'API-TEST-Lancamento',
            data: '2026-12-09',
            valor: 1,
            tipo: 'entrada',
            categoria: 'dizimos',
            conta_no_total: false,
            criado_por: '{{user_id}}',
          },
          'lancamento_id',
          'Obrigatórios: descricao, data, valor, tipo (entrada ou saida), categoria (dizimos, ofertas, missoes, outros, gastos_fixos, gastos_variaveis, outros_gastos, ofertas_saida) e criado_por. conta_no_total false para não entrar no total da tesouraria. Sem comprovante: esta suíte não envia arquivo. Se 400, o body nomeia a coluna.',
        ),
        deleteRecurso(
          'DELETE lancamento',
          'lancamentos_financeiros',
          'lancamento_id',
          'Apaga somente o lançamento API-TEST.',
        ),
        getPostgrest(
          'GET documentos',
          'documentos?select=id,titulo,tipo,pasta_id&limit=5',
          'SUPER_ADMIN e ADMIN. TESOUREIRO e USER: 200 [] ou RLS. Não envia o arquivo.',
        ),
        postRecurso(
          'POST documento',
          'documentos',
          {
            titulo: 'API-TEST-Documento',
            tipo: 'outro',
            storage_path: 'api-test/sem-arquivo.txt',
          },
          'documento_id',
          'tipo aceito: ata, estatuto, oficio ou outro. storage_path é obrigatório, mas este request não sobe arquivo no bucket documentos-ibc. A linha existe e o abrir na tela falha. Apague no DELETE seguinte.',
        ),
        deleteRecurso(
          'DELETE documento',
          'documentos',
          'documento_id',
          'Apaga a linha API-TEST. Não havia arquivo no Storage.',
        ),
        request({
          nome: 'GET pastas documentos',
          metodo: 'GET',
          url: '{{supabaseUrl}}/rest/v1/pastas_documentos?select=id,nome,pasta_pai_id&limit=5',
          headers: [apikey],
          descricao: 'Pode falhar com "Could not find the table public.pastas_documentos in the schema cache" se docs/migrations-pastas-documentos.sql não rodou neste Supabase. O teste aceita 200 ou 404 e avisa no console. Não é erro do Postman.',
          eventos: [evento('test', `
const codigo = pm.response.code;
pm.test('200 ou tabela ainda não migrada', function () {
  pm.expect(codigo).to.be.oneOf([200, 404]);
});
if (codigo === 200) {
  pm.test('é array', function () { pm.expect(pm.response.json()).to.be.an('array'); });
} else {
  console.warn('pastas_documentos ausente neste Supabase. Rode docs/migrations-pastas-documentos.sql e repita o GET.');
}
`)],
        }),
      ],
    },
    {
      name: '04-authz',
      description: `
Testes automáticos valem para o SUPER_ADMIN do environment atual. Não trocam de conta sozinhos.

As contas diretoria@teste.com, tesoureiro@teste.com e usuario@teste.com não estavam no banco consultado. Criar essas contas e um environment por papel antes de esperar 403.

Matriz, com o environment trocado e o login refeito:
- GET /api/admin: SUPER_ADMIN 200; ADMIN e TESOUREIRO 200 só dos USER que criaram; USER 403. Sem cookie: 401.
- POST /api/admin role USER: SUPER_ADMIN, ADMIN e TESOUREIRO 200; USER 403.
- POST /api/admin role ADMIN: só SUPER_ADMIN 200; os outros 403.
- GET /rest/v1/membros: os quatro papéis 200.
- POST /rest/v1/membros: SUPER_ADMIN, ADMIN e TESOUREIRO 201; USER erro de RLS.
- GET /rest/v1/reunioes: USER pode vir 200 com [].
- GET /rest/v1/lancamentos_financeiros: SUPER_ADMIN e TESOUREIRO 200; ADMIN e USER em geral [].
- GET /rest/v1/documentos: SUPER_ADMIN e ADMIN 200; TESOUREIRO e USER em geral [].
GET sem permissão no PostgREST costuma ser 200 [], não 403.
`.trim(),
      item: [
        getPostgrest(
          'GET membros como environment atual',
          'membros?select=id&limit=1',
          'SUPER_ADMIN: 200. Os outros papéis autenticados também leem. Não cria registro.',
        ),
        getPostgrest(
          'GET reunioes como environment atual',
          'reunioes?select=id&limit=1',
          'SUPER_ADMIN: 200. USER pode receber 200 e []. O teste não cobra lista cheia.',
        ),
        getPostgrest(
          'GET lancamentos como environment atual',
          'lancamentos_financeiros?select=id&limit=1',
          'SUPER_ADMIN e TESOUREIRO: 200. ADMIN e USER: 200 com [] é o comportamento comum, não 403.',
        ),
        getPostgrest(
          'GET documentos como environment atual',
          'documentos?select=id&limit=1',
          'SUPER_ADMIN e ADMIN: 200. TESOUREIRO e USER: 200 com [] é o comportamento comum.',
        ),
        request({
          nome: 'GET api admin como environment atual',
          metodo: 'GET',
          url: '{{baseUrl}}/api/admin',
          auth: noauth,
          descricao: `${cookieNota}\n\nCom cookie de SUPER_ADMIN: 200. Este teste não exige 200, porque o cookie não vem do access_token.`,
          eventos: [evento('test', `
${testeBaseUrl}
pm.test('401 sem cookie ou 200 com cookie', function () {
  pm.expect(pm.response.code).to.be.oneOf([200, 401, 403]);
});
`)],
        }),
      ],
    },
    {
      name: '05-negativos',
      description: 'Casos que devem falhar de propósito. Não usam o access_token, salvo o de token inválido.',
      item: [
        request({
          nome: 'GET membros sem token',
          metodo: 'GET',
          url: '{{supabaseUrl}}/rest/v1/membros?select=id&limit=1',
          auth: noauth,
          headers: [apikey],
          descricao: 'Anon key sem Bearer. Política é de usuário autenticado. O status real pode ser 401 ou 200 com []. Anote o body. Não force 403.',
          eventos: [evento('test', `
pm.test('401 ou 200 vazio', function () {
  pm.expect(pm.response.code).to.be.oneOf([200, 401]);
});
if (pm.response.code === 200) {
  pm.test('array', function () { pm.expect(pm.response.json()).to.be.an('array'); });
}
`)],
        }),
        request({
          nome: 'GET membros token invalido',
          metodo: 'GET',
          url: '{{supabaseUrl}}/rest/v1/membros?select=id&limit=1',
          auth: {
            type: 'bearer',
            bearer: [{ key: 'token', value: 'token-invalido', type: 'string' }],
          },
          headers: [apikey],
          descricao: 'Bearer trocado de propósito. Esperado 401. Não usa {{access_token}}.',
          eventos: [evento('test', `
pm.test('token invalido 401', function () { pm.response.to.have.status(401); });
`)],
        }),
        request({
          nome: 'Login senha incorreta',
          metodo: 'POST',
          url: '{{supabaseUrl}}/auth/v1/token?grant_type=password',
          auth: noauth,
          headers: [apikey, jsonHeader],
          body: jsonBody({ email: '{{email}}', password: 'senha-incorreta' }),
          descricao: 'Senha fixa errada. Esperado 400. Não grava access_token. Se o e-mail também não existir neste Supabase, o status continua 400.',
          eventos: [evento('test', `
pm.test('senha incorreta 400', function () { pm.response.to.have.status(400); });
pm.test('não gravou token', function () {
  pm.expect(pm.response.json().access_token).to.be.undefined;
});
`)],
        }),
        request({
          nome: 'POST cadastro nome curto',
          metodo: 'POST',
          url: '{{baseUrl}}/api/cadastro',
          auth: noauth,
          body: formBody([['nome_completo', 'AB']]),
          descricao: 'Nome com menos de 3 caracteres. Esperado 400 { "error": "Informe o nome completo." }. Não grava.',
          eventos: [evento('test', `
${testeBaseUrl}
pm.test('nome curto 400', function () { pm.response.to.have.status(400); });
`)],
        }),
        request({
          nome: 'POST cadastro honeypot',
          metodo: 'POST',
          url: '{{baseUrl}}/api/cadastro',
          auth: noauth,
          body: formBody([
            ['nome_completo', 'API-TEST-Bot'],
            ['website', 'http://spam.example'],
          ]),
          descricao: 'Campo website preenchido. Esperado 200 { "ok": true } e nada gravado. O handler ignora o pedido.',
          eventos: [evento('test', `
${testeBaseUrl}
pm.test('honeypot 200', function () { pm.response.to.have.status(200); });
pm.test('ok true', function () { pm.expect(pm.response.json().ok).to.eql(true); });
`)],
        }),
        request({
          nome: 'GET api admin sem cookie',
          metodo: 'GET',
          url: '{{baseUrl}}/api/admin',
          auth: noauth,
          descricao: `${cookieNota}\n\nEste caso cobra 401. Se você já colou o cookie no Postman, apague-o antes; senão o status vira 200 e o negativo deixa de valer.`,
          eventos: [evento('test', `
${testeBaseUrl}
pm.test('sem cookie 401', function () { pm.response.to.have.status(401); });
pm.test('mensagem de não autenticado', function () {
  pm.expect(pm.response.json().error).to.eql('Não autenticado');
});
`)],
        }),
      ],
    },
  ],
}

const destino = 'testes/api-performance/postman/collections/ibc-api.postman_collection.json'
fs.writeFileSync(destino, `${JSON.stringify(collection, null, 2)}\n`)
console.log(destino)
