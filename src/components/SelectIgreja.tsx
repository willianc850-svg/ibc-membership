'use client'

import { useEffect, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'

export type IgrejaOpcao = { id: string; nome: string }

export const IGREJA_CENTRAL = 'Igreja Batista Central de Ipatinga'

export function igrejaPadraoId(igrejas: IgrejaOpcao[]) {
  return igrejas.find((igreja) => igreja.nome === IGREJA_CENTRAL)?.id ?? igrejas[0]?.id ?? ''
}

export function useIgrejas() {
  const [igrejas, setIgrejas] = useState<IgrejaOpcao[]>([])

  useEffect(() => {
    const supabase = createClient()
    supabase
      .from('igrejas')
      .select('id, nome')
      .order('nome')
      .then(({ data }) => setIgrejas(data ?? []))
  }, [])

  return igrejas
}

export default function SelectIgreja({
  value,
  onChange,
  className,
  preencherPadrao = false,
}: {
  value: string
  onChange: (id: string) => void
  className: string
  preencherPadrao?: boolean
}) {
  const igrejas = useIgrejas()
  const preenchido = useRef(false)

  useEffect(() => {
    if (!preencherPadrao || preenchido.current || value || igrejas.length === 0) return
    const id = igrejaPadraoId(igrejas)
    if (!id) return
    preenchido.current = true
    onChange(id)
  }, [igrejas, onChange, preencherPadrao, value])

  return (
    <select
      data-cy="selectIgrejaMembro"
      className={className}
      value={value}
      onChange={(e) => onChange(e.target.value)}
    >
      <option value="" data-cy="optIgrejaSelecione">Selecione</option>
      {igrejas.map((igreja) => (
        <option key={igreja.id} value={igreja.id} data-cy={`optIgreja-${igreja.id}`}>
          {igreja.nome}
        </option>
      ))}
    </select>
  )
}
