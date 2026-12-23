-- =============================================================================
-- STAGING / HOMOLOGAÇÃO APENAS. Não rode em produção.
-- Projeto esperado: lebpydivbspqtrrdpgyk
--
-- Não copia linha nenhuma de produção. Os nomes, telefones e e-mails são
-- inventados (@example.com).
--
-- O GET /rest/v1/membros deste projeto respondeu PGRST205: a tabela não
-- existia. Este script cria a estrutura mínima que a aplicação usa e, em
-- seguida, insere os dados fictícios. Pode rodar de novo: apaga só os ids
-- fixos daqui e grava de novo.
--
-- Antes: Authentication → Users com willianc850@gmail.com já confirmado.
-- Depois: rode também  notify pgrst, 'reload schema';
-- =============================================================================

BEGIN;

CREATE OR REPLACE FUNCTION public.get_my_role()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT role FROM public.perfis WHERE id = auth.uid();
$$;

GRANT EXECUTE ON FUNCTION public.get_my_role() TO authenticated, service_role;

CREATE TABLE IF NOT EXISTS public.perfis (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'USER',
  nome text,
  criado_por uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  convite_pendente boolean NOT NULL DEFAULT false
);

CREATE TABLE IF NOT EXISTS public.membros (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome_completo text NOT NULL,
  foto_url text,
  data_nascimento date,
  genero text,
  estado_civil text,
  naturalidade text,
  escolaridade text,
  profissao text,
  telefone text,
  email text,
  rua text,
  numero text,
  complemento text,
  bairro text,
  cidade text,
  cep text,
  data_casamento date,
  tem_filhos boolean NOT NULL DEFAULT false,
  filhos_info text,
  status_membresia text,
  data_admissao date,
  forma_admissao text,
  data_batismo_aguas date,
  ano_batismo_aguas text,
  so_ano_batismo_aguas boolean NOT NULL DEFAULT false,
  igreja_procedencia text,
  cursos_teologicos text,
  concluiu_integracao boolean NOT NULL DEFAULT false,
  alergias_restricoes text,
  tipo_sanguineo text,
  contato_emergencia_nome text,
  contato_emergencia_telefone text,
  habilidades text,
  tamanho_camiseta text,
  autorizacao_imagem boolean NOT NULL DEFAULT false,
  ano_admissao text,
  so_ano_admissao boolean NOT NULL DEFAULT false,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.celulas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.pgm (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  bairro text,
  dia_semana text,
  horario time,
  lider_id uuid REFERENCES public.membros(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.ministerios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  descricao text,
  lider_id uuid REFERENCES public.membros(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.membros_pgm (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  membro_id uuid NOT NULL REFERENCES public.membros(id) ON DELETE CASCADE,
  pgm_id uuid NOT NULL REFERENCES public.pgm(id) ON DELETE CASCADE,
  UNIQUE (membro_id, pgm_id)
);

CREATE TABLE IF NOT EXISTS public.membros_ministerios (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  membro_id uuid NOT NULL REFERENCES public.membros(id) ON DELETE CASCADE,
  ministerio_id uuid NOT NULL REFERENCES public.ministerios(id) ON DELETE CASCADE,
  funcao text,
  UNIQUE (membro_id, ministerio_id)
);

CREATE TABLE IF NOT EXISTS public.reunioes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo text NOT NULL,
  tipo text NOT NULL,
  ministerio_id uuid REFERENCES public.ministerios(id) ON DELETE SET NULL,
  data_reuniao date NOT NULL,
  horario time,
  local text,
  pauta text,
  ata_texto text,
  status text NOT NULL DEFAULT 'rascunho',
  created_by uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.reuniao_participantes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reuniao_id uuid NOT NULL REFERENCES public.reunioes(id) ON DELETE CASCADE,
  membro_id uuid NOT NULL REFERENCES public.membros(id) ON DELETE CASCADE,
  presente boolean NOT NULL DEFAULT true,
  UNIQUE (reuniao_id, membro_id)
);

CREATE TABLE IF NOT EXISTS public.lancamentos_financeiros (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  data date NOT NULL,
  descricao text NOT NULL,
  valor numeric(14, 2) NOT NULL CHECK (valor >= 0),
  comentario text,
  tipo text NOT NULL CHECK (tipo IN ('entrada', 'saida')),
  categoria text NOT NULL CHECK (categoria IN (
    'dizimos', 'ofertas', 'missoes', 'outros',
    'gastos_fixos', 'gastos_variaveis', 'outros_gastos', 'ofertas_saida'
  )),
  tag text,
  comprovante_path text,
  conta_no_total boolean NOT NULL DEFAULT true,
  criado_por uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.pastas_documentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  pasta_pai_id uuid REFERENCES public.pastas_documentos(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.documentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  titulo text NOT NULL,
  tipo text NOT NULL CHECK (tipo IN ('ata', 'estatuto', 'oficio', 'outro')),
  storage_path text NOT NULL,
  pasta_id uuid REFERENCES public.pastas_documentos(id) ON DELETE SET NULL,
  criado_por uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS public.cadastros_pendentes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome_completo text NOT NULL,
  telefone text,
  email text,
  foto_url text,
  dados jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.lancamentos_financeiros
  ADD COLUMN IF NOT EXISTS conta_no_total boolean NOT NULL DEFAULT true;

INSERT INTO public.perfis (id, role, nome, convite_pendente)
SELECT id, 'SUPER_ADMIN', 'Super Admin Homolog', false
FROM auth.users
WHERE lower(email) = 'willianc850@gmail.com'
ON CONFLICT (id) DO UPDATE
SET role = 'SUPER_ADMIN', nome = EXCLUDED.nome, convite_pendente = false;

-- Ids fixos deste seed. Apaga só estes registros.
DELETE FROM public.reuniao_participantes WHERE reuniao_id IN (
  '44444444-4444-4444-8444-000000000001',
  '44444444-4444-4444-8444-000000000002'
);
DELETE FROM public.membros_pgm WHERE pgm_id IN (
  '22222222-2222-4222-8222-000000000001',
  '22222222-2222-4222-8222-000000000002'
);
DELETE FROM public.membros_ministerios WHERE ministerio_id IN (
  '33333333-3333-4333-8333-000000000001',
  '33333333-3333-4333-8333-000000000002',
  '33333333-3333-4333-8333-000000000003'
);
DELETE FROM public.reunioes WHERE id IN (
  '44444444-4444-4444-8444-000000000001',
  '44444444-4444-4444-8444-000000000002'
);
DELETE FROM public.documentos WHERE id = '66666666-6666-4666-8666-000000000001';
DELETE FROM public.pastas_documentos WHERE id = '55555555-5555-4555-8555-000000000001';
DELETE FROM public.lancamentos_financeiros WHERE id IN (
  '77777777-7777-4777-8777-000000000001',
  '77777777-7777-4777-8777-000000000002',
  '77777777-7777-4777-8777-000000000003'
);
DELETE FROM public.cadastros_pendentes WHERE id = '88888888-8888-4888-8888-000000000001';
DELETE FROM public.pgm WHERE id IN (
  '22222222-2222-4222-8222-000000000001',
  '22222222-2222-4222-8222-000000000002'
);
DELETE FROM public.ministerios WHERE id IN (
  '33333333-3333-4333-8333-000000000001',
  '33333333-3333-4333-8333-000000000002',
  '33333333-3333-4333-8333-000000000003'
);
DELETE FROM public.celulas WHERE id = '99999999-9999-4999-8999-000000000001';
DELETE FROM public.membros WHERE id IN (
  '11111111-1111-4111-8111-000000000001',
  '11111111-1111-4111-8111-000000000002',
  '11111111-1111-4111-8111-000000000003',
  '11111111-1111-4111-8111-000000000004',
  '11111111-1111-4111-8111-000000000005',
  '11111111-1111-4111-8111-000000000006',
  '11111111-1111-4111-8111-000000000007',
  '11111111-1111-4111-8111-000000000008',
  '11111111-1111-4111-8111-000000000009',
  '11111111-1111-4111-8111-000000000010',
  '11111111-1111-4111-8111-000000000011',
  '11111111-1111-4111-8111-000000000012'
);

INSERT INTO public.membros (
  id, nome_completo, data_nascimento, genero, estado_civil, naturalidade, escolaridade, profissao,
  telefone, email, bairro, cidade, cep, status_membresia, data_admissao, tem_filhos, concluiu_integracao, autorizacao_imagem
) VALUES
  ('11111111-1111-4111-8111-000000000001', 'Helena Prado Ficticia', '1984-03-12', 'Feminino', 'Casada', 'Ipatinga', 'Superior Completo', 'Professora', '31990000001', 'helena.ficticia@example.com', 'Cidade Nobre', 'Ipatinga', '35162-000', 'Diretoria', '2016-02-10', true, true, true),
  ('11111111-1111-4111-8111-000000000002', 'Miguel Tavares Ficticio', '1979-11-02', 'Masculino', 'Casado', 'Coronel Fabriciano', 'Superior Completo', 'Contador', '31990000002', 'miguel.ficticio@example.com', 'Centro', 'Ipatinga', '35160-001', 'Diretoria', '2014-08-20', true, true, true),
  ('11111111-1111-4111-8111-000000000003', 'Lara Nogueira Ficticia', '1992-07-19', 'Feminino', 'Solteira', 'Timóteo', 'Superior Completo', 'Designer', '31990000003', 'lara.ficticia@example.com', 'Bom Retiro', 'Ipatinga', '35162-100', 'Líder de Ministério', '2019-04-07', false, true, true),
  ('11111111-1111-4111-8111-000000000004', 'Caio Belmonte Ficticio', '1988-01-25', 'Masculino', 'Casado', 'Ipatinga', 'Ensino Médio Completo', 'Eletricista', '31990000004', 'caio.ficticio@example.com', 'Cidade Nobre', 'Ipatinga', '35162-010', 'Líder de Ministério', '2018-09-15', true, true, false),
  ('11111111-1111-4111-8111-000000000005', 'Nina Castro Ficticia', '1996-05-30', 'Feminino', 'Solteira', 'Santana do Paraíso', 'Superior Incompleto', 'Estudante', '31990000005', 'nina.ficticia@example.com', 'Veneza', 'Ipatinga', '35164-000', 'Membro Ativo', '2022-03-06', false, true, true),
  ('11111111-1111-4111-8111-000000000006', 'Otto Lima Ficticio', '1990-09-09', 'Masculino', 'Solteiro', 'Ipatinga', 'Ensino Médio Completo', 'Motorista', '31990000006', 'otto.ficticio@example.com', 'Bethânia', 'Ipatinga', '35164-100', 'Membro Ativo', '2021-11-14', false, true, true),
  ('11111111-1111-4111-8111-000000000007', 'Iris Pacheco Ficticia', '2001-12-01', 'Feminino', 'Solteira', 'Ipatinga', 'Ensino Médio Completo', 'Atendente', '31990000007', 'iris.ficticia@example.com', 'Iguaçu', 'Ipatinga', '35162-200', 'Membro Ativo', '2024-01-21', false, false, true),
  ('11111111-1111-4111-8111-000000000008', 'Davi Sampaio Ficticio', '1986-06-18', 'Masculino', 'Casado', 'Timóteo', 'Superior Completo', 'Enfermeiro', '31990000008', 'davi.ficticio@example.com', 'Centro', 'Ipatinga', '35160-010', 'Membro Ativo', '2017-05-28', true, true, false),
  ('11111111-1111-4111-8111-000000000009', 'Bia Monteiro Ficticia', '1998-02-14', 'Feminino', 'Solteira', 'Ipatinga', 'Superior Incompleto', 'Auxiliar administrativa', '31990000009', 'bia.ficticia@example.com', 'Bom Retiro', 'Ipatinga', '35162-110', 'Congregado', '2025-06-01', false, false, true),
  ('11111111-1111-4111-8111-000000000010', 'Rui Esteves Ficticio', '1975-04-03', 'Masculino', 'Casado', 'Coronel Fabriciano', 'Ensino Médio Completo', 'Comerciante', '31990000010', 'rui.ficticio@example.com', 'Veneza', 'Ipatinga', '35164-020', 'Congregado', '2023-10-08', true, false, false),
  ('11111111-1111-4111-8111-000000000011', 'Lia Ferrer Ficticia', '1994-08-22', 'Feminino', 'Solteira', 'Ipatinga', 'Superior Completo', 'Farmacêutica', '31990000011', 'lia.ficticia@example.com', 'Bethânia', 'Ipatinga', '35164-110', 'Afastado', '2015-01-11', false, true, false),
  ('11111111-1111-4111-8111-000000000012', 'Theo Vargas Ficticio', '2012-10-05', 'Masculino', 'Solteiro', 'Ipatinga', 'Ensino Fundamental', 'Estudante', '31990000012', 'theo.ficticio@example.com', 'Cidade Nobre', 'Ipatinga', '35162-020', 'Membro Ativo', '2024-08-18', false, false, true);

INSERT INTO public.celulas (id, nome) VALUES
  ('99999999-9999-4999-8999-000000000001', 'Célula Fictícia Centro');

INSERT INTO public.pgm (id, nome, bairro, dia_semana, horario, lider_id) VALUES
  ('22222222-2222-4222-8222-000000000001', 'PGM Fictício Centro', 'Centro', 'Quarta', '19:30', '11111111-1111-4111-8111-000000000002'),
  ('22222222-2222-4222-8222-000000000002', 'PGM Fictício Veneza', 'Veneza', 'Sexta', '20:00', '11111111-1111-4111-8111-000000000004');

INSERT INTO public.membros_pgm (membro_id, pgm_id) VALUES
  ('11111111-1111-4111-8111-000000000002', '22222222-2222-4222-8222-000000000001'),
  ('11111111-1111-4111-8111-000000000005', '22222222-2222-4222-8222-000000000001'),
  ('11111111-1111-4111-8111-000000000008', '22222222-2222-4222-8222-000000000001'),
  ('11111111-1111-4111-8111-000000000004', '22222222-2222-4222-8222-000000000002'),
  ('11111111-1111-4111-8111-000000000006', '22222222-2222-4222-8222-000000000002');

INSERT INTO public.ministerios (id, nome, descricao, lider_id) VALUES
  ('33333333-3333-4333-8333-000000000001', 'Acolhimento Fictício', 'Ministério de teste, sem pessoas reais.', '11111111-1111-4111-8111-000000000003'),
  ('33333333-3333-4333-8333-000000000002', 'Louvor Fictício', 'Ministério de teste, sem pessoas reais.', '11111111-1111-4111-8111-000000000004'),
  ('33333333-3333-4333-8333-000000000003', 'Infantil Fictício', 'Ministério de teste, sem pessoas reais.', NULL);

INSERT INTO public.membros_ministerios (membro_id, ministerio_id, funcao) VALUES
  ('11111111-1111-4111-8111-000000000003', '33333333-3333-4333-8333-000000000001', 'Líder'),
  ('11111111-1111-4111-8111-000000000007', '33333333-3333-4333-8333-000000000001', 'Apoio'),
  ('11111111-1111-4111-8111-000000000004', '33333333-3333-4333-8333-000000000002', 'Líder'),
  ('11111111-1111-4111-8111-000000000009', '33333333-3333-4333-8333-000000000003', 'Apoio');

INSERT INTO public.reunioes (id, titulo, tipo, data_reuniao, horario, local, pauta, status, created_by)
VALUES
  (
    '44444444-4444-4444-8444-000000000001',
    'Reunião Fictícia Diretoria',
    'Diretoria',
    DATE '2026-10-22',
    TIME '19:30',
    'Sala de teste',
    'Pauta inventada para homologação.',
    'rascunho',
    (SELECT id FROM auth.users WHERE lower(email) = 'willianc850@gmail.com' LIMIT 1)
  ),
  (
    '44444444-4444-4444-8444-000000000002',
    'Reunião Fictícia Ministério',
    'Ministério',
    DATE '2026-11-05',
    TIME '20:00',
    'Online',
    'Pauta inventada para homologação.',
    'rascunho',
    (SELECT id FROM auth.users WHERE lower(email) = 'willianc850@gmail.com' LIMIT 1)
  );

INSERT INTO public.reuniao_participantes (reuniao_id, membro_id, presente) VALUES
  ('44444444-4444-4444-8444-000000000001', '11111111-1111-4111-8111-000000000001', true),
  ('44444444-4444-4444-8444-000000000001', '11111111-1111-4111-8111-000000000002', true),
  ('44444444-4444-4444-8444-000000000002', '11111111-1111-4111-8111-000000000003', true);

INSERT INTO public.lancamentos_financeiros (
  id, data, descricao, valor, tipo, categoria, conta_no_total, comentario, criado_por
)
SELECT
  v.id, v.data, v.descricao, v.valor, v.tipo, v.categoria, true, 'Lançamento fictício.', u.id
FROM (
  VALUES
    ('77777777-7777-4777-8777-000000000001'::uuid, DATE '2026-11-02', 'Dízimo fictício', 150.00, 'entrada', 'dizimos'),
    ('77777777-7777-4777-8777-000000000002'::uuid, DATE '2026-11-02', 'Oferta fictícia', 40.00, 'entrada', 'ofertas'),
    ('77777777-7777-4777-8777-000000000003'::uuid, DATE '2026-11-10', 'Conta de luz fictícia', 320.50, 'saida', 'gastos_fixos')
) AS v(id, data, descricao, valor, tipo, categoria)
LEFT JOIN auth.users u ON lower(u.email) = 'willianc850@gmail.com';

INSERT INTO public.pastas_documentos (id, nome) VALUES
  ('55555555-5555-4555-8555-000000000001', 'Pasta Fictícia');

INSERT INTO public.documentos (id, titulo, tipo, storage_path, pasta_id, criado_por)
VALUES (
  '66666666-6666-4666-8666-000000000001',
  'ATA Fictícia',
  'ata',
  'staging/ata-ficticia-sem-arquivo.pdf',
  '55555555-5555-4555-8555-000000000001',
  (SELECT id FROM auth.users WHERE lower(email) = 'willianc850@gmail.com' LIMIT 1)
);

INSERT INTO public.cadastros_pendentes (id, nome_completo, telefone, email, dados) VALUES
  (
    '88888888-8888-4888-8888-000000000001',
    'Clara Mendes Ficticia',
    '31990000013',
    'clara.ficticia@example.com',
    '{"nome_completo":"Clara Mendes Ficticia"}'::jsonb
  );

ALTER TABLE public.perfis ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membros ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.celulas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pgm ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.ministerios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membros_pgm ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.membros_ministerios ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reunioes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reuniao_participantes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.lancamentos_financeiros ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pastas_documentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.documentos ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.cadastros_pendentes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Perfis le o proprio" ON public.perfis;
CREATE POLICY "Perfis le o proprio"
  ON public.perfis FOR SELECT TO authenticated
  USING (id = auth.uid() OR get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'ADMIN'::text, 'TESOUREIRO'::text]));

DROP POLICY IF EXISTS "Membros consulta autenticado" ON public.membros;
CREATE POLICY "Membros consulta autenticado"
  ON public.membros FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Membros mutacao admin" ON public.membros;
CREATE POLICY "Membros mutacao admin"
  ON public.membros FOR INSERT TO authenticated
  WITH CHECK (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'ADMIN'::text, 'TESOUREIRO'::text]));
DROP POLICY IF EXISTS "Membros atualiza admin" ON public.membros;
CREATE POLICY "Membros atualiza admin"
  ON public.membros FOR UPDATE TO authenticated
  USING (
    auth.uid() = user_id
    OR get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'ADMIN'::text, 'TESOUREIRO'::text])
  );
