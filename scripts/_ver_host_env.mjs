import fs from 'node:fs'

const texto = fs.readFileSync('.env.local', 'utf8')
const chaves = [...texto.matchAll(/^([A-Z0-9_]+)=/gm)].map((item) => item[1])
const url = texto.match(/NEXT_PUBLIC_SUPABASE_URL=(.*)/)?.[1]?.trim().replace(/^["']|["']$/g, '') ?? ''
let host = 'sem-url'
try {
  host = new URL(url).host
} catch {
  host = 'url-invalida'
}
console.log(chaves.join('\n'))
console.log('HOST ' + host)
