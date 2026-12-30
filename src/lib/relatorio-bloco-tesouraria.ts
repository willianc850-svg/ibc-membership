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
    const cabecalho = ehGasto
      ? ["descricao", "data", "valor", "comentario", "entra_no_total", "tag"]
      : ["descricao", "data", "valor", "comentario", "entra_no_total"];
    const corpo = linhas.map((linha) => {
      const campos: (string | number)[] = [
        linha.descricao,
        linha.data,
        linha.valor,
        linha.comentario,
        linha.entra_no_total ? "sim" : "nao",
      ];
      if (ehGasto) campos.push(linha.tag);
      return campos;
    });
    const planilha = XLSX.utils.aoa_to_sheet([cabecalho, ...corpo]);
    planilha["!cols"] = ehGasto
      ? [
          { wch: 36 },
          { wch: 12 },
          { wch: 12 },
          { wch: 36 },
          { wch: 16 },
          { wch: 16 },
        ]
      : [{ wch: 36 }, { wch: 12 }, { wch: 12 }, { wch: 36 }, { wch: 16 }];
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, planilha, nomeDaPlanilha(titulo));
    XLSX.writeFile(workbook, nome);
    return;
  }

  const { default: jsPDF } = await import("jspdf");
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const tituloPdf = comentario ? `${titulo} — ${comentario}` : titulo;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(14);
  doc.text(tituloPdf, 14, 18);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(10);
  doc.text(`${String(mes).padStart(2, "0")}/${ano}`, 14, 25);
  doc.text(`Soma ${formatarMoeda(soma(itens))}`, 14, 31);

  let y = 40;
  doc.setFont("helvetica", "bold");
  doc.text("Descrição", 14, y);
  doc.text("Data", 92, y);
  doc.text("Valor", 118, y);
  doc.text("Conta", 148, y);
  if (ehGasto) doc.text("Tag", 168, y);
  y += 6;
  doc.setFont("helvetica", "normal");

  for (const linha of linhas) {
    if (y > 280) {
      doc.addPage();
      y = 18;
    }
    const descricao = doc.splitTextToSize(linha.descricao, 74) as string[];
    doc.text(descricao, 14, y);
    doc.text(linha.data, 92, y);
    doc.text(formatarMoeda(linha.valor), 118, y);
    doc.text(linha.entra_no_total ? "Sim" : "Não", 148, y);
    if (ehGasto) doc.text(linha.tag || "—", 168, y);
    y += Math.max(descricao.length, 1) * 5;
    if (linha.comentario) {
      const comentarioLinhas = doc.splitTextToSize(
        linha.comentario,
        180,
      ) as string[];
      doc.setTextColor(107, 114, 128);
      doc.text(comentarioLinhas, 14, y);
      doc.setTextColor(17, 24, 39);
      y += comentarioLinhas.length * 5;
    }
    y += 2;
  }

  doc.save(nome);
}
