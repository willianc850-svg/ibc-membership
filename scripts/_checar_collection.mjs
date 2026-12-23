import fs from 'node:fs'

const caminho = 'testes/api-performance/postman/collections/ibc-api.postman_collection.json'
const collection = JSON.parse(fs.readFileSync(caminho, 'utf8'))
const nomes = []

function andar(itens) {
  for (const item of itens) {
    if (item.item) andar(item.item)
    else nomes.push(item.name)
  }
}

andar(collection.item)
const texto = fs.readFileSync(caminho, 'utf8')
const segredos = ['123456', 'eyJ', 'service_role', 'willianc850']
const achados = segredos.filter((item) => texto.includes(item))
console.log(collection.info.schema)
console.log(collection.item.map((pasta) => pasta.name).join(' | '))
console.log(nomes.length)
console.log(nomes.join('\n'))
console.log(achados.length ? `SEGREDO ${achados.join(',')}` : 'sem segredo')
