'use client'

import { useEffect, useMemo, useRef, useState, Fragment } from 'react'
import Link from 'next/link'
import { useParams, useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { usePermissao } from '@/lib/hooks/usePermissao'
import TesourariaGuard from '@/components/TesourariaGuard'
import ModalConfirmacao from '@/components/ModalConfirmacao'
import {
  ACCEPT_COMPROVANTE, BLOCOS_GASTO, BLOCOS_RECEITA, BUCKET_COMPROVANTES, MESES, TAGS_GASTO,
  comprovantesDoLancamento, entraNaConta, erroDoComprovante, formatarDataISO, formatarMoeda,
  percentual, soma, tipoDaCategoria,
  type CategoriaLancamento, type ComprovanteLancamento, type Lancamento,
} from '@/lib/tesouraria'
import { exportarRelatorioBloco, type FormatoRelatorioBloco } from '@/lib/relatorio-bloco-tesouraria'
import { FileDown, Loader2, Paperclip, Pencil, Plus, Trash2 } from 'lucide-react'

const inputClass = 'w-full border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500'

type FormLancamento = {
  id?: string
  descricao: string
  data: string
  dataTexto: string
  valor: string
  comentario: string
  tag: string
  arquivos: File[]
  comprovantes: ComprovanteLancamento[]
  conta_no_total: boolean
}

function dataBrParaIso(texto: string) {
  const match = texto.match(/^(\d{2})\/(\d{2})\/(\d{4})$/)
  if (!match) return null
  const dia = Number(match[1])
  const mes = Number(match[2])
  const ano = Number(match[3])
  const data = new Date(ano, mes - 1, dia)
  if (data.getFullYear() !== ano || data.getMonth() !== mes - 1 || data.getDate() !== dia) return null
  return `${match[3]}-${match[2]}-${match[1]}`
}

const formVazio = (dataPadrao: string): FormLancamento => ({
  descricao: '',
  data: dataPadrao,
  dataTexto: dataPadrao ? formatarDataISO(dataPadrao) : '',
  valor: '',
  comentario: '',
  tag: '',
  arquivos: [],
  comprovantes: [],
  conta_no_total: true,
})

export default function TesourariaMesPage() {
  return (
    <TesourariaGuard>
      <FichaMes />
    </TesourariaGuard>
  )
}

function FichaMes() {
  const params = useParams()
  const router = useRouter()
  const ano = Number(params.ano)
  const mes = Number(params.mes)
  const { userId } = usePermissao()
  const supabase = createClient()

  const [lista, setLista] = useState<Lancamento[]>([])
  const [carregando, setCarregando] = useState(true)
  const [erro, setErro] = useState('')
  const [formCategoria, setFormCategoria] = useState<CategoriaLancamento | null>(null)
  const [form, setForm] = useState<FormLancamento>(formVazio(''))
  const [salvando, setSalvando] = useState(false)
  const [excluindo, setExcluindo] = useState<Lancamento | null>(null)

  const dataPadrao = useMemo(() => {
    if (!ano || !mes) return ''
    return `${ano}-${String(mes).padStart(2, '0')}-01`
  }, [ano, mes])

  useEffect(() => {
    if (!ano || mes < 1 || mes > 12) return
    carregar()
  }, [ano, mes])

  async function carregar(silencioso = false) {
    if (!silencioso) setCarregando(true)
    setErro('')
    const inicio = `${ano}-${String(mes).padStart(2, '0')}-01`
    const fim = `${ano}-${String(mes).padStart(2, '0')}-${String(new Date(ano, mes, 0).getDate()).padStart(2, '0')}`
    const consulta = () => supabase
      .from('lancamentos_financeiros')
      .select('*, lancamento_comprovantes(id, path, nome)')
      .gte('data', inicio)
      .lte('data', fim)
      .order('data')
      .order('created_at')
    let { data, error } = await consulta()
    if (error && /lancamento_comprovantes/i.test(error.message)) {
      const legado = await supabase
        .from('lancamentos_financeiros')
        .select('*')
        .gte('data', inicio)
        .lte('data', fim)
        .order('data')
        .order('created_at')
      data = legado.data
      error = legado.error
      if (!error) {
        setErro('Para anexar vários comprovantes, rode docs/migrations-tesouraria-comprovantes.sql no Supabase.')
      }
    }
    if (error) setErro(error.message)
    setLista((data ?? []) as Lancamento[])
    setCarregando(false)
  }

  function abrirNovo(categoria: CategoriaLancamento) {
    setFormCategoria(categoria)
    setForm(formVazio(dataPadrao))
  }

  function abrirEdicao(item: Lancamento) {
    setFormCategoria(item.categoria)
    setForm({
      id: item.id,
      descricao: item.descricao,
      data: item.data.slice(0, 10),
      dataTexto: formatarDataISO(item.data),
      valor: String(item.valor),
      comentario: item.comentario ?? '',
      tag: item.tag ?? '',
      arquivos: [],
      comprovantes: comprovantesDoLancamento(item),
      conta_no_total: entraNaConta(item),
    })
  }

  async function salvar(e: React.FormEvent) {
    e.preventDefault()
    if (!formCategoria) return
    const valor = Number(String(form.valor).replace(',', '.'))
    const dataIso = dataBrParaIso(form.dataTexto)
    if (!form.descricao.trim() || !dataIso || Number.isNaN(valor) || valor < 0) {
      setErro('Preencha descrição, data e um valor válido.')
      return
    }
    setSalvando(true)
    setErro('')

    try {
      for (const arquivo of form.arquivos) {
        const problema = erroDoComprovante(arquivo)
        if (problema) {
          setErro(problema)
          return
        }
      }

      const enviados: { path: string; nome: string }[] = []
      for (const arquivo of form.arquivos) {
        const ext = arquivo.name.split('.').pop() || 'bin'
        const path = `${userId}/${crypto.randomUUID()}.${ext}`
        const { error: upError } = await supabase.storage
          .from(BUCKET_COMPROVANTES)
          .upload(path, arquivo, { upsert: false, contentType: arquivo.type || undefined })
        if (upError) {
          if (enviados.length) {
            await supabase.storage.from(BUCKET_COMPROVANTES).remove(enviados.map((item) => item.path))
          }
          setErro(upError.message)
          return
        }
        enviados.push({ path, nome: arquivo.name })
      }

      const mantidos = form.comprovantes
      const comprovante_path = mantidos[0]?.path ?? enviados[0]?.path ?? null
      const payload = {
        descricao: form.descricao.trim(),
        data: dataIso,
        valor,
        comentario: form.comentario.trim() || null,
        tag: form.tag || null,
        comprovante_path,
        conta_no_total: form.conta_no_total,
        tipo: tipoDaCategoria(formCategoria),
        categoria: formCategoria,
        criado_por: userId,
      }

      let lancamentoId = form.id
      if (form.id) {
        const { error } = await supabase.from('lancamentos_financeiros').update(payload).eq('id', form.id)
        if (error) {
          if (enviados.length) {
            await supabase.storage.from(BUCKET_COMPROVANTES).remove(enviados.map((item) => item.path))
          }
          setErro(error.message)
          return
        }
      } else {
        const { data, error } = await supabase.from('lancamentos_financeiros').insert(payload).select('id').single()
        if (error || !data?.id) {
          if (enviados.length) {
            await supabase.storage.from(BUCKET_COMPROVANTES).remove(enviados.map((item) => item.path))
          }
          setErro(error?.message ?? 'Não foi possível salvar o lançamento.')
          return
        }
        lancamentoId = data.id
      }

      const originais = form.id
        ? comprovantesDoLancamento(lista.find((item) => item.id === form.id) ?? { comprovante_path: null } as Lancamento)
        : []
      const pathsMantidos = new Set(mantidos.map((item) => item.path))
      const removidos = originais.filter((item) => !pathsMantidos.has(item.path))

      const precisaTabela = enviados.length > 0 || removidos.length > 0 || mantidos.some((item) => !item.id)
      if (precisaTabela && lancamentoId) {
        const pathsRemovidosDaLista = removidos.map((item) => item.path)
        if (pathsRemovidosDaLista.length) {
          const { error } = await supabase
            .from('lancamento_comprovantes')
            .delete()
            .eq('lancamento_id', lancamentoId)
            .in('path', pathsRemovidosDaLista)
          if (error) {
            setErro('O lançamento foi salvo, mas a lista de comprovantes não atualizou. Rode docs/migrations-tesouraria-comprovantes.sql no Supabase.')
            return
          }
        }
        const novos = [
          ...mantidos.filter((item) => !item.id).map((item) => ({ lancamento_id: lancamentoId, path: item.path, nome: item.nome })),
          ...enviados.map((item) => ({ lancamento_id: lancamentoId, path: item.path, nome: item.nome })),
        ]
        if (novos.length) {
          const { error } = await supabase.from('lancamento_comprovantes').insert(novos)
          if (error) {
            await supabase.storage.from(BUCKET_COMPROVANTES).remove(enviados.map((item) => item.path))
            await supabase
              .from('lancamentos_financeiros')
              .update({ comprovante_path: mantidos[0]?.path ?? null })
              .eq('id', lancamentoId)
            setErro('Não foi possível gravar os comprovantes. Rode docs/migrations-tesouraria-comprovantes.sql no Supabase.')
            return
          }
        }
      }

      const pathsRemovidos = removidos.map((item) => item.path)
      if (pathsRemovidos.length) {
        await supabase.storage.from(BUCKET_COMPROVANTES).remove(pathsRemovidos)
      }

      setFormCategoria(null)
      carregar(true)
    } catch (err) {
      setErro(err instanceof Error ? err.message : 'Não foi possível salvar o lançamento.')
    } finally {
      setSalvando(false)
    }
  }

  async function alternarConta(item: Lancamento) {
    const proximo = !entraNaConta(item)
    setLista((atual) => atual.map((l) => l.id === item.id ? { ...l, conta_no_total: proximo } : l))
    const { error } = await supabase
      .from('lancamentos_financeiros')
      .update({ conta_no_total: proximo })
      .eq('id', item.id)
    if (error) {
      setLista((atual) => atual.map((l) => l.id === item.id ? { ...l, conta_no_total: entraNaConta(item) } : l))
      setErro(error.message)
    }
  }

  async function confirmarExclusao() {
    if (!excluindo) return
    const paths = comprovantesDoLancamento(excluindo).map((item) => item.path)
    if (paths.length) {
      await supabase.storage.from(BUCKET_COMPROVANTES).remove(paths)
    }
    const { error } = await supabase.from('lancamentos_financeiros').delete().eq('id', excluindo.id)
    setExcluindo(null)
    if (error) { setErro(error.message); return }
    carregar(true)
  }

  async function abrirComprovante(path: string) {
    const { data, error } = await supabase.storage
      .from(BUCKET_COMPROVANTES)
      .createSignedUrl(path, 3600)
    if (error || !data?.signedUrl) {
      setErro(error?.message ?? 'Não foi possível abrir o comprovante.')
      return
    }
    window.open(data.signedUrl, '_blank', 'noopener,noreferrer')
  }

  function irMes(delta: number) {
    const d = new Date(ano, mes - 1 + delta, 1)
    router.push(`/tesouraria/${d.getFullYear()}/${d.getMonth() + 1}`)
  }

  const entradas = lista.filter((l) => l.tipo === 'entrada' && entraNaConta(l))
  const saidas = lista.filter((l) => l.tipo === 'saida' && entraNaConta(l))
  const totalEntradas = soma(entradas)
  const totalSaidas = soma(saidas)

  if (!ano || mes < 1 || mes > 12) {
    return <p data-cy="msgMesInvalido" className="text-sm text-red-600">Mês inválido.</p>
  }

  return (
    <div data-cy="pageTesourariaMes" className="max-w-5xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{MESES[mes - 1]} {ano}</h1>
          <p className="text-sm text-gray-500">Controle financeiro — Igreja Batista Central de Ipatinga</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button onClick={() => irMes(-1)} data-cy="btnMesAnterior" className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">Mês anterior</button>
          <button onClick={() => irMes(1)} data-cy="btnProximoMes" className="px-3 py-2 text-sm border border-gray-300 rounded-lg hover:bg-gray-50">Próximo mês</button>
          <Link href="/tesouraria" data-cy="btnResumoAnual" className="px-3 py-2 text-sm bg-indigo-600 text-white rounded-lg hover:bg-indigo-700">Resumo anual</Link>
          <Link href="/tesouraria/relatorio" data-cy="btnRelatorioTrimestral" className="px-3 py-2 text-sm border border-gray-300 rounded-lg">Relatório</Link>
        </div>
      </div>

      {erro && <div data-cy="msgErroTesourariaMes" className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-xl px-4 py-3">{erro}</div>}

      {carregando ? (
        <p data-cy="loadingLancamentos" className="text-sm text-gray-400 py-8 text-center">Carregando lançamentos...</p>
      ) : (
        <>
          <Secao titulo="Entradas">
            {BLOCOS_RECEITA.map((bloco) => (
              <Bloco
                key={bloco.categoria}
                categoria={bloco.categoria}
                titulo={bloco.titulo}
                ano={ano}
                mes={mes}
                itens={lista.filter((l) => l.categoria === bloco.categoria)}
                ehGasto={false}
                formAberto={formCategoria === bloco.categoria}
                form={form}
                salvando={salvando}
                onNovo={() => abrirNovo(bloco.categoria)}
                onEditar={abrirEdicao}
                onExcluir={setExcluindo}
                onFechar={() => setFormCategoria(null)}
                onChange={setForm}
                onSalvar={salvar}
                onAlternarConta={alternarConta}
              />
            ))}
          </Secao>

          <Secao titulo="Saídas">
            {BLOCOS_GASTO.map((bloco) => (
              <Bloco
                key={bloco.categoria}
                categoria={bloco.categoria}
                titulo={bloco.titulo}
                ano={ano}
                mes={mes}
                itens={lista.filter((l) => l.categoria === bloco.categoria)}
                ehGasto
                formAberto={formCategoria === bloco.categoria}
                form={form}
                salvando={salvando}
                onNovo={() => abrirNovo(bloco.categoria)}
                onEditar={abrirEdicao}
                onExcluir={setExcluindo}
                onFechar={() => setFormCategoria(null)}
                onChange={setForm}
                onSalvar={salvar}
                onAbrirComprovante={abrirComprovante}
                onAlternarConta={alternarConta}
              />
            ))}
          </Secao>

          <div className="bg-white border border-gray-200 rounded-2xl p-6">
            <h2 className="font-semibold text-gray-900 mb-4">Resultado final ao término do mês</h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <CardResumo rotulo="Entradas" valor={totalEntradas} cor="text-emerald-700" dataCy="totalEntradasMes" />
              <CardResumo rotulo="Saídas" valor={totalSaidas} cor="text-red-700" dataCy="totalSaidasMes" />
              <CardResumo rotulo="Saldo" valor={totalEntradas - totalSaidas} cor={totalEntradas - totalSaidas >= 0 ? 'text-indigo-700' : 'text-red-700'} dataCy="totalSaldoMes" />
            </div>
          </div>
        </>
      )}

      <ModalConfirmacao
        aberto={!!excluindo}
        titulo="Excluir lançamento"
        mensagem={`Excluir "${excluindo?.descricao}"?`}
        textoBotaoPrimario="Excluir"
        perigo
        onConfirmar={confirmarExclusao}
        onCancelar={() => setExcluindo(null)}
      />
    </div>
  )
}

function Secao({ titulo, children }: { titulo: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4">
      <h2 className="text-lg font-semibold text-gray-900">{titulo}</h2>
      {children}
    </section>
  )
}

function CardResumo({ rotulo, valor, cor, dataCy }: { rotulo: string; valor: number; cor: string; dataCy: string }) {
  return (
    <div data-cy={dataCy} className="rounded-xl border border-gray-100 bg-gray-50 px-4 py-3">
      <p className="text-xs text-gray-500">{rotulo}</p>
      <p className={`text-lg font-semibold ${cor}`}>{formatarMoeda(valor)}</p>
    </div>
  )
}

function chaveComentario(texto: string) {
  return texto.trim().normalize('NFD').replace(/\p{M}/gu, '').toLowerCase()
}

function FormularioLancamento({
  form, salvando, ehGasto, comentariosSugeridos, categoria, onChange, onSalvar, onFechar,
}: {
  form: FormLancamento
  salvando: boolean
  ehGasto: boolean
  comentariosSugeridos: string[]
  categoria: CategoriaLancamento
  onChange: (form: FormLancamento) => void
  onSalvar: (e: React.FormEvent) => void
  onFechar: () => void
}) {
  return (
    <form onSubmit={onSalvar} data-cy="formLancamento" className="bg-gray-50 rounded-xl p-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
      <input className={inputClass} placeholder="Descrição" required
        data-cy="inputDescricaoLancamento"
        value={form.descricao} onChange={(e) => onChange({ ...form, descricao: e.target.value })} />
      <input className={inputClass} type="text" inputMode="numeric" required
        placeholder="dd/mm/aaaa"
        autoComplete="off"
        maxLength={10}
        data-cy="inputDataLancamento"
        value={form.dataTexto}
        onKeyDown={(e) => {
          if (e.code !== 'NumpadDivide') return
          e.preventDefault()
          e.stopPropagation()
          const el = e.currentTarget
          const inicio = el.selectionStart ?? form.dataTexto.length
          const fim = el.selectionEnd ?? inicio
          const proximo = (form.dataTexto.slice(0, inicio) + '/' + form.dataTexto.slice(fim))
            .replace(/[^\d/]/g, '')
            .slice(0, 10)
          onChange({ ...form, dataTexto: proximo, data: dataBrParaIso(proximo) ?? '' })
          const pos = Math.min(inicio + 1, proximo.length)
          requestAnimationFrame(() => el.setSelectionRange(pos, pos))
        }}
        onChange={(e) => {
          const proximo = e.target.value.replace(/[^\d/]/g, '').slice(0, 10)
          onChange({ ...form, dataTexto: proximo, data: dataBrParaIso(proximo) ?? '' })
        }} />
      <input className={inputClass} placeholder="Valor" required
        data-cy="inputValorLancamento"
        value={form.valor} onChange={(e) => onChange({ ...form, valor: e.target.value })} />
      <input className={inputClass} placeholder="Comentário (opcional)"
        data-cy="inputComentarioLancamento"
        list={`comentarios-${categoria}`}
        value={form.comentario} onChange={(e) => onChange({ ...form, comentario: e.target.value })} />
      <datalist id={`comentarios-${categoria}`}>
        {comentariosSugeridos.map((comentario) => <option key={comentario} value={comentario} />)}
      </datalist>
      {ehGasto && (
        <>
          <select className={inputClass} value={form.tag}
            data-cy="selectTagLancamento"
            onChange={(e) => onChange({ ...form, tag: e.target.value })}>
            <option value="" data-cy="optTagSelecione">Tag (opcional)</option>
            {TAGS_GASTO.map((tag) => <option key={tag} value={tag} data-cy={`optTag-${tag}`}>{tag}</option>)}
          </select>
          <div className="sm:col-span-2">
            <label className="block text-xs text-gray-500 mb-1">Comprovantes (PDF, JPG, PNG ou WEBP)</label>
            <input
              type="file"
              multiple
              accept={ACCEPT_COMPROVANTE}
              className="block w-full text-sm text-gray-600"
              data-cy="fileComprovanteLancamento"
              onChange={(e) => {
                const escolhidos = Array.from(e.target.files ?? [])
                e.target.value = ''
                if (!escolhidos.length) return
                const juntos = [...form.arquivos]
                for (const arquivo of escolhidos) {
                  const repetido = juntos.some((atual) => atual.name === arquivo.name && atual.size === arquivo.size)
                  if (!repetido) juntos.push(arquivo)
                }
                onChange({ ...form, arquivos: juntos })
              }}
            />
            {(form.comprovantes.length > 0 || form.arquivos.length > 0) && (
              <ul data-cy="listaComprovantesLancamento" className="mt-2 space-y-1">
                {form.comprovantes.map((item) => (
                  <li key={item.path} className="flex items-center justify-between gap-2 text-xs text-gray-600">
                    <span className="truncate">{item.nome}</span>
                    <button
                      type="button"
                      data-cy="btnRemoverComprovante"
                      className="text-red-600 hover:text-red-700"
                      onClick={() => onChange({
                        ...form,
                        comprovantes: form.comprovantes.filter((atual) => atual.path !== item.path),
                      })}
                    >
                      Remover
                    </button>
                  </li>
                ))}
                {form.arquivos.map((arquivo) => (
                  <li key={`${arquivo.name}-${arquivo.size}`} className="flex items-center justify-between gap-2 text-xs text-gray-600">
                    <span className="truncate">{arquivo.name}</span>
                    <button
                      type="button"
                      data-cy="btnRemoverComprovanteNovo"
                      className="text-red-600 hover:text-red-700"
                      onClick={() => onChange({
                        ...form,
                        arquivos: form.arquivos.filter((atual) => !(atual.name === arquivo.name && atual.size === arquivo.size)),
                      })}
                    >
                      Remover
                    </button>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </>
      )}
      <label className="flex items-center gap-2 text-sm text-gray-700 sm:col-span-2">
        <input
          type="checkbox"
          checked={form.conta_no_total}
          data-cy="checkEntraNoTotal"
          onChange={(e) => onChange({ ...form, conta_no_total: e.target.checked })}
        />
        Entra no total
      </label>
      <div className="flex gap-2 sm:col-span-2">
        <button type="submit" disabled={salvando}
          data-cy="btnSalvarLancamento"
          className="px-4 py-2 bg-indigo-600 text-white text-sm rounded-lg disabled:opacity-60">
          {salvando ? <Loader2 size={14} className="animate-spin" /> : form.id ? 'Salvar' : 'Adicionar'}
        </button>
        <button type="button" onClick={onFechar} data-cy="btnCancelarLancamento" className="px-4 py-2 border border-gray-300 text-sm rounded-lg">
          Cancelar
        </button>
      </div>
    </form>
  )
}

function Bloco({
  categoria, titulo, ano, mes, itens, ehGasto, formAberto, form, salvando,
  onNovo, onEditar, onExcluir, onFechar, onChange, onSalvar, onAbrirComprovante, onAlternarConta,
}: {
  categoria: CategoriaLancamento
  titulo: string
  ano: number
  mes: number
  itens: Lancamento[]
  ehGasto: boolean
  formAberto: boolean
  form: FormLancamento
  salvando: boolean
  onNovo: () => void
  onEditar: (item: Lancamento) => void
  onExcluir: (item: Lancamento) => void
  onFechar: () => void
  onChange: (form: FormLancamento) => void
  onSalvar: (e: React.FormEvent) => void
  onAbrirComprovante?: (path: string) => void
  onAlternarConta: (item: Lancamento) => void
}) {
  const total = soma(itens.filter(entraNaConta))
  const colunas = ehGasto ? 8 : 6
  const editandoId = formAberto && form.id ? form.id : null
  const novoAberto = formAberto && !form.id
  const fimRef = useRef<HTMLDivElement>(null)
  const acompanharFim = useRef(false)
  const quantidadeAnterior = useRef(itens.length)
  const [filtroComentario, setFiltroComentario] = useState('')
  const [menuRelatorio, setMenuRelatorio] = useState(false)
  const [exportando, setExportando] = useState(false)

  const gruposComentario = useMemo(() => {
    const mapa = new Map<string, { rotulo: string; itens: Lancamento[] }>()
    for (const item of itens) {
      const comentario = item.comentario?.trim() ?? ''
      if (!comentario) continue
      const chave = chaveComentario(comentario)
      const atual = mapa.get(chave)
      if (atual) atual.itens.push(item)
      else mapa.set(chave, { rotulo: comentario, itens: [item] })
    }
    return [...mapa.entries()].sort((a, b) => a[1].rotulo.localeCompare(b[1].rotulo, 'pt-BR'))
  }, [itens])

  const comentariosSugeridos = useMemo(() => {
    const vistos = new Set<string>()
    const lista: string[] = []
    for (const item of itens) {
      const comentario = item.comentario?.trim() ?? ''
      if (!comentario) continue
      const chave = chaveComentario(comentario)
      if (vistos.has(chave)) continue
      vistos.add(chave)
      lista.push(comentario)
    }
    return lista.sort((a, b) => a.localeCompare(b, 'pt-BR'))
  }, [itens])

  const grupoFiltrado = gruposComentario.find(([chave]) => chave === filtroComentario)?.[1] ?? null
  const itensVisiveis = grupoFiltrado ? grupoFiltrado.itens : itens
  const somaFiltro = soma(itensVisiveis)

  useEffect(() => {
    if (filtroComentario && !gruposComentario.some(([chave]) => chave === filtroComentario)) {
      setFiltroComentario('')
    }
  }, [filtroComentario, gruposComentario])

  async function exportar(formato: FormatoRelatorioBloco) {
    setMenuRelatorio(false)
    setExportando(true)
    try {
      await exportarRelatorioBloco({
        itens: itensVisiveis,
        ehGasto,
        titulo,
        mes,
        ano,
        categoria,
        comentario: grupoFiltrado?.rotulo ?? null,
        formato,
      })
    } finally {
      setExportando(false)
    }
  }

  useEffect(() => {
    if (!novoAberto) return
    acompanharFim.current = true
    fimRef.current?.scrollIntoView({ block: 'nearest' })
  }, [novoAberto])

  useEffect(() => {
    const cresceu = itens.length > quantidadeAnterior.current
    quantidadeAnterior.current = itens.length
    if (!acompanharFim.current || !cresceu || novoAberto) return
    acompanharFim.current = false
    fimRef.current?.scrollIntoView({ block: 'nearest' })
  }, [itens.length, novoAberto])

  return (
    <div data-cy={`blocoLancamento-${categoria}`} className="bg-white border border-gray-200 rounded-2xl p-5">
      <div className="flex items-start justify-between gap-3 mb-4">
        <h3 className="font-medium text-gray-900">{titulo}</h3>
        {itens.length > 0 && (
          <div className="relative">
            <button
              type="button"
              data-cy={`btnRelatorioBloco-${categoria}`}
              disabled={exportando}
              aria-label="Relatório"
              title="Relatório"
              onClick={() => setMenuRelatorio((aberto) => !aberto)}
              className="inline-flex items-center justify-center p-1.5 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 disabled:opacity-60"
            >
              <FileDown size={14} />
            </button>
            {menuRelatorio && (
              <div className="absolute right-0 mt-1 w-28 bg-white border border-gray-200 rounded-lg shadow-sm z-10 py-1">
                {(['xlsx', 'pdf', 'json'] as FormatoRelatorioBloco[]).map((formato) => (
                  <button
                    key={formato}
                    type="button"
                    data-cy={`btnExportar-${categoria}-${formato}`}
                    onClick={() => exportar(formato)}
                    className="block w-full text-left px-3 py-1.5 text-xs text-gray-700 hover:bg-gray-50"
                  >
                    {formato.toUpperCase()}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {gruposComentario.length > 0 && (
        <div className="mb-4 flex flex-wrap items-center gap-3">
          <label className="text-xs text-gray-500" htmlFor={`filtroComentario-${categoria}`}>Comentário</label>
          <select
            id={`filtroComentario-${categoria}`}
            data-cy={`selectFiltroComentario-${categoria}`}
            className="border border-gray-300 rounded-lg px-3 py-2 text-sm text-gray-900 bg-white"
            value={filtroComentario}
            onChange={(e) => setFiltroComentario(e.target.value)}
          >
            <option value="" data-cy={`optFiltroComentarioTodos-${categoria}`}>Todos os lançamentos</option>
            {gruposComentario.map(([chave, grupo]) => (
              <option key={chave} value={chave} data-cy={`optFiltroComentario-${categoria}`}>{grupo.rotulo}</option>
            ))}
          </select>
          {grupoFiltrado && (
            <p data-cy={`somaFiltroComentario-${categoria}`} className="text-sm text-gray-700">
              {grupoFiltrado.itens.length} {grupoFiltrado.itens.length === 1 ? 'lançamento' : 'lançamentos'} · Soma {formatarMoeda(somaFiltro)}
            </p>
          )}
        </div>
      )}

      {itens.length === 0 ? (
        <p data-cy={`vazioBloco-${categoria}`} className="text-sm text-gray-400">Nenhum lançamento neste bloco.</p>
      ) : (
        <div className="overflow-x-auto">
          <table className={`w-full table-fixed text-sm ${ehGasto ? 'min-w-[52rem]' : 'min-w-[36rem]'}`}>
            <colgroup>
              <col />
              <col style={{ width: '6rem' }} />
              <col style={{ width: '6.75rem' }} />
              <col style={{ width: '2.75rem' }} />
              <col style={{ width: '3.5rem' }} />
              {ehGasto && <col style={{ width: '8rem' }} />}
              {ehGasto && <col style={{ width: '7.5rem' }} />}
              <col style={{ width: '4rem' }} />
            </colgroup>
            <thead>
              <tr className="text-left text-xs text-gray-500 border-b border-gray-100">
                <th className="py-2 pr-3 font-medium">Descrição</th>
                <th className="py-2 pr-3 font-medium">Data</th>
                <th className="py-2 pr-3 font-medium">Valor</th>
                <th className="py-2 pr-3 font-medium">%</th>
                <th className="py-2 pr-3 font-medium">Conta</th>
                {ehGasto && <th className="py-2 pr-3 font-medium">Tag</th>}
                {ehGasto && <th className="py-2 pr-3 font-medium">Comprovantes</th>}
                <th className="py-2 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {itensVisiveis.map((item) => (
                <Fragment key={item.id}>
                  <tr data-cy={`lancamentoItem-${item.id}`} className={`border-b border-gray-50 ${entraNaConta(item) ? '' : 'opacity-60'}`}>
                    <td className="py-2 pr-3 align-top">
                      <p className="text-gray-900 break-words">{item.descricao}</p>
                      {item.comentario && <p className="text-xs text-gray-400 break-words">{item.comentario}</p>}
                    </td>
                    <td className="py-2 pr-3 text-gray-600 whitespace-nowrap align-top">{formatarDataISO(item.data)}</td>
                    <td className="py-2 pr-3 text-gray-900 whitespace-nowrap align-top">{formatarMoeda(Number(item.valor))}</td>
                    <td className="py-2 pr-3 text-gray-500 whitespace-nowrap align-top">
                      {entraNaConta(item) ? `${percentual(Number(item.valor), total).toFixed(0)}%` : '—'}
                    </td>
                    <td className="py-2 pr-3 align-top">
                      <button
                        type="button"
                        role="switch"
                        aria-checked={entraNaConta(item)}
                        aria-label={entraNaConta(item) ? 'Entra no total' : 'Não entra no total'}
                        data-cy={`toggleContaLancamento-${item.id}`}
                        onClick={() => onAlternarConta(item)}
                        className={`relative inline-flex h-5 w-9 shrink-0 rounded-full transition-colors ${entraNaConta(item) ? 'bg-indigo-600' : 'bg-gray-300'}`}
                      >
                        <span className={`inline-block h-4 w-4 translate-y-0.5 rounded-full bg-white transition-transform ${entraNaConta(item) ? 'translate-x-4' : 'translate-x-0.5'}`} />
                      </button>
                    </td>
                    {ehGasto && <td className="py-2 pr-3 text-gray-500 break-words align-top">{item.tag || '—'}</td>}
                    {ehGasto && (
                      <td className="py-2 pr-3 align-top whitespace-nowrap">
                        {comprovantesDoLancamento(item).length > 0 ? (
                          <div className="flex flex-col gap-1">
                            {comprovantesDoLancamento(item).map((comprovante, indice) => (
                              <button
                                key={comprovante.path}
                                type="button"
                                title={comprovante.nome}
                                onClick={() => onAbrirComprovante?.(comprovante.path)}
                                data-cy={indice === 0 ? `btnVerComprovante-${item.id}` : `btnVerComprovante-${item.id}-${indice}`}
                                className="inline-flex items-center gap-1 text-indigo-600 hover:text-indigo-700"
                              >
                                <Paperclip size={14} /> {comprovantesDoLancamento(item).length > 1 ? `Ver ${indice + 1}` : 'Ver'}
                              </button>
                            ))}
                          </div>
                        ) : <span className="text-gray-300">—</span>}
                      </td>
                    )}
                    <td className="py-2 text-right whitespace-nowrap align-top">
                      <button onClick={() => onEditar(item)} data-cy={`btnEditarLancamento-${item.id}`} className="p-1.5 text-gray-400 hover:text-green-600"><Pencil size={14} /></button>
                      <button onClick={() => onExcluir(item)} data-cy={`btnExcluirLancamento-${item.id}`} className="p-1.5 text-gray-400 hover:text-red-600"><Trash2 size={14} /></button>
                    </td>
                  </tr>
                  {editandoId === item.id && (
                    <tr>
                      <td colSpan={colunas} className="pb-3">
                        <FormularioLancamento
                          form={form}
                          salvando={salvando}
                          ehGasto={ehGasto}
                          comentariosSugeridos={comentariosSugeridos}
                          categoria={categoria}
                          onChange={onChange}
                          onSalvar={onSalvar}
                          onFechar={onFechar}
                        />
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
              <tr>
                <td className="pt-3 font-medium text-gray-900">Total</td>
                <td></td>
                <td data-cy={`totalBloco-${categoria}`} className="pt-3 font-medium text-gray-900">{formatarMoeda(total)}</td>
                <td className="pt-3 text-gray-500">{total > 0 ? '100%' : '—'}</td>
                <td></td>
                {ehGasto && <td></td>}
                {ehGasto && <td></td>}
                <td></td>
              </tr>
            </tbody>
          </table>
        </div>
      )}

      <div ref={fimRef} className="mt-4">
        {novoAberto && (
          <div className="mb-4">
            <FormularioLancamento
              form={form}
              salvando={salvando}
              ehGasto={ehGasto}
              comentariosSugeridos={comentariosSugeridos}
              categoria={categoria}
              onChange={onChange}
              onSalvar={onSalvar}
              onFechar={onFechar}
            />
          </div>
        )}
        <button onClick={onNovo} data-cy={`btnAdicionarLancamento-${categoria}`} className="flex items-center gap-1 text-sm text-indigo-600 hover:text-indigo-700">
          <Plus size={14} /> Adicionar
        </button>
      </div>
    </div>
  )
}
