'use client'

import { useEffect, useState } from 'react'
import { CheckCircle, Church, Loader2, Plus, Save, Trash2 } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import type { IgrejaOpcao } from '@/components/SelectIgreja'

const inputClass = 'w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500'

export default function IgrejasConfig() {
  const supabase = createClient()
  const [igrejas, setIgrejas] = useState<IgrejaOpcao[]>([])
  const [nomes, setNomes] = useState<Record<string, string>>({})
  const [nova, setNova] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [msg, setMsg] = useState<{ tipo: 'sucesso' | 'erro'; texto: string } | null>(null)

  async function carregar() {
    const { data, error } = await supabase.from('igrejas').select('id, nome').order('nome')
    if (error) {
      setMsg({ tipo: 'erro', texto: 'Não foi possível carregar as igrejas. Rode a migração no Supabase.' })
      return
    }
    const lista = data ?? []
    setIgrejas(lista)
    setNomes(Object.fromEntries(lista.map((igreja) => [igreja.id, igreja.nome])))
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void carregar()
  }, [])

  function textoErro(code: string | undefined, acao: string) {
    if (code === '23505') return 'Já existe uma opção com esse nome.'
    if (code === '23503') return 'Não é possível excluir: ainda há membros nesta igreja.'
    return `Erro ao ${acao}.`
  }

  async function adicionar(e: React.FormEvent) {
    e.preventDefault()
    const nome = nova.trim()
    if (!nome) return
    setSalvando(true)
    setMsg(null)
    const { error } = await supabase.from('igrejas').insert({ nome })
    setSalvando(false)
    if (error) {
      setMsg({ tipo: 'erro', texto: textoErro(error.code, 'adicionar') })
      return
    }
    setNova('')
    setMsg({ tipo: 'sucesso', texto: 'Opção adicionada.' })
    await carregar()
  }

  async function renomear(id: string) {
    const nome = (nomes[id] ?? '').trim()
    if (!nome) return
    setMsg(null)
    const { error } = await supabase.from('igrejas').update({ nome }).eq('id', id)
    if (error) {
      setMsg({ tipo: 'erro', texto: textoErro(error.code, 'renomear') })
      return
    }
    setMsg({ tipo: 'sucesso', texto: 'Nome atualizado. As fichas que usam esta opção já mostram o nome novo.' })
    await carregar()
  }

  async function excluir(id: string) {
    setMsg(null)
    const { error } = await supabase.from('igrejas').delete().eq('id', id)
    if (error) {
      setMsg({ tipo: 'erro', texto: textoErro(error.code, 'excluir') })
      return
    }
    setMsg({ tipo: 'sucesso', texto: 'Opção excluída.' })
    await carregar()
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6">
      <div className="flex items-center gap-2 mb-2 pb-4 border-b border-gray-100">
        <Church size={18} className="text-indigo-600" />
        <h2 className="font-semibold text-gray-900">Igrejas e congregações</h2>
      </div>
      <p className="text-xs text-gray-500 mb-4">
        Estes nomes aparecem na pergunta &quot;Pertence a qual igreja?&quot; do cadastro de membros.
      </p>

      <form onSubmit={adicionar} data-cy="formNovaIgreja" className="flex flex-col sm:flex-row gap-2 mb-4">
        <input
          className={inputClass}
          data-cy="inputNomeIgreja"
          placeholder="Nome da igreja ou congregação"
          value={nova}
          onChange={(e) => setNova(e.target.value)}
        />
        <button
          type="submit"
          disabled={salvando || !nova.trim()}
          data-cy="btnAdicionarIgreja"
          className="flex items-center justify-center gap-2 px-4 py-2.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-medium rounded-xl transition-colors shrink-0"
        >
          {salvando ? <Loader2 size={16} className="animate-spin" /> : <Plus size={16} />}
          Adicionar
        </button>
      </form>

      {msg && (
        <div
          data-cy={msg.tipo === 'sucesso' ? 'msgSucessoIgreja' : 'msgErroIgreja'}
          className={`flex items-center gap-2 text-sm px-4 py-3 rounded-xl mb-4 ${
            msg.tipo === 'sucesso'
              ? 'bg-green-50 border border-green-200 text-green-700'
              : 'bg-red-50 border border-red-200 text-red-600'
          }`}
        >
          {msg.tipo === 'sucesso' && <CheckCircle size={16} />}
          {msg.texto}
        </div>
      )}

      <div className="space-y-2">
        {igrejas.map((igreja) => (
          <div key={igreja.id} className="flex flex-col sm:flex-row gap-2">
            <input
              className={inputClass}
              data-cy={`inputIgreja-${igreja.id}`}
              value={nomes[igreja.id] ?? ''}
              onChange={(e) => setNomes((atual) => ({ ...atual, [igreja.id]: e.target.value }))}
            />
            <div className="flex gap-2 shrink-0">
              <button
                type="button"
                data-cy={`btnSalvarIgreja-${igreja.id}`}
                onClick={() => renomear(igreja.id)}
                className="flex items-center gap-1.5 px-3 py-2.5 text-sm font-medium text-indigo-700 bg-indigo-50 hover:bg-indigo-100 rounded-xl"
              >
                <Save size={14} /> Salvar
              </button>
              <button
                type="button"
                data-cy={`btnExcluirIgreja-${igreja.id}`}
                onClick={() => excluir(igreja.id)}
                className="p-2.5 rounded-xl text-gray-400 hover:text-red-600 hover:bg-red-50"
                title="Excluir"
              >
                <Trash2 size={16} />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
