import { useRef, useState } from "react";
import { ArrowLeft, Check, Copy, Pencil, ShoppingBag, Trash2 } from "lucide-react";
import { linkPedido, moeda, resumo, salvarItem, type Item } from "@/lib/pedido";
import { Painel } from "./ui/painel";
import { Detalhes, Quantidade, type Selecao } from "./Detalhes";

type Props = {
  itens: Item[];
  alterar: (itens: Item[]) => void;
  nome: string;
  setNome: (valor: string) => void;
  nota: string;
  setNota: (valor: string) => void;
  fechar: () => void;
  voltar: () => void;
};

function WhatsApp() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round">
      <path d="M3.8 17.1A9.7 9.7 0 1 1 7.1 20.5L2 22Z" />
      <path fill="currentColor" stroke="none" d="M8.1 6.8c.3-.2 1.3-.3 1.5.2l1.1 2.4c.2.5-.4 1-.9 1.6-.4.6 2.5 3.4 3.6 3.6.5.1 1.1-1.7 1.7-1.4l2.4 1.2c.6.4 0 2-.8 2.5-1.7 1.2-4.8-.3-6.9-2.2S5.1 9 8.1 6.8Z" />
    </svg>
  );
}

export function Sacola({ itens, alterar, nome, setNome, nota, setNota, fechar, voltar }: Props) {
  const { linhas, subtotal } = resumo(itens);
  const [edicao, editar] = useState<Selecao | null>(null);
  const [mensagem, setMensagem] = useState("");
  const [copiaManual, setCopiaManual] = useState("");
  const lista = useRef<HTMLUListElement>(null);

  async function finalizar(copiar: boolean) {
    const pedido = linkPedido(itens, nome, nota);
    if (!pedido) {
      setMensagem("Revise os itens da sacola antes de finalizar.");
      return;
    }
    if (!copiar) {
      window.location.assign(pedido.url);
      return;
    }
    try {
      await navigator.clipboard.writeText(pedido.texto);
      setMensagem("Pedido copiado");
    } catch {
      setCopiaManual(pedido.texto);
    }
  }

  function focarLinha(indice: number) {
    requestAnimationFrame(() => {
      const restante = lista.current?.children;
      const proxima = restante?.[indice] ?? restante?.[indice - 1];
      proxima?.querySelector<HTMLButtonElement>(".editar")?.focus();
    });
  }

  function remover(item: Item, indice: number) {
    alterar(itens.filter((atual) => atual !== item));
    setMensagem("Item removido");
    focarLinha(indice);
  }

  function salvarEdicao(novo: Item) {
    const atualizados = salvarItem(itens, novo, edicao?.item);
    alterar(atualizados);
    editar(null);
    // A observação alterada muda a chave da linha e pode unir dois itens.
    focarLinha(atualizados.findIndex((item) =>
      item.id === novo.id && item.observacao === novo.observacao.trim(),
    ));
  }

  return (
    <Painel tituloId="titulo-sacola" fechar={fechar}>
      <div className="cabecalho-sacola">
        <h2 id="titulo-sacola">Sua sacola</h2>
      </div>
      {!linhas.length ? (
        <div className="vazia rolagem">
          <ShoppingBag size={54} strokeWidth={1.3} />
          <p>Sua sacola está vazia</p>
          <button className="acao" onClick={voltar} autoFocus>Escolher pratos</button>
        </div>
      ) : (
        <>
          <div className="rolagem miolo comanda" onChange={() => setMensagem("")}>
            <ul ref={lista}>
              {linhas.map(({ item, prato, valor }, indice) => (
                <li key={JSON.stringify([item.id, item.observacao])}>
                  <div className="linha">
                    <h3 className="nome-prato">{prato.nome}</h3>
                    <span className="pontos" />
                    <strong className="preco">{moeda(valor)}</strong>
                  </div>
                  {item.observacao && <p className="observacao">{item.observacao}</p>}
                  <div className="controles">
                    <Quantidade
                      quantidade={item.quantidade}
                      alterar={(quantidade) => {
                        alterar(itens.map((atual) => atual === item ? { ...item, quantidade } : atual));
                        setMensagem("");
                      }}
                    />
                    <button className="editar" onClick={() => {
                      setMensagem("");
                      editar({ prato, item });
                    }}>
                      <Pencil size={16} />Editar
                    </button>
                    <button className="icone" aria-label={`Remover ${prato.nome}`} onClick={() => remover(item, indice)}>
                      <Trash2 size={19} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
            <button className="voltar" onClick={voltar}><ArrowLeft size={18} />Voltar ao cardápio</button>
            <label className="campo">
              <span>Observação geral <small>Opcional</small></span>
              <textarea rows={2} value={nota} onChange={(e) => setNota(e.target.value)} />
            </label>
            <label className="campo">
              <span>Seu nome <small>Opcional</small></span>
              <input type="text" autoComplete="given-name" value={nome} onChange={(e) => setNome(e.target.value)} />
            </label>
          </div>
          <div className="base base-sacola">
            <div className="linha font-bold" aria-live="polite">
              <span>Subtotal dos pratos</span>
              <span className="preco">{moeda(subtotal)}</span>
            </div>
            <p>Taxa de entrega a confirmar pelo WhatsApp</p>
            <button className="acao" onClick={() => finalizar(false)}>
              <WhatsApp />Finalizar pedido pelo WhatsApp
            </button>
            <p>Confira a mensagem e toque em enviar no WhatsApp.</p>
            <button className="copiar" onClick={() => finalizar(true)}>
              {mensagem === "Pedido copiado" ? <Check size={16} /> : <Copy size={16} />}
              {mensagem === "Pedido copiado" ? mensagem : "Copiar pedido"}
            </button>
          </div>
        </>
      )}
      <span className="sr-only" role="status">{mensagem}</span>
      {edicao && (
        <Detalhes {...edicao} fechar={() => editar(null)} confirmar={salvarEdicao} />
      )}
      {copiaManual && (
        <Painel tituloId="copiar" fechar={() => setCopiaManual("")}>
          <div className="miolo rolagem">
            <h2 id="copiar">Copiar pedido</h2>
            <label className="campo">Selecione e copie a mensagem
              <textarea readOnly rows={10} value={copiaManual} onFocus={(e) => e.target.select()} />
            </label>
          </div>
        </Painel>
      )}
    </Painel>
  );
}