DROP POLICY IF EXISTS "Membros deleta admin" ON public.membros;
CREATE POLICY "Membros deleta admin"
  ON public.membros FOR DELETE TO authenticated
  USING (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'ADMIN'::text, 'TESOUREIRO'::text]));

DROP POLICY IF EXISTS "Celulas consulta autenticado" ON public.celulas;
CREATE POLICY "Celulas consulta autenticado"
  ON public.celulas FOR SELECT TO authenticated USING (true);

DROP POLICY IF EXISTS "Pgm consulta autenticado" ON public.pgm;
CREATE POLICY "Pgm consulta autenticado"
  ON public.pgm FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Pgm mutacao admin" ON public.pgm;
CREATE POLICY "Pgm mutacao admin"
  ON public.pgm FOR ALL TO authenticated
  USING (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'ADMIN'::text, 'TESOUREIRO'::text]))
  WITH CHECK (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'ADMIN'::text, 'TESOUREIRO'::text]));

DROP POLICY IF EXISTS "Ministerios consulta autenticado" ON public.ministerios;
CREATE POLICY "Ministerios consulta autenticado"
  ON public.ministerios FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Ministerios mutacao admin" ON public.ministerios;
CREATE POLICY "Ministerios mutacao admin"
  ON public.ministerios FOR ALL TO authenticated
  USING (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'ADMIN'::text, 'TESOUREIRO'::text]))
  WITH CHECK (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'ADMIN'::text, 'TESOUREIRO'::text]));

