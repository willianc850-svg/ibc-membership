export type TipoLancamento = 'entrada' | 'saida'

export type CategoriaLancamento =
  | 'dizimos'
  | 'ofertas'
  | 'missoes'
  | 'outros'
  | 'gastos_fixos'
  | 'gastos_variaveis'
  | 'outros_gastos'
  | 'ofertas_saida'

export type ComprovanteLancamento = {
  id: string
  path: string
  nome: string
}

export type Lancamento = {
  id: string
  data: string
  descricao: string
  valor: number
  comentario: string | null
  tipo: TipoLancamento
  categoria: CategoriaLancamento
  tag: string | null
  comprovante_path: string | null
  lancamento_comprovantes?: ComprovanteLancamento[]
  conta_no_total: boolean
  criado_por: string | null
  created_at: string
}

export const TAGS_GASTO = [
  'Administração',
  'Tarifas',
  'Consumíveis',
  'Emergenciais',
  'Eventos',
  'Manutenção predial',
  'Materiais',
  'Mídia e comunicação',
  'Ministérios',
  'Missões',
  'Ofertas e contribuições',
  'Pessoal',
  'Plano cooperativo',
  'Remuneração pastoral',
  'Reserva / investimento',
  'Serviços',
  'Serviços administrativos',
  'Transporte e deslocamento',
] as const

export const BLOCOS_RECEITA: { categoria: CategoriaLancamento; titulo: string }[] = [
  { categoria: 'dizimos', titulo: 'Receita — dízimos' },
  { categoria: 'ofertas', titulo: 'Receita — ofertas' },
  { categoria: 'missoes', titulo: 'Receitas — missões' },
  { categoria: 'outros', titulo: 'Receitas — outros' },
]

export const BLOCOS_GASTO: { categoria: CategoriaLancamento; titulo: string }[] = [
  { categoria: 'gastos_fixos', titulo: 'Gastos fixos' },
  { categoria: 'gastos_variaveis', titulo: 'Gastos variáveis' },
  { categoria: 'outros_gastos', titulo: 'Outros gastos' },
  { categoria: 'ofertas_saida', titulo: 'Ofertas (saída)' },
]

export const BUCKET_COMPROVANTES = 'comprovantes-tesouraria'

export const ACCEPT_COMPROVANTE = '.pdf,.jpg,.jpeg,.png,.webp,application/pdf,image/jpeg,image/png,image/webp'

const TIPOS_COMPROVANTE = ['application/pdf', 'image/jpeg', 'image/png', 'image/webp']

export function erroDoComprovante(arquivo: File) {
  const tipoOk = TIPOS_COMPROVANTE.includes(arquivo.type) || /\.(pdf|jpe?g|png|webp)$/i.test(arquivo.name)
  if (!tipoOk) return 'O comprovante deve ser PDF, JPG, PNG ou WEBP.'
  if (arquivo.size > 10 * 1024 * 1024) return 'Cada comprovante deve ter no máximo 10MB.'
  return null
}

export function comprovantesDoLancamento(item: Lancamento): ComprovanteLancamento[] {
  if (item.lancamento_comprovantes?.length) return item.lancamento_comprovantes
  if (item.comprovante_path) {
    return [{ id: '', path: item.comprovante_path, nome: 'Comprovante' }]
  }
  return []
}

export const MESES = [
  'Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
  'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro',
]

export const TRIMESTRES = [
  { id: 1, label: '1º trimestre (Jan–Mar)', meses: [1, 2, 3] },
  { id: 2, label: '2º trimestre (Abr–Jun)', meses: [4, 5, 6] },
  { id: 3, label: '3º trimestre (Jul–Set)', meses: [7, 8, 9] },
  { id: 4, label: '4º trimestre (Out–Dez)', meses: [10, 11, 12] },
]

export function labelRole(role: string) {
  if (role === 'SUPER_ADMIN') return 'Super Admin'
  if (role === 'ADMIN') return 'Admin'
  if (role === 'TESOUREIRO') return 'Tesoureiro'
  return 'Usuário'
}

export function formatarMoeda(valor: number) {
  return valor.toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' })
}

export function formatarDataISO(iso: string) {
  const [y, m, d] = iso.slice(0, 10).split('-')
  if (!y || !m || !d) return iso
  return `${d}/${m}/${y}`
}

export function percentual(valor: number, total: number) {
  if (total <= 0) return 0
  return (valor / total) * 100
}

export function soma(lista: { valor: number }[]) {
  return lista.reduce((acc, item) => acc + Number(item.valor || 0), 0)
}

export function entraNaConta(item: { conta_no_total?: boolean | null }) {
  return item.conta_no_total !== false
}

export function labelCategoria(categoria: CategoriaLancamento) {
  return [...BLOCOS_RECEITA, ...BLOCOS_GASTO].find((b) => b.categoria === categoria)?.titulo ?? categoria
}

export function tipoDaCategoria(categoria: CategoriaLancamento): TipoLancamento {
  return BLOCOS_RECEITA.some((b) => b.categoria === categoria) ? 'entrada' : 'saida'
}

export function inicioFimMes(ano: number, mes: number) {
  const inicio = `${ano}-${String(mes).padStart(2, '0')}-01`
  const ultimo = new Date(ano, mes, 0).getDate()
  const fim = `${ano}-${String(mes).padStart(2, '0')}-${String(ultimo).padStart(2, '0')}`
  return { inicio, fim }
}
