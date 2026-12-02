-- Rodar no SQL Editor do Supabase.
-- Pode rodar de novo: cria a tabela ou só acrescenta a pasta pai.
-- Pastas podem ficar dentro de pastas. Arquivo sem pasta_id fica fora de pastas.
-- Excluir uma pasta, pela tela, sobe o conteúdo para a pasta de cima.

CREATE TABLE IF NOT EXISTS public.pastas_documentos (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  nome text NOT NULL CHECK (char_length(btrim(nome)) > 0),
  created_at timestamptz NOT NULL DEFAULT now()
);

ALTER TABLE public.pastas_documentos
  ADD COLUMN IF NOT EXISTS pasta_pai_id uuid REFERENCES public.pastas_documentos(id) ON DELETE SET NULL;

ALTER TABLE public.pastas_documentos
  DROP CONSTRAINT IF EXISTS pastas_documentos_sem_auto_pai;

ALTER TABLE public.pastas_documentos
  ADD CONSTRAINT pastas_documentos_sem_auto_pai
  CHECK (pasta_pai_id IS DISTINCT FROM id);

DROP INDEX IF EXISTS pastas_documentos_nome_lower_idx;

CREATE UNIQUE INDEX IF NOT EXISTS pastas_documentos_nome_no_pai_idx
  ON public.pastas_documentos (pasta_pai_id, lower(btrim(nome)))
  WHERE pasta_pai_id IS NOT NULL;

CREATE UNIQUE INDEX IF NOT EXISTS pastas_documentos_nome_raiz_idx
  ON public.pastas_documentos (lower(btrim(nome)))
  WHERE pasta_pai_id IS NULL;

CREATE INDEX IF NOT EXISTS pastas_documentos_pai_idx
  ON public.pastas_documentos (pasta_pai_id);

CREATE OR REPLACE FUNCTION public.pastas_documentos_sem_ciclo()
RETURNS trigger
LANGUAGE plpgsql
AS $$
DECLARE
  atual uuid;
BEGIN
  IF NEW.pasta_pai_id IS NULL THEN
    RETURN NEW;
  END IF;

  atual := NEW.pasta_pai_id;
  WHILE atual IS NOT NULL LOOP
    IF atual = NEW.id THEN
      RAISE EXCEPTION 'Uma pasta não pode ficar dentro dela mesma';
    END IF;
    SELECT pasta_pai_id INTO atual FROM public.pastas_documentos WHERE id = atual;
  END LOOP;

  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS pastas_documentos_sem_ciclo ON public.pastas_documentos;
CREATE TRIGGER pastas_documentos_sem_ciclo
  BEFORE INSERT OR UPDATE OF pasta_pai_id ON public.pastas_documentos
  FOR EACH ROW
  EXECUTE FUNCTION public.pastas_documentos_sem_ciclo();

ALTER TABLE public.documentos
  ADD COLUMN IF NOT EXISTS pasta_id uuid REFERENCES public.pastas_documentos(id) ON DELETE SET NULL;

CREATE INDEX IF NOT EXISTS documentos_pasta_id_idx
  ON public.documentos (pasta_id);

ALTER TABLE public.pastas_documentos ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Pastas documentos seleciona" ON public.pastas_documentos;
CREATE POLICY "Pastas documentos seleciona"
  ON public.pastas_documentos FOR SELECT
  USING (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'ADMIN'::text]));

DROP POLICY IF EXISTS "Pastas documentos insere" ON public.pastas_documentos;
CREATE POLICY "Pastas documentos insere"
  ON public.pastas_documentos FOR INSERT
  WITH CHECK (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'ADMIN'::text]));

DROP POLICY IF EXISTS "Pastas documentos edita" ON public.pastas_documentos;
CREATE POLICY "Pastas documentos edita"
  ON public.pastas_documentos FOR UPDATE
  USING (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'ADMIN'::text]));

DROP POLICY IF EXISTS "Pastas documentos deleta" ON public.pastas_documentos;
CREATE POLICY "Pastas documentos deleta"
  ON public.pastas_documentos FOR DELETE
  USING (get_my_role() = ANY (ARRAY['SUPER_ADMIN'::text, 'ADMIN'::text]));

GRANT SELECT, INSERT, UPDATE, DELETE ON public.pastas_documentos TO authenticated;
