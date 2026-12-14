import { porId } from "../data/cardapio";

export type Item = {
  id: string;
  quantidade: number;
  observacao: string;
};

export const contato = "5595991393608";
export const limiteObservacao = 200;
const reais = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });

export const moeda = (centavos: number) =>
  reais.format(centavos / 100).replace(/\u00a0/g, " ");

export function salvarItem(itens: Item[], novo: Item, anterior?: Item): Item[] {
  const observacao = novo.observacao.trim();
  const igual = itens.find((item) =>
    item !== anterior && item.id === novo.id && item.observacao === observacao,
  );

  if (igual) {
    const quantidade = igual.quantidade + novo.quantidade;
    return itens
      .filter((item) => item !== anterior)
      .map((item) => item === igual ? { ...igual, quantidade } : item);
  }
  const linha = { ...novo, observacao };
  return anterior
    ? itens.map((item) => item === anterior ? linha : item)
    : [...itens, linha];
}

export function restaurar(dados: unknown) {
  let itens: Item[] = [];
  let indisponiveis = false;
  let subtotal = 0;
  if (Array.isArray(dados)) {
    for (const registro of dados) {
      if (!registro || typeof registro !== "object") continue;
      const { id, quantidade, observacao = "" } = registro;
      if (typeof id !== "string" ||
          !Number.isSafeInteger(quantidade) || quantidade < 1 ||
          typeof observacao !== "string" || observacao.length > limiteObservacao) continue;
      const prato = porId.get(id);
      if (!prato?.disponivel) {
        indisponiveis = true;
        continue;
      }
      const valor = quantidade * prato.precoCentavos;
      if (!Number.isSafeInteger(subtotal + valor)) continue;
      subtotal += valor;
      itens = salvarItem(itens, { id, quantidade, observacao });
    }
  }
  return { itens, indisponiveis };
}

export function resumo(itens: Item[]) {
  let subtotal = 0;
  let unidades = 0;
  const linhas = itens.flatMap((item) => {
    const prato = porId.get(item.id);
    if (!prato?.disponivel || !Number.isSafeInteger(item.quantidade) || item.quantidade < 1) {
      return [];
    }
    const valor = prato.precoCentavos * item.quantidade;
    subtotal += valor;
    unidades += item.quantidade;
    return [{ prato, item, valor }];
  });
  return { linhas, subtotal, unidades };
}

export function linkPedido(itens: Item[], nome = "", nota = "") {
  const { linhas, subtotal } = resumo(itens);
  if (!linhas.length || linhas.length !== itens.length || !Number.isSafeInteger(subtotal)) return null;
  const partes = ["Olá, Big Delícia! Quero fazer um pedido.", ""];
  for (const { prato, item, valor } of linhas) {
    partes.push(`${item.quantidade}x ${prato.nome} — ${moeda(valor)}`);
    if (item.observacao.trim()) partes.push(`   Obs.: ${item.observacao.trim()}`);
  }
  partes.push("", `Subtotal dos pratos: ${moeda(subtotal)}`);
  if (nome.trim()) partes.push(`Nome: ${nome.trim()}`);
  if (nota.trim()) partes.push(`Observação geral: ${nota.trim()}`);
  partes.push("", "Podem confirmar a disponibilidade e a taxa de entrega?");
  const texto = partes.join("\n");
  return { texto, url: `https://wa.me/${contato}?text=${encodeURIComponent(texto)}` };
}
