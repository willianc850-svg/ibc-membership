import fs from 'fs'

const BASE = 'http://localhost:3000'
const src = fs.readFileSync(new URL('./_gerar_cts_temp.py', import.meta.url), 'utf8')
const start = src.indexOf('add(16')
const end = src.indexOf('\ncorpo =')
const calls = src.slice(start, end).replace(/(PRE_(?:SA|MEMBROS)) \+ (\[[^\]]+\])/g, '$1.concat($2)')

const PRE_SA = [`Aplicação em ${BASE}.`, 'Sessão de SUPER_ADMIN.']
const PRE_MEMBROS = PRE_SA.concat(['Existe ao menos um membro na lista.'])
const casos = []

function caso(num, titulo, objetivo, pre, passos, esperado, evidencia) {
  if (!Array.isArray(pre) || !Array.isArray(passos)) {
    throw new Error(`CT-${num} pre/passos invalidos: ${typeof pre} ${typeof passos}`)
  }
  const preTxt = pre.map((p) => `- ${p}`).join('\n')
  const passosTxt = passos.map((p, i) => `${i + 1}. ${p}`).join('\n')
  const n = String(num).padStart(3, '0')
  return `#### CT-${n} - ${titulo}
**Objetivo**
${objetivo}

**Pré-condição**
${preTxt}

**Passos**
${passosTxt}

**Resultado esperado**
${esperado}

**Resultado obtido**
Pendente de execução em ${BASE}.

**Status**
Pendente

**Evidência**
\`evidence/${evidencia}\`

`
}

function add(...args) {
  casos.push(caso(...args))
}

const runner = new Function('add', 'PRE_SA', 'PRE_MEMBROS', 'BASE', calls)
runner(add, PRE_SA, PRE_MEMBROS, BASE)

const alvo = new URL('../testes/plano-de-testes-ibc/casos-de-teste/casos-de-teste.md', import.meta.url)
let texto = fs.readFileSync(alvo, 'utf8')
const ini = texto.indexOf('#### CT-019 - Perfil completo')
const fim = texto.indexOf('## 3. Testes de CRUD por Módulo')
if (ini < 0 || fim < 0) throw new Error(`marcadores ${ini} ${fim}`)
texto = texto.slice(0, ini) + casos.join('') + texto.slice(fim)
fs.writeFileSync(alvo, texto)
console.log('casos', casos.length)
