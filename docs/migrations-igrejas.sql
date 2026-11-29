-- Rodar no SQL Editor do Supabase.
-- Opções de igreja/congregação e o vínculo de cada membro.

CREATE TABLE IF NOT EXISTS public.igrejas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  CONSTRAINT igrejas_nome_unique UNIQUE (nome)
);

ALTER TABLE public.membros
  ADD COLUMN IF NOT EXISTS igreja_id uuid REFERENCES public.igrejas(id) ON DELETE RESTRICT;

ALTER TABLE public.igrejas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Igrejas leitura" ON public.igrejas;
CREATE POLICY "Igrejas leitura"
  ON public.igrejas FOR SELECT
  TO anon, authenticated
  USING (true);

DROP POLICY IF EXISTS "Igrejas insere super" ON public.igrejas;
CREATE POLICY "Igrejas insere super"
  ON public.igrejas FOR INSERT
  TO authenticated
  WITH CHECK (get_my_role() = 'SUPER_ADMIN');

DROP POLICY IF EXISTS "Igrejas edita super" ON public.igrejas;
CREATE POLICY "Igrejas edita super"
  ON public.igrejas FOR UPDATE
  TO authenticated
  USING (get_my_role() = 'SUPER_ADMIN')
  WITH CHECK (get_my_role() = 'SUPER_ADMIN');

DROP POLICY IF EXISTS "Igrejas deleta super" ON public.igrejas;
CREATE POLICY "Igrejas deleta super"
  ON public.igrejas FOR DELETE
  TO authenticated
  USING (get_my_role() = 'SUPER_ADMIN');

GRANT SELECT ON public.igrejas TO anon, authenticated;
GRANT INSERT, UPDATE, DELETE ON public.igrejas TO authenticated;

INSERT INTO public.igrejas (nome)
VALUES ('Igreja Batista Central de Ipatinga')
ON CONFLICT (nome) DO NOTHING;

UPDATE public.membros
SET igreja_id = (
  SELECT id FROM public.igrejas WHERE nome = 'Igreja Batista Central de Ipatinga'
)
WHERE igreja_id IS NULL;

NOTIFY pgrst, 'reload schema';
