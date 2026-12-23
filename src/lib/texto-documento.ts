const LIMITE_TEXTO = 100_000;
const MINIMO_TEXTO_POR_PAGINA = 40;

type TrabalhadorOcr = {
  recognize: (
    imagem: Blob | HTMLCanvasElement,
  ) => Promise<{ data: { text: string } }>;
};

let trabalhadorOcr: Promise<TrabalhadorOcr> | null = null;

export function normalizarBusca(texto: string) {
  return texto.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

function limitar(texto: string) {
  return texto.replace(/\s+/g, " ").trim().slice(0, LIMITE_TEXTO);
}

function ehPdf(arquivo: Blob, nome: string) {
  return arquivo.type === "application/pdf" || /\.pdf$/i.test(nome);
}

async function obterOcr() {
  if (!trabalhadorOcr) {
    trabalhadorOcr = import("tesseract.js").then(async ({ createWorker }) => {
      const worker = await createWorker("por");
      return worker;
    });
  }
  return trabalhadorOcr;
}

async function lerImagem(imagem: Blob | HTMLCanvasElement) {
  const worker = await obterOcr();
  const resultado = await worker.recognize(imagem);
  return resultado.data.text ?? "";
}

async function abrirPdf(arquivo: Blob) {
  const pdfjs = await import("pdfjs-dist");
  pdfjs.GlobalWorkerOptions.workerSrc = "/pdf.worker.min.mjs";
  const data = new Uint8Array(await arquivo.arrayBuffer());
  return pdfjs.getDocument({
    data,
    standardFontDataUrl: "/pdfjs-standard-fonts/",
  });
}

async function textoDoPdf(arquivo: Blob) {
  const tarefa = await abrirPdf(arquivo);
  const pdf = await tarefa.promise;
  try {
    const partes: string[] = [];
    for (let numero = 1; numero <= pdf.numPages; numero += 1) {
      const pagina = await pdf.getPage(numero);
      const conteudo = await pagina.getTextContent();
      const texto = conteudo.items
        .map((item) => ("str" in item ? item.str : ""))
        .join(" ");
      partes.push(texto);
    }
    const junto = partes.join("\n");
    const letras = junto.replace(/\s+/g, "");
    if (letras.length >= MINIMO_TEXTO_POR_PAGINA * pdf.numPages) return junto;

    const lido: string[] = [];
    for (let numero = 1; numero <= pdf.numPages; numero += 1) {
      const pagina = await pdf.getPage(numero);
      const viewport = pagina.getViewport({ scale: 2 });
      const canvas = document.createElement("canvas");
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const contexto = canvas.getContext("2d");
      if (!contexto) continue;
      await pagina.render({ canvas, canvasContext: contexto, viewport })
        .promise;
      lido.push(await lerImagem(canvas));
    }
    return lido.join("\n");
  } finally {
    await tarefa.destroy();
  }
}

export async function extrairTextoDocumento(arquivo: Blob, nome: string) {
  const texto = ehPdf(arquivo, nome)
    ? await textoDoPdf(arquivo)
    : await lerImagem(arquivo);
  return limitar(texto);
}
