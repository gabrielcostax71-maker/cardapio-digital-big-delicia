import { useState } from "react";
import { Minus, Plus } from "lucide-react";
import type { Prato } from "@/data/cardapio";
import { limiteObservacao, moeda, type Item } from "@/lib/pedido";
import { Painel } from "./ui/painel";
import { Foto } from "./Cardapio";

type QuantidadeProps = {
  quantidade: number;
  alterar: (valor: number) => void;
};

export function Quantidade({ quantidade, alterar }: QuantidadeProps) {
  return (
    <div className="quantidade" role="group" aria-label="Quantidade">
      <button
        aria-label="Diminuir quantidade"
        disabled={quantidade <= 1}
        onClick={() => alterar(quantidade - 1)}
      >
        <Minus size={18} />
      </button>
      <output>{quantidade}</output>
      <button aria-label="Aumentar quantidade" onClick={() => alterar(quantidade + 1)}>
        <Plus size={18} />
      </button>
    </div>
  );
}

export type Selecao = { prato: Prato; item?: Item };
type Props = Selecao & {
  fechar: () => void;
  confirmar: (novo: Item) => void;
};

export function Detalhes({ prato, item, fechar, confirmar }: Props) {
  const [quantidade, setQuantidade] = useState(item?.quantidade ?? 1);
  const [observacao, setObservacao] = useState(item?.observacao ?? "");

  return (
    <Painel tituloId="titulo-prato" fechar={fechar}>
      <div className="rolagem detalhe">
        <Foto prato={prato} />
        <div className="miolo">
          <h2 id="titulo-prato">{prato.nome}</h2>
          <div className="mt-1 flex flex-wrap items-baseline justify-between">
            <p className="preco">{moeda(prato.precoCentavos)} <span>por unidade</span></p>
            <small className="legenda">Foto ilustrativa</small>
          </div>
          <label className="campo">
            <span>Observação para este prato <small>Opcional</small></span>
            <textarea
              rows={3}
              placeholder="Ex.: limão à parte, por favor."
              maxLength={limiteObservacao}
              value={observacao}
              onChange={(evento) => setObservacao(evento.target.value)}
            />
          </label>
        </div>
      </div>
      <div className="base base-prato">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <strong>Quantidade</strong>
          <Quantidade quantidade={quantidade} alterar={setQuantidade} />
        </div>
        <button
          className="acao"
          onClick={() => confirmar({ id: prato.id, observacao, quantidade })}
          disabled={!prato.disponivel}
        >
          {item ? "Salvar alterações" : "Adicionar à sacola"} · {moeda(quantidade * prato.precoCentavos)}
        </button>
      </div>
    </Painel>
  );
}
