-- Busca pelo texto de dentro dos documentos.
-- Rodar no SQL Editor do Supabase usado pelo aplicativo.
-- Pode rodar de novo: não apaga documentos nem arquivos.

ALTER TABLE public.documentos
  ADD COLUMN IF NOT EXISTS conteudo_texto text;

NOTIFY pgrst, 'reload schema';
