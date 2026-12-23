-- Vários comprovantes por lançamento (PDF ou imagem).
-- Rodar no SQL Editor do Supabase usado pelo aplicativo.
-- Pode rodar de novo: não apaga lançamentos nem arquivos já anexados.
-- Comprovantes antigos, gravados em comprovante_path, passam a aparecer na lista nova.

CREATE TABLE IF NOT EXISTS public.lancamento_comprovantes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  lancamento_id uuid NOT NULL REFERENCES public.lancamentos_financeiros(id) ON DELETE CASCADE,
  path text NOT NULL,
  nome text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS lancamento_comprovantes_lancamento_idx
  ON public.lancamento_comprovantes (lancamento_id);

INSERT INTO public.lancamento_comprovantes (lancamento_id, path, nome)
SELECT l.id, l.comprovante_path, 'Comprovante'
FROM public.lancamentos_financeiros l
WHERE l.comprovante_path IS NOT NULL
  AND NOT EXISTS (
    SELECT 1
    FROM public.lancamento_comprovantes c
    WHERE c.lancamento_id = l.id
      AND c.path = l.comprovante_path
  );

ALTER TABLE public.lancamento_comprovantes ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Tesouraria seleciona comprovantes do lancamento" ON public.lancamento_comprovantes;
CREATE POLICY "Tesouraria seleciona comprovantes do lancamento"
  ON public.lancamento_comprovantes FOR SELECT
  USING (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'TESOUREIRO'::text]));

DROP POLICY IF EXISTS "Tesouraria insere comprovantes do lancamento" ON public.lancamento_comprovantes;
CREATE POLICY "Tesouraria insere comprovantes do lancamento"
  ON public.lancamento_comprovantes FOR INSERT
  WITH CHECK (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'TESOUREIRO'::text]));

DROP POLICY IF EXISTS "Tesouraria edita comprovantes do lancamento" ON public.lancamento_comprovantes;
CREATE POLICY "Tesouraria edita comprovantes do lancamento"
  ON public.lancamento_comprovantes FOR UPDATE
  USING (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'TESOUREIRO'::text]));

DROP POLICY IF EXISTS "Tesouraria deleta comprovantes do lancamento" ON public.lancamento_comprovantes;
CREATE POLICY "Tesouraria deleta comprovantes do lancamento"
  ON public.lancamento_comprovantes FOR DELETE
  USING (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'TESOUREIRO'::text]));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.lancamento_comprovantes TO authenticated;

NOTIFY pgrst, 'reload schema';
