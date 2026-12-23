'use client'

import { useEffect, useRef, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import AcessoGuard from '@/components/AcessoGuard'
import { usePermissao } from '@/lib/hooks/usePermissao'
import ModalConfirmacao from '@/components/ModalConfirmacao'
import {
  BUCKET_DOCUMENTOS,
  TIPOS_DOCUMENTO,
  labelTipoDocumento,
  type Documento,
  type PastaDocumento,
  type TipoDocumento,
} from '@/lib/documentos'
import { extrairTextoDocumento, normalizarBusca } from '@/lib/texto-documento'
import {
  ArrowLeft,
  Download,
  Eye,
  FileText,
  Folder,
  FolderInput,
  FolderPlus,
  Loader2,
  Pencil,
  Plus,
  Search,
  Trash2,
} from 'lucide-react'

export default function DocumentosPage() {
  const { podeDocumentos, carregando } = usePermissao()
  return (
    <AcessoGuard
      permitido={podeDocumentos}
      carregando={carregando}
      mensagem="Os documentos são visíveis apenas para Super Admin e Admin."
    >
      <DocumentosConteudo />
    </AcessoGuard>
  )
}

function mensagemAmigavel(texto: string) {
  if (/pastas_documentos|pasta_id|pasta_pai_id/.test(texto)) {
    return 'Para usar as pastas, execute o script docs/migrations-pastas-documentos.sql no SQL Editor do Supabase e atualize a página.'
  }
  if (/conteudo_texto/.test(texto)) {
    return 'Para buscar palavras de dentro do arquivo, execute o script docs/migrations-documentos-busca.sql no SQL Editor do Supabase e atualize a página.'
  }
  return texto
}

function DocumentosConteudo() {
  const supabase = createClient()
  const { userId } = usePermissao()
  const [lista, setLista] = useState<Documento[]>([])
  const [pastas, setPastas] = useState<PastaDocumento[]>([])
  const [pastaAtual, setPastaAtual] = useState<string | null>(null)
  const [carregando, setCarregando] = useState(true)
  const [mostrarForm, setMostrarForm] = useState(false)
  const [mostrarPasta, setMostrarPasta] = useState(false)
  const [nomePasta, setNomePasta] = useState('')
  const [salvando, setSalvando] = useState(false)
  const [erro, setErro] = useState('')
  const [excluindo, setExcluindo] = useState<Documento | null>(null)
  const [excluindoPasta, setExcluindoPasta] = useState<PastaDocumento | null>(null)
  const [excluindoLoading, setExcluindoLoading] = useState(false)
  const [movendo, setMovendo] = useState<Documento | null>(null)
  const [movendoPasta, setMovendoPasta] = useState<PastaDocumento | null>(null)
  const [destino, setDestino] = useState('')
  const [movendoLoading, setMovendoLoading] = useState(false)
  const [renomeando, setRenomeando] = useState(false)
  const [nomeRenomear, setNomeRenomear] = useState('')
  const [busca, setBusca] = useState('')
  const [buscaConteudo, setBuscaConteudo] = useState(true)
  const [indexando, setIndexando] = useState(false)
  const [lendoTexto, setLendoTexto] = useState(false)
  const indexandoRef = useRef(false)
  const [form, setForm] = useState({
    titulo: '',
    tipo: 'ata' as TipoDocumento,
    arquivo: null as File | null,
  })

  const termo = normalizarBusca(busca.trim())
  const pastaAberta = pastas.find((pasta) => pasta.id === pastaAtual) ?? null
  const pesquisando = termo.length > 0
  const listaFiltrada = pesquisando
    ? lista.filter((doc) => (
      normalizarBusca(doc.titulo).includes(termo)
      || normalizarBusca(doc.conteudo_texto ?? '').includes(termo)
    ))
    : lista.filter((doc) => (doc.pasta_id ?? null) === (pastaAberta?.id ?? null))

  async function carregar() {
    const [docs, pastasRes] = await Promise.all([
      supabase.from('documentos').select('id, titulo, tipo, storage_path, pasta_id, conteudo_texto, criado_por, created_at').order('created_at', { ascending: false }),
      supabase.from('pastas_documentos').select('*').order('nome', { ascending: true }),
    ])
    let documentos = (docs.data ?? []) as Documento[]
    let mensagem = docs.error?.message ?? pastasRes.error?.message ?? ''
    if (docs.error && /conteudo_texto/.test(docs.error.message)) {
      const legado = await supabase.from('documentos').select('id, titulo, tipo, storage_path, pasta_id, criado_por, created_at').order('created_at', { ascending: false })
      documentos = (legado.data ?? []) as Documento[]
      mensagem = legado.error?.message ?? pastasRes.error?.message ?? docs.error.message
      setBuscaConteudo(false)
    } else if (!docs.error) {
      setBuscaConteudo(true)
    }
    setErro(mensagemAmigavel(mensagem))
    setLista(documentos)
    setPastas((pastasRes.data ?? []) as PastaDocumento[])
    setCarregando(false)
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void carregar()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  useEffect(() => {
    if (carregando || !buscaConteudo || salvando || indexandoRef.current) return
    const pendente = lista.find((doc) => doc.conteudo_texto == null)
    if (!pendente) {
      setIndexando(false)
      return
    }
    indexandoRef.current = true
    setIndexando(true)
    void (async () => {
      let texto = ''
      try {
        const { data, error } = await supabase.storage.from(BUCKET_DOCUMENTOS).download(pendente.storage_path)
        if (error || !data) throw error ?? new Error('arquivo')
        texto = await extrairTextoDocumento(data, pendente.storage_path)
      } catch {
        texto = ''
      }
      const { error } = await supabase.from('documentos').update({ conteudo_texto: texto }).eq('id', pendente.id)
      if (!error) {
        setLista((atual) => atual.map((doc) => doc.id === pendente.id ? { ...doc, conteudo_texto: texto } : doc))
      } else {
        setBuscaConteudo(false)
        setErro(mensagemAmigavel(error.message))
      }
      indexandoRef.current = false
      setIndexando(false)
    })()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [carregando, buscaConteudo, salvando, lista])

  function caminho(id: string | null) {
    const trilha: PastaDocumento[] = []
    const vistos = new Set<string>()
    let atual = id
    while (atual && !vistos.has(atual)) {
      vistos.add(atual)
      const pasta = pastas.find((item) => item.id === atual)
      if (!pasta) break
      trilha.unshift(pasta)
      atual = pasta.pasta_pai_id
    }
    return trilha
  }

  function nomeDaPasta(id: string | null) {
    const nomes = caminho(id).map((pasta) => pasta.nome)
    return nomes.length ? nomes.join(' / ') : 'Fora de pastas'
  }

  function descendentes(id: string) {
    const ids = new Set<string>()
    const fila = [id]
    while (fila.length > 0) {
      const atual = fila.pop()
      if (!atual) continue
      for (const pasta of pastas) {
        if (pasta.pasta_pai_id === atual && !ids.has(pasta.id)) {
          ids.add(pasta.id)
          fila.push(pasta.id)
        }
      }
    }
    return ids
  }

  function pastaDuplicada(nome: string, paiId: string | null, ignorarId?: string) {
    const alvo = nome.trim().toLowerCase()
    return pastas.some((pasta) => (
      pasta.id !== ignorarId
      && (pasta.pasta_pai_id ?? null) === paiId
      && pasta.nome.trim().toLowerCase() === alvo
    ))
  }

  async function salvar() {
    if (!form.titulo.trim() || !form.arquivo) {
      setErro('Informe o título e anexe um arquivo.')
      return
    }
    const tiposOk = ['application/pdf', 'image/jpeg', 'image/png']
    if (!tiposOk.includes(form.arquivo.type) && !/\.(pdf|jpe?g|png)$/i.test(form.arquivo.name)) {
      setErro('O arquivo deve ser PDF, JPG ou PNG.')
      return
    }
    if (form.arquivo.size > 10 * 1024 * 1024) {
      setErro('O arquivo deve ter no máximo 10MB.')
      return
    }
    setSalvando(true)
    setErro('')
    const ext = form.arquivo.name.split('.').pop() || 'bin'
    const path = `${userId}/${crypto.randomUUID()}.${ext}`
    const { error: upError } = await supabase.storage
      .from(BUCKET_DOCUMENTOS)
      .upload(path, form.arquivo, { upsert: true })
    if (upError) {
      setSalvando(false)
      setErro(upError.message)
      return
    }
    const pastaId = pastaAberta?.id ?? null
    let conteudoTexto: string | null = null
    if (buscaConteudo) {
      setLendoTexto(true)
      try {
        conteudoTexto = await extrairTextoDocumento(form.arquivo, form.arquivo.name)
      } catch {
        conteudoTexto = null
      }
      setLendoTexto(false)
    }
    const { error } = await supabase.from('documentos').insert({
      titulo: form.titulo.trim(),
      tipo: form.tipo,
      storage_path: path,
      criado_por: userId,
      ...(pastaId ? { pasta_id: pastaId } : {}),
      ...(buscaConteudo && conteudoTexto != null ? { conteudo_texto: conteudoTexto } : {}),
    })
    setSalvando(false)
    if (error) {
      await supabase.storage.from(BUCKET_DOCUMENTOS).remove([path])
      setErro(mensagemAmigavel(error.message))
      return
    }
    setForm({ titulo: '', tipo: 'ata', arquivo: null })
    setMostrarForm(false)
    carregar()
  }

  async function criarPasta() {
    const nome = nomePasta.trim()
    if (!nome) {
      setErro('Informe o nome da pasta.')
      return
    }
    const paiId = pastaAberta?.id ?? null
    if (pastaDuplicada(nome, paiId)) {
      setErro('Já existe uma pasta com esse nome neste lugar.')
      return
    }
    setSalvando(true)
    setErro('')
    const { error } = await supabase.from('pastas_documentos').insert({
      nome,
      ...(paiId ? { pasta_pai_id: paiId } : {}),
    })
    setSalvando(false)
    if (error) {
      setErro(error.code === '23505' ? 'Já existe uma pasta com esse nome neste lugar.' : mensagemAmigavel(error.message))
      return
    }
    setNomePasta('')
    setMostrarPasta(false)
    carregar()
  }

  async function renomearPasta() {
    if (!pastaAberta) return
    const nome = nomeRenomear.trim()
    if (!nome) {
      setErro('Informe o nome da pasta.')
      return
    }
    if (pastaDuplicada(nome, pastaAberta.pasta_pai_id ?? null, pastaAberta.id)) {
      setErro('Já existe uma pasta com esse nome neste lugar.')
      return
    }
    setSalvando(true)
    setErro('')
    const { error } = await supabase.from('pastas_documentos').update({ nome }).eq('id', pastaAberta.id)
    setSalvando(false)
    if (error) {
      setErro(error.code === '23505' ? 'Já existe uma pasta com esse nome neste lugar.' : mensagemAmigavel(error.message))
      return
    }
    setRenomeando(false)
    carregar()
  }

  async function abrir(path: string) {
    const { data, error } = await supabase.storage
      .from(BUCKET_DOCUMENTOS)
      .createSignedUrl(path, 3600)
    if (error || !data?.signedUrl) {
      setErro(error?.message ?? 'Não foi possível abrir o documento.')
      return
    }
    window.open(data.signedUrl, '_blank', 'noopener,noreferrer')
  }

  async function baixar(doc: Documento) {
    const ext = doc.storage_path.includes('.') ? doc.storage_path.split('.').pop() : ''
    const nome = ext ? `${doc.titulo}.${ext}` : doc.titulo
    const { data, error } = await supabase.storage
      .from(BUCKET_DOCUMENTOS)
      .createSignedUrl(doc.storage_path, 3600, { download: nome })
    if (error || !data?.signedUrl) {
      setErro(error?.message ?? 'Não foi possível baixar o documento.')
      return
    }
    const link = document.createElement('a')
    link.href = data.signedUrl
    link.rel = 'noopener'
    document.body.appendChild(link)
    link.click()
    link.remove()
  }

  async function confirmarExclusao() {
    if (excluindo) {
      setExcluindoLoading(true)
      await supabase.storage.from(BUCKET_DOCUMENTOS).remove([excluindo.storage_path])
      const { error } = await supabase.from('documentos').delete().eq('id', excluindo.id)
      setExcluindoLoading(false)
      setExcluindo(null)
      if (error) {
        setErro(error.message)
        return
      }
      carregar()
      return
    }
    if (!excluindoPasta) return
    const destinoPai = excluindoPasta.pasta_pai_id
    setExcluindoLoading(true)
    const sobePastas = await supabase
      .from('pastas_documentos')
      .update({ pasta_pai_id: destinoPai })
      .eq('pasta_pai_id', excluindoPasta.id)
    const sobeArquivos = sobePastas.error
      ? sobePastas
      : await supabase.from('documentos').update({ pasta_id: destinoPai }).eq('pasta_id', excluindoPasta.id)
    const removida = sobeArquivos.error
      ? sobeArquivos
      : await supabase.from('pastas_documentos').delete().eq('id', excluindoPasta.id)
    setExcluindoLoading(false)
    setExcluindoPasta(null)
    if (removida.error) {
      setErro(mensagemAmigavel(removida.error.message))
      return
    }
    if (pastaAtual === excluindoPasta.id) setPastaAtual(destinoPai)
    carregar()
  }

  function fecharMover() {
    setMovendo(null)
    setMovendoPasta(null)
  }

  async function confirmarMover() {
    const pastaId = destino || null
    if (movendoPasta) {
      if ((movendoPasta.pasta_pai_id ?? null) === pastaId) {
        fecharMover()
        return
      }
      if (pastaId && (pastaId === movendoPasta.id || descendentes(movendoPasta.id).has(pastaId))) {
        setErro('Uma pasta não pode ficar dentro dela mesma.')
        fecharMover()
        return
      }
      setMovendoLoading(true)
      setErro('')
      const { error } = await supabase
        .from('pastas_documentos')
        .update({ pasta_pai_id: pastaId })
        .eq('id', movendoPasta.id)
      setMovendoLoading(false)
      fecharMover()
      if (error) {
        setErro(mensagemAmigavel(error.message))
        return
      }
      carregar()
      return
    }
    if (!movendo) return
    if ((movendo.pasta_id ?? null) === pastaId) {
      fecharMover()
      return
    }
    setMovendoLoading(true)
    setErro('')
    const { error } = await supabase.from('documentos').update({ pasta_id: pastaId }).eq('id', movendo.id)
    setMovendoLoading(false)
    fecharMover()
    if (error) {
      setErro(mensagemAmigavel(error.message))
      return
    }
    carregar()
  }

  function formatarData(iso: string) {
    return new Intl.DateTimeFormat('pt-BR', {
      timeZone: 'America/Sao_Paulo',
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    }).format(new Date(iso))
  }

  function entrarPasta(pasta: PastaDocumento) {
    setBusca('')
    setPastaAtual(pasta.id)
    setMostrarForm(false)
    setMostrarPasta(false)
    setRenomeando(false)
    setErro('')
  }

  function voltarRaiz() {
    setPastaAtual(null)
    setRenomeando(false)
    setMostrarForm(false)
    setErro('')
  }

  const pastasAqui = pastas.filter((pasta) => (pasta.pasta_pai_id ?? null) === (pastaAberta?.id ?? null))
  const raizVazia = !pesquisando && !pastaAberta && pastas.length === 0 && lista.length === 0
  const localVazio = !pesquisando && !raizVazia && listaFiltrada.length === 0 && pastasAqui.length === 0
  const semArquivosSoltos = !pesquisando && !pastaAberta && !raizVazia && listaFiltrada.length === 0 && pastasAqui.length > 0
  const mostrarLista = carregando || raizVazia || (pesquisando && listaFiltrada.length === 0) || localVazio || semArquivosSoltos || listaFiltrada.length > 0

  return (
    <div data-cy="pageDocumentos" className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <FileText className="text-indigo-600" />
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Documentos</h1>
            <p className="text-sm text-gray-500">ATAs, estatuto, ofícios e outros arquivos da igreja</p>
          </div>
        </div>
        <div className="flex flex-wrap gap-2">
          {!mostrarPasta && (
            <button
              onClick={() => { setMostrarPasta(true); setMostrarForm(false); setErro('') }}
              data-cy="btnNovaPasta"
              className="flex items-center gap-2 border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium px-4 py-2.5 rounded-xl transition-colors"
            >
              <FolderPlus size={16} /> Nova pasta
            </button>
          )}
          {!mostrarForm && (
            <button
              onClick={() => { setMostrarForm(true); setMostrarPasta(false); setErro('') }}
              data-cy="btnNovoDocumento"
              className="flex items-center gap-2 bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium px-4 py-2.5 rounded-xl transition-colors"
            >
              <Plus size={16} /> Novo documento
            </button>
          )}
        </div>
      </div>

      {indexando && (
        <p data-cy="msgIndexandoDocumentos" className="text-sm text-gray-500">Lendo o texto dos arquivos antigos para a busca...</p>
      )}

      {erro && (
        <div data-cy="msgErroDocumentos" className="bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg px-4 py-2.5">
          {erro}
        </div>
      )}

      {mostrarPasta && (
        <div data-cy="formPasta" className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Nova pasta</h2>
          {pastaAberta && (
            <p className="text-sm text-gray-500">Será criada dentro de {nomeDaPasta(pastaAberta.id)}.</p>
          )}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Nome *</label>
            <input
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm"
              placeholder="Ex: Assembleias"
              value={nomePasta}
              onChange={(e) => setNomePasta(e.target.value)}
              data-cy="inputNomePasta"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={criarPasta}
              disabled={salvando}
              data-cy="btnSalvarPasta"
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg"
            >
              {salvando && <Loader2 size={14} className="animate-spin" />}
              {salvando ? 'Salvando...' : 'Criar pasta'}
            </button>
            <button
              onClick={() => { setMostrarPasta(false); setNomePasta('') }}
              data-cy="btnCancelarPasta"
              className="px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      {mostrarForm && (
        <div data-cy="formDocumento" className="bg-white border border-gray-200 rounded-2xl p-5 space-y-4">
          <h2 className="font-semibold text-gray-900">Anexar documento</h2>
          {pastaAberta && (
            <p className="text-sm text-gray-500">Será salvo na pasta {pastaAberta.nome}.</p>
          )}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="sm:col-span-2">
              <label className="block text-sm font-medium text-gray-700 mb-1">Título *</label>
              <input
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm"
                placeholder="Ex: ATA da assembleia de março"
                value={form.titulo}
                onChange={(e) => setForm((p) => ({ ...p, titulo: e.target.value }))}
                data-cy="inputTituloDocumento"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Tipo</label>
              <select
                className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm"
                value={form.tipo}
                onChange={(e) => setForm((p) => ({ ...p, tipo: e.target.value as TipoDocumento }))}
                data-cy="selectTipoDocumento"
              >
                {TIPOS_DOCUMENTO.map((t) => (
                  <option key={t.valor} value={t.valor} data-cy={`optTipoDocumento-${t.valor}`}>{t.label}</option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Arquivo (PDF, JPG ou PNG, até 10MB) *</label>
              <input
                type="file"
                accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
                className="block w-full text-sm text-gray-600"
                data-cy="fileDocumento"
                onChange={(e) => setForm((p) => ({ ...p, arquivo: e.target.files?.[0] ?? null }))}
              />
            </div>
          </div>
          <div className="flex gap-2">
            <button
              onClick={salvar}
              disabled={salvando}
              data-cy="btnSalvarDocumento"
              className="flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg"
            >
              {salvando && <Loader2 size={14} className="animate-spin" />}
              {lendoTexto ? 'Lendo o texto...' : salvando ? 'Enviando...' : 'Salvar'}
            </button>
            <button
              onClick={() => { setMostrarForm(false); setForm({ titulo: '', tipo: 'ata', arquivo: null }) }}
              data-cy="btnCancelarDocumento"
              className="px-4 py-2 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50"
            >
              Cancelar
            </button>
          </div>
        </div>
      )}

      <div className="relative">
        <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
        <input
          type="search"
          placeholder="Buscar por nome ou palavra do arquivo..."
          value={busca}
          onChange={(e) => setBusca(e.target.value)}
          data-cy="inputBuscaDocumento"
          className="w-full min-h-11 pl-9 pr-4 py-2.5 border border-gray-300 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 bg-white text-gray-900"
        />
      </div>

      {!pesquisando && pastaAberta && (
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5 min-w-0 text-sm">
            <button
              type="button"
              onClick={voltarRaiz}
              data-cy="btnVoltarDocumentos"
              className="inline-flex items-center gap-1.5 font-medium text-indigo-600 hover:text-indigo-700"
            >
              <ArrowLeft size={16} /> Documentos
            </button>
            {caminho(pastaAberta.id).map((pasta, index, trilha) => {
              const ultima = index === trilha.length - 1
              return (
                <span key={pasta.id} className="inline-flex items-center gap-1.5 min-w-0">
                  <span className="text-gray-300">/</span>
                  {ultima && renomeando ? (
                    <input
                      className="border border-gray-300 rounded-lg px-3 py-1.5 text-sm min-w-0"
                      value={nomeRenomear}
                      onChange={(e) => setNomeRenomear(e.target.value)}
                      data-cy="inputRenomearPasta"
                    />
                  ) : ultima ? (
                    <span data-cy="nomePastaAberta" className="font-semibold text-gray-900 truncate">{pasta.nome}</span>
                  ) : (
                    <button
                      type="button"
                      onClick={() => entrarPasta(pasta)}
                      className="font-medium text-indigo-600 hover:text-indigo-700 truncate"
                    >
                      {pasta.nome}
                    </button>
                  )}
                </span>
              )
            })}
          </div>
          <div className="flex gap-2">
            {renomeando ? (
              <>
                <button
                  type="button"
                  onClick={renomearPasta}
                  disabled={salvando}
                  data-cy="btnSalvarRenomearPasta"
                  className="px-3 py-1.5 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white text-sm font-medium rounded-lg"
                >
                  Salvar
                </button>
                <button
                  type="button"
                  onClick={() => setRenomeando(false)}
                  className="px-3 py-1.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50"
                >
                  Cancelar
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => { setMovendoPasta(pastaAberta); setMovendo(null); setDestino(pastaAberta.pasta_pai_id ?? '') }}
                  data-cy="btnMoverPastaAberta"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50"
                >
                  <FolderInput size={14} /> Mover
                </button>
                <button
                  type="button"
                  onClick={() => { setRenomeando(true); setNomeRenomear(pastaAberta.nome) }}
                  data-cy="btnRenomearPasta"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 text-gray-700 text-sm font-medium rounded-lg hover:bg-gray-50"
                >
                  <Pencil size={14} /> Renomear
                </button>
                <button
                  type="button"
                  onClick={() => setExcluindoPasta(pastaAberta)}
                  data-cy="btnExcluirPasta"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 border border-red-200 text-red-600 text-sm font-medium rounded-lg hover:bg-red-50"
                >
                  <Trash2 size={14} /> Excluir pasta
                </button>
              </>
            )}
          </div>
        </div>
      )}

      {!pesquisando && pastasAqui.length > 0 && (
        <div data-cy="listaPastas" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {pastasAqui.map((pasta) => {
            const arquivos = lista.filter((doc) => doc.pasta_id === pasta.id).length
            const subpastas = pastas.filter((item) => item.pasta_pai_id === pasta.id).length
            const partes = [
              subpastas === 0 ? '' : subpastas === 1 ? '1 pasta' : `${subpastas} pastas`,
              arquivos === 0 ? '' : arquivos === 1 ? '1 arquivo' : `${arquivos} arquivos`,
            ].filter(Boolean)
            return (
              <div key={pasta.id} data-cy={`pastaItem-${pasta.id}`} className="flex items-center gap-3 bg-white border border-gray-200 rounded-2xl px-4 py-3">
                <button
                  type="button"
                  onClick={() => entrarPasta(pasta)}
                  data-cy={`btnAbrirPasta-${pasta.id}`}
                  className="flex flex-1 items-center gap-3 min-w-0 text-left"
                >
                  <Folder className="text-indigo-600 shrink-0" size={22} />
                  <span className="min-w-0">
                    <span className="block text-sm font-medium text-gray-900 truncate">{pasta.nome}</span>
                    <span className="block text-xs text-gray-500">{partes.length ? partes.join(' · ') : 'Vazia'}</span>
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => { setMovendoPasta(pasta); setMovendo(null); setDestino(pasta.pasta_pai_id ?? '') }}
                  data-cy={`btnMoverPasta-${pasta.id}`}
                  title="Mover pasta"
                  aria-label="Mover pasta"
                  className="inline-flex items-center justify-center size-8 rounded-lg text-indigo-600 hover:bg-indigo-50 transition-colors"
                >
                  <FolderInput size={16} />
                </button>
                <button
                  type="button"
                  onClick={() => setExcluindoPasta(pasta)}
                  data-cy={`btnExcluirPasta-${pasta.id}`}
                  title="Excluir pasta"
                  aria-label="Excluir pasta"
                  className="inline-flex items-center justify-center size-8 rounded-lg text-red-600 hover:bg-red-50 transition-colors"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            )
          })}
        </div>
      )}

      {mostrarLista && (
      <div className="bg-white border border-gray-200 rounded-2xl overflow-hidden">
        {carregando ? (
          <div data-cy="loadingDocumentos" className="py-16 text-center text-gray-400 text-sm">Carregando...</div>
        ) : raizVazia ? (
          <div data-cy="vazioDocumentos" className="flex flex-col items-center justify-center py-16 text-gray-400">
            <FileText size={40} className="mb-3 opacity-30" />
            <p className="font-medium">Nenhum documento anexado</p>
          </div>
        ) : pesquisando && listaFiltrada.length === 0 ? (
          <div data-cy="vazioBuscaDocumentos" className="flex flex-col items-center justify-center py-16 text-gray-400">
            <Search size={40} className="mb-3 opacity-30" />
            <p className="font-medium">Nenhum documento encontrado</p>
            <p className="text-sm mt-1">Tente outro nome ou outra palavra</p>
          </div>
        ) : localVazio || semArquivosSoltos ? (
          <div data-cy="vazioPastaDocumentos" className="flex flex-col items-center justify-center py-16 text-gray-400">
            <FileText size={40} className="mb-3 opacity-30" />
            <p className="font-medium">{pastaAberta ? 'Esta pasta está vazia' : 'Nenhum arquivo fora das pastas'}</p>
          </div>
        ) : (
          <table data-cy="listaDocumentos" className="w-full">
            <thead>
              <tr className="border-b border-gray-100 bg-gray-50">
                <th className="text-left text-xs font-medium text-gray-500 px-4 py-3">Documento</th>
                {pesquisando && (
                  <th className="text-left text-xs font-medium text-gray-500 px-4 py-3 hidden sm:table-cell">Pasta</th>
                )}
                <th className="text-left text-xs font-medium text-gray-500 px-4 py-3 hidden sm:table-cell">Tipo</th>
                <th className="text-left text-xs font-medium text-gray-500 px-4 py-3 hidden md:table-cell">Data</th>
                <th className="text-right text-xs font-medium text-gray-500 px-4 py-3">Ações</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {listaFiltrada.map((doc) => (
                <tr key={doc.id} data-cy={`documentoItem-${doc.id}`} className="hover:bg-gray-50">
                  <td className="px-4 py-3 text-sm font-medium text-gray-900">
                    {doc.titulo}
                    {pesquisando && (
                      <span className="sm:hidden block text-xs font-normal text-gray-500 mt-0.5">{nomeDaPasta(doc.pasta_id)}</span>
                    )}
                  </td>
                  {pesquisando && (
                    <td className="px-4 py-3 hidden sm:table-cell text-sm text-gray-500">{nomeDaPasta(doc.pasta_id)}</td>
                  )}
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className="text-xs font-medium px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700">
                      {labelTipoDocumento(doc.tipo)}
                    </span>
                  </td>
                  <td className="px-4 py-3 hidden md:table-cell text-sm text-gray-500">
                    {formatarData(doc.created_at)}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => { setMovendo(doc); setMovendoPasta(null); setDestino(doc.pasta_id ?? '') }}
                        data-cy={`btnMoverDocumento-${doc.id}`}
                        title="Mover"
                        aria-label="Mover"
                        className="inline-flex items-center justify-center size-8 rounded-lg text-indigo-600 hover:bg-indigo-50 transition-colors"
                      >
                        <FolderInput size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => baixar(doc)}
                        data-cy={`btnBaixarDocumento-${doc.id}`}
                        title="Baixar"
                        aria-label="Baixar"
                        className="inline-flex items-center justify-center size-8 rounded-lg text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-100 dark:hover:text-indigo-700 transition-colors"
                      >
                        <Download size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => abrir(doc.storage_path)}
                        data-cy={`btnAbrirDocumento-${doc.id}`}
                        title="Abrir"
                        aria-label="Abrir"
                        className="inline-flex items-center justify-center size-8 rounded-lg text-indigo-600 hover:bg-indigo-50 dark:hover:bg-indigo-100 dark:hover:text-indigo-700 transition-colors"
                      >
                        <Eye size={16} />
                      </button>
                      <button
                        type="button"
                        onClick={() => setExcluindo(doc)}
                        data-cy={`btnExcluirDocumento-${doc.id}`}
                        title="Excluir"
                        aria-label="Excluir"
                        className="inline-flex items-center justify-center size-8 rounded-lg text-red-600 hover:bg-red-50 dark:hover:bg-red-950 dark:hover:text-red-400 transition-colors"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      )}

      <ModalConfirmacao
        aberto={!!excluindo || !!excluindoPasta}
        titulo={excluindo ? 'Excluir documento' : 'Excluir pasta'}
        mensagem={
          excluindo
            ? `Excluir "${excluindo.titulo}"? Esta ação não pode ser desfeita.`
            : `Excluir a pasta "${excluindoPasta?.nome}"? Pastas e arquivos de dentro sobem para ${excluindoPasta?.pasta_pai_id ? nomeDaPasta(excluindoPasta.pasta_pai_id) : 'fora de pastas'}.`
        }
        textoBotaoPrimario="Excluir"
        carregando={excluindoLoading}
        perigo
        onConfirmar={confirmarExclusao}
        onCancelar={() => { setExcluindo(null); setExcluindoPasta(null) }}
      />

      {(movendo || movendoPasta) && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div data-cy="modalMoverDocumento" className="bg-white rounded-2xl p-6 max-w-sm w-full mx-4 shadow-xl space-y-4">
            <h2 className="text-lg font-bold text-gray-900">{movendoPasta ? 'Mover pasta' : 'Mover documento'}</h2>
            <p className="text-sm text-gray-600">
              Escolha onde fica &quot;{movendoPasta ? movendoPasta.nome : movendo?.titulo}&quot;.
            </p>
            <select
              className="w-full border border-gray-300 rounded-lg px-3 py-2.5 text-sm"
              value={destino}
              onChange={(e) => setDestino(e.target.value)}
              data-cy="selectDestinoPasta"
            >
              <option value="">Fora de pastas</option>
              {(movendoPasta
                ? pastas.filter((pasta) => pasta.id !== movendoPasta.id && !descendentes(movendoPasta.id).has(pasta.id))
                : pastas
              ).map((pasta) => (
                <option key={pasta.id} value={pasta.id}>{nomeDaPasta(pasta.id)}</option>
              ))}
            </select>
            <div className="flex gap-3">
              <button
                type="button"
                onClick={fecharMover}
                disabled={movendoLoading}
                data-cy="btnCancelarMover"
                className="flex-1 px-4 py-2.5 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={confirmarMover}
                disabled={movendoLoading}
                data-cy="btnConfirmarMover"
                className="flex-1 px-4 py-2.5 rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50"
              >
                {movendoLoading ? 'Movendo...' : 'Mover'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
