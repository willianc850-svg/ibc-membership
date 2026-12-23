const origem = 'https://ibc-membership-git-develop-willian-s-projects1.vercel.app'
const pagina = await fetch(`${origem}/login`)
const html = await pagina.text()
const indiceHtml = html.toLowerCase().indexOf('supabase')
console.log('html supabase', indiceHtml)
if (indiceHtml >= 0) console.log(html.slice(indiceHtml - 40, indiceHtml + 160))
const indiceEnv = html.indexOf('NEXT_PUBLIC_SUPABASE')
console.log('html env', indiceEnv)
const srcs = []

let achado = ''
for (const src of srcs) {
  const url = src.startsWith('http') ? src : `${origem}${src}`
  const texto = await (await fetch(url)).text()
  if (texto.toLowerCase().includes('supabase')) {
    achado = texto
    const indice = texto.toLowerCase().indexOf('supabase')
    console.log('trecho', texto.slice(Math.max(0, indice - 80), indice + 120).replace(/eyJ[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+/g, 'JWT'))
    break
  }
}

const host = achado.match(/https:\/\/[a-z0-9]+\.supabase\.co/)?.[0] ?? 'nao-achou'
const chave = achado.match(/eyJ[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+\.[a-zA-Z0-9_-]+/)?.[0] ?? ''
console.log('host', host)
console.log('chave', chave ? 'sim' : 'nao')

if (host.startsWith('http') && chave) {
  const login = await fetch(`${host}/auth/v1/token?grant_type=password`, {
    method: 'POST',
    headers: { apikey: chave, 'Content-Type': 'application/json' },
    body: JSON.stringify({ email: 'willianc850@gmail.com', password: '123456**' }),
  })
  const corpo = await login.json()
  console.log('login', login.status, corpo.error_description || corpo.msg || corpo.error || corpo.message || 'ok')
}
