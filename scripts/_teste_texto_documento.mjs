import { writeFileSync, unlinkSync } from 'node:fs'
import { createRequire } from 'node:module'

const require = createRequire(import.meta.url)
const pdfjs = await import('pdfjs-dist/legacy/build/pdf.mjs')

const pdf = `%PDF-1.4
1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj
2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj
3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 300 144] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj
4 0 obj << /Length 44 >> stream
BT /F1 24 Tf 40 80 Td (carrobusca) Tj ET
endstream
endobj
5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj
xref
0 6
0000000000 65535 f 
0000000009 00000 n 
0000000058 00000 n 
0000000115 00000 n 
0000000266 00000 n 
0000000360 00000 n 
trailer << /Size 6 /Root 1 0 R >>
startxref
430
%%EOF
`
const dados = new TextEncoder().encode(pdf)
const doc = await pdfjs.getDocument({ data: dados }).promise
const pagina = await doc.getPage(1)
const conteudo = await pagina.getTextContent()
const texto = conteudo.items.map((item) => ('str' in item ? item.str : '')).join(' ')
console.log('pdf', texto.includes('carrobusca') ? 'ok' : texto)

const { createCanvas } = require('@napi-rs/canvas')
const canvas = createCanvas(640, 160)
const ctx = canvas.getContext('2d')
ctx.fillStyle = '#ffffff'
ctx.fillRect(0, 0, 640, 160)
ctx.fillStyle = '#000000'
ctx.font = '48px sans-serif'
ctx.fillText('carrobusca', 40, 100)
const png = canvas.toBuffer('image/png')
writeFileSync('scripts/_teste_ocr.png', png)

const { createWorker } = await import('tesseract.js')
const worker = await createWorker('por')
const lido = await worker.recognize(png)
await worker.terminate()
console.log('ocr', /carrobusca/i.test(lido.data.text) ? 'ok' : lido.data.text)
unlinkSync('scripts/_teste_ocr.png')