DROP POLICY IF EXISTS "Membros pgm consulta" ON public.membros_pgm;
CREATE POLICY "Membros pgm consulta"
  ON public.membros_pgm FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Membros pgm mutacao" ON public.membros_pgm;
CREATE POLICY "Membros pgm mutacao"
  ON public.membros_pgm FOR ALL TO authenticated
  USING (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'ADMIN'::text, 'TESOUREIRO'::text]))
  WITH CHECK (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'ADMIN'::text, 'TESOUREIRO'::text]));

DROP POLICY IF EXISTS "Membros ministerios consulta" ON public.membros_ministerios;
CREATE POLICY "Membros ministerios consulta"
  ON public.membros_ministerios FOR SELECT TO authenticated USING (true);
DROP POLICY IF EXISTS "Membros ministerios mutacao" ON public.membros_ministerios;
CREATE POLICY "Membros ministerios mutacao"
  ON public.membros_ministerios FOR ALL TO authenticated
  USING (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'ADMIN'::text, 'TESOUREIRO'::text]))
  WITH CHECK (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'ADMIN'::text, 'TESOUREIRO'::text]));

DROP POLICY IF EXISTS "Reunioes admin" ON public.reunioes;
CREATE POLICY "Reunioes admin"
  ON public.reunioes FOR ALL TO authenticated
  USING (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'ADMIN'::text, 'TESOUREIRO'::text]))
  WITH CHECK (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'ADMIN'::text, 'TESOUREIRO'::text]));

