import fs from 'node:fs'

const texto = fs.readFileSync('.env.local', 'utf8')

function valor(nome) {
  const linha = texto.split(/\r?\n/).find((item) => item.startsWith(`${nome}=`))
  if (!linha) return ''
  return linha.slice(nome.length + 1).trim().replace(/^["']|["']$/g, '')
}

const url = valor('NEXT_PUBLIC_SUPABASE_URL').replace(/\/$/, '')
const chave = valor('SUPABASE_SERVICE_ROLE_KEY')
const anon = valor('NEXT_PUBLIC_SUPABASE_ANON_KEY')
const email = 'superadmin@teste.com'
const senha = '123456**'
const cabecalhos = {
  apikey: chave,
  Authorization: `Bearer ${chave}`,
  'Content-Type': 'application/json',
}

const criado = await fetch(`${url}/auth/v1/admin/users`, {
  method: 'POST',
  headers: cabecalhos,
  body: JSON.stringify({
    email,
    password: senha,
    email_confirm: true,
    user_metadata: { nome: 'Super Admin Teste' },
  }),
})

let usuario = null
if (criado.ok) {
  usuario = await criado.json()
} else {
  const detalhe = await criado.json()
  const lista = await fetch(`${url}/auth/v1/admin/users?page=1&per_page=200`, { headers: cabecalhos })
  const corpo = await lista.json()
  usuario = (corpo.users ?? []).find((item) => (item.email ?? '').toLowerCase() === email) ?? null
  if (!usuario) {
    console.log(`ERRO_CRIAR ${criado.status} ${detalhe.msg ?? detalhe.message ?? detalhe.error_code ?? 'falha'}`)
    process.exit(1)
  }
  const atualizado = await fetch(`${url}/auth/v1/admin/users/${usuario.id}`, {
    method: 'PUT',
    headers: cabecalhos,
    body: JSON.stringify({ password: senha, email_confirm: true }),
  })
  if (!atualizado.ok) {
    console.log(`ERRO_SENHA ${atualizado.status}`)
    process.exit(1)
  }
}

const perfil = await fetch(`${url}/rest/v1/perfis`, {
  method: 'POST',
  headers: {
    ...cabecalhos,
    Prefer: 'resolution=merge-duplicates,return=representation',
  },
  body: JSON.stringify({
    id: usuario.id,
    role: 'SUPER_ADMIN',
    nome: 'Super Admin Teste',
    convite_pendente: false,
  }),
})

if (!perfil.ok) {
  const detalhe = await perfil.text()
  console.log(`ERRO_PERFIL ${perfil.status} ${detalhe.slice(0, 180)}`)
  process.exit(1)
}

const login = await fetch(`${url}/auth/v1/token?grant_type=password`, {
  method: 'POST',
  headers: { apikey: anon, 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password: senha }),
})

console.log(JSON.stringify({
  email,
  role: 'SUPER_ADMIN',
  email_confirmado: true,
  login: login.ok ? 'ok' : 'falhou',
}, null, 2))
