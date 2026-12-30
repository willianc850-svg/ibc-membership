import {
  entraNaConta,
  formatarDataISO,
  formatarMoeda,
  soma,
  type Lancamento,
} from "@/lib/tesouraria";

export type FormatoRelatorioBloco = "xlsx" | "pdf" | "json";

type LinhaRelatorio = {
  descricao: string;
  data: string;
  valor: number;
  comentario: string;
  entra_no_total: boolean;
  tag: string;
};

function linhasDoRelatorio(
  itens: Lancamento[],
  ehGasto: boolean,
): LinhaRelatorio[] {
  return itens.map((item) => ({
    descricao: item.descricao,
    data: formatarDataISO(item.data),
    valor: Number(item.valor),
    comentario: item.comentario ?? "",
    entra_no_total: entraNaConta(item),
    tag: ehGasto ? (item.tag ?? "") : "",
  }));
}

function baixarArquivo(conteudo: BlobPart, nome: string, tipo: string) {
  const url = URL.createObjectURL(new Blob([conteudo], { type: tipo }));
  const link = document.createElement("a");
  link.href = url;
  link.download = nome;
  link.click();
  URL.revokeObjectURL(url);
}

function nomeDaPlanilha(titulo: string) {
  return titulo.replace(/[:\\/?*[\]]/g, " ").slice(0, 31) || "Lançamentos";
}

function cabecalhoRelatorio(ehGasto: boolean) {
  return ehGasto
    ? ["Descrição", "Data", "Valor", "Comentário", "Entra no total", "Tag"]
    : ["Descrição", "Data", "Valor", "Comentário", "Entra no total"];
}

function entraNoTotalTexto(entra: boolean) {
  return entra ? "Sim" : "Não";
}

export async function exportarRelatorioBloco({
  itens,
  ehGasto,
  titulo,
  mes,
  ano,
  categoria,
  comentario,
  formato,
}: {
  itens: Lancamento[];
  ehGasto: boolean;
  titulo: string;
  mes: number;
  ano: number;
  categoria: string;
  comentario: string | null;
  formato: FormatoRelatorioBloco;
}) {
  const linhas = linhasDoRelatorio(itens, ehGasto);
  const base = `tesouraria-${ano}-${String(mes).padStart(2, "0")}-${categoria}`;
  const nome = `${base}.${formato}`;

  if (formato === "json") {
    const saida = ehGasto
      ? linhas
      : linhas.map(({ tag: _tag, ...linha }) => linha);
    baixarArquivo(JSON.stringify(saida, null, 2), nome, "application/json");
    return;
  }

  if (formato === "xlsx") {
    const XLSX = await import("xlsx");
    const cabecalho = cabecalhoRelatorio(ehGasto);
    const corpo = linhas.map((linha) => {
      const campos: (string | number)[] = [
        linha.descricao,
        linha.data,
        linha.valor,
        linha.comentario,
        entraNoTotalTexto(linha.entra_no_total),
      ];
      if (ehGasto) campos.push(linha.tag);
      return campos;
    });
    const planilha = XLSX.utils.aoa_to_sheet([cabecalho, ...corpo]);
    const intervalo = XLSX.utils.decode_range(planilha["!ref"] ?? "A1");
    for (let linha = 1; linha <= intervalo.e.r; linha++) {
      const celula = planilha[XLSX.utils.encode_cell({ r: linha, c: 2 })];
      if (!celula) continue;
      celula.t = "n";
      celula.z = '"R$" #,##0.00';
      celula.w = formatarMoeda(Number(celula.v));
    }
    planilha["!cols"] = ehGasto
      ? [
          { wch: 38 },
          { wch: 12 },
          { wch: 14 },
          { wch: 38 },
          { wch: 16 },
          { wch: 22 },
        ]
      : [{ wch: 38 }, { wch: 12 }, { wch: 14 }, { wch: 38 }, { wch: 16 }];
    if (planilha["!ref"]) planilha["!autofilter"] = { ref: planilha["!ref"] };
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, planilha, nomeDaPlanilha(titulo));
    XLSX.writeFile(workbook, nome, { cellNF: true });
    return;
  }

  const { default: jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4", orientation: "landscape" });
  const tituloPdf = comentario ? `${titulo} — ${comentario}` : titulo;
  const paginaLargura = 297;
  const margem = 14;
  const colunas = ehGasto
    ? [
        { titulo: "Descrição", x: 14, largura: 62 },
        { titulo: "Data", x: 78, largura: 24 },
        { titulo: "Valor", x: 104, largura: 28 },
        { titulo: "Comentário", x: 134, largura: 78 },
        { titulo: "Entra no total", x: 214, largura: 30 },
        { titulo: "Tag", x: 246, largura: 37 },
      ]
    : [
        { titulo: "Descrição", x: 14, largura: 78 },
        { titulo: "Data", x: 94, largura: 24 },
        { titulo: "Valor", x: 120, largura: 30 },
        { titulo: "Comentário", x: 152, largura: 90 },
        { titulo: "Entra no total", x: 244, largura: 39 },
      ];

  function desenharCabecalho(y: number) {
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.setTextColor(17, 24, 39);
    for (const coluna of colunas) doc.text(coluna.titulo, coluna.x, y);
    doc.setDrawColor(209, 213, 219);
    doc.line(margem, y + 2, paginaLargura - margem, y + 2);
    doc.setFont("helvetica", "normal");
    return y + 8;
  }

  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(tituloPdf, margem, 16);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`${String(mes).padStart(2, "0")}/${ano}`, margem, 23);
  doc.text(`Soma ${formatarMoeda(soma(itens))}`, margem, 29);

  let y = desenharCabecalho(38);

  for (const linha of linhas) {
    const descricao = doc.splitTextToSize(
      linha.descricao,
      colunas[0].largura,
    ) as string[];
    const comentarioLinhas = doc.splitTextToSize(
      linha.comentario || "—",
      colunas[3].largura,
    ) as string[];
    const tagLinhas = ehGasto
      ? (doc.splitTextToSize(linha.tag || "—", colunas[5].largura) as string[])
      : [];
    const altura =
      Math.max(descricao.length, comentarioLinhas.length, tagLinhas.length, 1) *
      5;

    if (y + altura > 196) {
      doc.addPage();
      y = desenharCabecalho(16);
    }

    doc.setFontSize(9);
    doc.setTextColor(17, 24, 39);
    doc.text(descricao, colunas[0].x, y);
    doc.text(linha.data, colunas[1].x, y);
    doc.text(formatarMoeda(linha.valor), colunas[2].x, y);
    doc.setTextColor(75, 85, 99);
    doc.text(comentarioLinhas, colunas[3].x, y);
    doc.setTextColor(17, 24, 39);
    doc.text(entraNoTotalTexto(linha.entra_no_total), colunas[4].x, y);
    if (ehGasto) doc.text(tagLinhas, colunas[5].x, y);
    y += altura + 2;
  }

  doc.save(nome);
}
