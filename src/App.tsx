import { useCallback, useState } from "react";
import { Check, Phone } from "lucide-react";
import type { Prato } from "./data/cardapio";
import { contato, moeda, resumo, salvarItem } from "./lib/pedido";
import { useSacola } from "./lib/use-sacola";
import { Abertura, Cabecalho, Cardapio } from "./components/Cardapio";
import { Detalhes } from "./components/Detalhes";
import { Marca } from "./components/Marca";
import { Sacola } from "./components/Sacola";

export function App() {
  const { itens, setItens, aviso, setAviso } = useSacola();
  const [nome, setNome] = useState("");
  const [nota, setNota] = useState("");
  const [aberta, setAberta] = useState(false);
  const [selecao, setSelecao] = useState<Prato | null>(null);
  const escolher = useCallback((prato: Prato) => {
    setAviso("");
    setSelecao(prato);
  }, [setAviso]);
  const { unidades, subtotal } = resumo(itens);
  const comBarra = unidades > 0;

  function voltar() {
    setAberta(false);
    requestAnimationFrame(() => {
      const cardapio = document.getElementById("cardapio");
      cardapio?.focus({ preventScroll: true });
      cardapio?.scrollIntoView();
    });
  }

  return (
    <div id="inicio" className={comBarra ? "com-barra" : ""}>
      <Cabecalho unidades={unidades} abrir={() => setAberta(true)} />
      <main>
        <Abertura escolher={escolher} />
        <Cardapio escolher={escolher} />
      </main>
      <footer>
        <Marca />
        <p>Restaurante e Lanchonete</p>
        <a href={`tel:+${contato}`}><Phone size={17} />(95) 99139-3608</a>
      </footer>
      <div role="status" className="avisos">
        {aviso && <span>{aviso === "Adicionado à sacola" && <Check size={19} />}{aviso}</span>}
      </div>
      {comBarra && (
        <button
          className="acao barra"
          aria-haspopup="dialog"
          onClick={() => setAberta(true)}
        >
          <span>{unidades} {unidades === 1 ? "item" : "itens"}</span>
          Ver sacola
          <span>{moeda(subtotal)}</span>
        </button>
      )}
      {aberta && (
        <Sacola
          itens={itens}
          alterar={setItens}
          nome={nome}
          setNome={setNome}
          nota={nota}
          setNota={setNota}
          fechar={() => setAberta(false)}
          voltar={voltar}
        />
      )}
      {selecao && (
        <Detalhes
          prato={selecao}
          fechar={() => setSelecao(null)}
          confirmar={(novo) => {
            setItens(salvarItem(itens, novo));
            setSelecao(null);
            setAviso("Adicionado à sacola");
          }}
        />
      )}
    </div>
  );
}