DROP POLICY IF EXISTS "Participantes admin" ON public.reuniao_participantes;
CREATE POLICY "Participantes admin"
  ON public.reuniao_participantes FOR ALL TO authenticated
  USING (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'ADMIN'::text, 'TESOUREIRO'::text]))
  WITH CHECK (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'ADMIN'::text, 'TESOUREIRO'::text]));

DROP POLICY IF EXISTS "Tesouraria staging" ON public.lancamentos_financeiros;
CREATE POLICY "Tesouraria staging"
  ON public.lancamentos_financeiros FOR ALL TO authenticated
  USING (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'TESOUREIRO'::text]))
  WITH CHECK (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'TESOUREIRO'::text]));

DROP POLICY IF EXISTS "Documentos staging" ON public.documentos;
CREATE POLICY "Documentos staging"
  ON public.documentos FOR ALL TO authenticated
  USING (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'ADMIN'::text]))
  WITH CHECK (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'ADMIN'::text]));

DROP POLICY IF EXISTS "Pastas staging" ON public.pastas_documentos;
CREATE POLICY "Pastas staging"
  ON public.pastas_documentos FOR ALL TO authenticated
  USING (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'ADMIN'::text]))
  WITH CHECK (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'ADMIN'::text]));

DROP POLICY IF EXISTS "Pendentes staging" ON public.cadastros_pendentes;
CREATE POLICY "Pendentes staging"
  ON public.cadastros_pendentes FOR ALL TO authenticated
  USING (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'ADMIN'::text, 'TESOUREIRO'::text]))
  WITH CHECK (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'ADMIN'::text, 'TESOUREIRO'::text]));

GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO authenticated, service_role;

NOTIFY pgrst, 'reload schema';

COMMIT;
