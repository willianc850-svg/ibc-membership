import fs from 'node:fs'

const texto = fs.readFileSync('.env.local', 'utf8')

function valor(nome) {
  const linha = texto.split(/\r?\n/).find((item) => item.startsWith(`${nome}=`))
  if (!linha) return ''
  return linha.slice(nome.length + 1).trim().replace(/^["']|["']$/g, '')
}

const url = valor('NEXT_PUBLIC_SUPABASE_URL').replace(/\/$/, '')
const chave = valor('SUPABASE_SERVICE_ROLE_KEY')
const alvos = new Set([
  'superadmin@teste.com',
  'diretoria@teste.com',
  'tesoureiro@teste.com',
  'usuario@teste.com',
])

const cabecalhos = {
  apikey: chave,
  Authorization: `Bearer ${chave}`,
}

const achados = []
const contas = []
let total = 0

for (let pagina = 1; pagina <= 20; pagina += 1) {
  const resposta = await fetch(`${url}/auth/v1/admin/users?page=${pagina}&per_page=200`, {
    headers: cabecalhos,
  })
  if (!resposta.ok) {
    console.log(`ERRO_AUTH ${resposta.status}`)
    process.exit(1)
  }
  const corpo = await resposta.json()
  const usuarios = corpo.users ?? []
  total += usuarios.length
  for (const usuario of usuarios) {
    const email = (usuario.email ?? '').toLowerCase()
    const item = {
      email: usuario.email,
      id: usuario.id,
      email_confirmado: Boolean(usuario.email_confirmed_at),
      ultimo_login: usuario.last_sign_in_at,
    }
    contas.push(item)
    if (alvos.has(email)) achados.push(item)
  }
  if (usuarios.length < 200) break
}

const ids = contas.map((item) => item.id).join(',')
const perfis = await fetch(`${url}/rest/v1/perfis?select=id,role,nome&id=in.(${ids})`, {
  headers: { ...cabecalhos, Accept: 'application/json' },
})
const lista = perfis.ok ? await perfis.json() : []
for (const item of contas) {
  const perfil = lista.find((perfilItem) => perfilItem.id === item.id)
  item.role = perfil?.role ?? null
  item.nome = perfil?.nome ?? null
  delete item.id
}

console.log(JSON.stringify({
  projeto: new URL(url).host,
  usuarios_auth: total,
  contas_teste_encontradas: achados.map((item) => item.email),
  contas,
}, null, 2))
