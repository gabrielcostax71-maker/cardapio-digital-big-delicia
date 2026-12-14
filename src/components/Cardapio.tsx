import { memo, useEffect, useState } from "react";
import { ArrowDown, Beef, Drumstick, Fish, Plus, ShoppingBag, Utensils } from "lucide-react";
import { cardapio, categorias, porId, type Prato } from "@/data/cardapio";
import { moeda } from "@/lib/pedido";
import { Marca, Titulo } from "./Marca";
import { TiltedGridHero } from "./ui/tilted-grid-hero";

type Escolha = { escolher: (prato: Prato) => void };

export function Cabecalho({ unidades, abrir }: { unidades: number; abrir: () => void }) {
  const [compacto, setCompacto] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(([entrada]) => {
      setCompacto(!entrada.isIntersecting);
    }, { rootMargin: "-64px 0px 0px 0px" });
    observer.observe(document.getElementById("titulo")!);
    return () => observer.disconnect();
  }, []);

  return (
    <header className={compacto ? "compacto" : ""}>
      <div className="topo flex items-center justify-between">
        <a href="#inicio" aria-label="Big Delícia, voltar ao início" className="flex items-center">
          <img src="/marca.svg" alt="" width="64" height="54" />
          {compacto && <Marca />}
        </a>
        <button className="sacola-topo acao" onClick={abrir} aria-haspopup="dialog">
          <ShoppingBag size={20} />Sacola
          <span>{unidades}</span>
        </button>
      </div>
    </header>
  );
}

export function Foto({ prato }: { prato: Prato }) {
  const [falhou, setFalhou] = useState(false);
  if (!prato.foto || falhou) return null;
  return (
    <img
      width={712}
      height={534}
      alt=""
      src={prato.foto}
      loading="lazy"
      className="foto"
      onError={() => setFalhou(true)}
    />
  );
}

const atalhos = ["bife-a-cavalo", "peixe-delicia", "bife-parmegiana"].map((id) => porId.get(id)!);
const fotosDestaque = [
  "bife-a-cavalo", "peixe-delicia", "tambaqui-frito", "frango-frito", "bife-acebolado", "bife-parmegiana",
].flatMap((id) => {
  const prato = porId.get(id);
  return prato?.disponivel && prato.foto ? [{ src: prato.foto, alt: prato.nome }] : [];
});

export const Abertura = memo(function Abertura({ escolher }: Escolha) {
  return (
    <section className="abertura" aria-labelledby="titulo">
      <Titulo />
      <TiltedGridHero
        images={fotosDestaque}
        speed={5}
        tileHeight={66}
        aspectRatio={4 / 3}
        gap={5}
        axis={50}
        curve={58}
        fade={9}
        className="faixa h-[clamp(210px,30vw,420px)] w-full bg-transparent"
      />
      <div className="atalhos">
        {atalhos.map((prato) => (
          <button
            key={prato.id}
            disabled={!prato.disponivel}
            onClick={() => escolher(prato)}
            aria-haspopup="dialog"
          >
            <span className="nome-prato">{prato.nome}</span>
            <span className="pontos" />
            <span className="preco">{prato.disponivel ? moeda(prato.precoCentavos) : "Indisponível"}</span>
          </button>
        ))}
      </div>
      <a className="acao ver-cardapio" href="#cardapio">
        Ver cardápio <ArrowDown size={19} />
      </a>
    </section>
  );
});

function Panqueca() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" width={20} height={20} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      <path d="m4 11 10-7c5-3 11 6 6 9l-10 7"/>
      <ellipse cx="7" cy="15.5" rx="4.5" ry="5.5" transform="rotate(-32 7 15.5)" />
      <path d="M8 17c-2 1-4-4-1-3 2 0 3 3 3 5M9 8q5 0 7 6"/>
    </svg>
  );
}

const icones = { Todos: Utensils, Carnes: Beef, Frangos: Drumstick, Peixes: Fish, Panquecas: Panqueca };
const filtros = ["Todos", ...categorias] as const;

export function Cardapio({ escolher }: Escolha) {
  const [filtro, setFiltro] = useState<(typeof filtros)[number]>("Todos");
  const pratos = cardapio.filter((prato) => filtro === "Todos" || filtro === prato.categoria);
  return (
    <section id="cardapio" aria-labelledby="titulo-cardapio" tabIndex={-1}>
      <div className="conteudo">
        <div className="menu-topo">
          <h2 id="titulo-cardapio">Cardápio</h2>
          <div role="group" aria-label="Filtrar por categoria" className="filtros">
            {filtros.map((nome) => {
              const Icone = icones[nome];
              return (
                <button
                  key={nome}
                  aria-pressed={nome === filtro}
                  onClick={(evento) => {
                    setFiltro(nome);
                    evento.currentTarget.scrollIntoView({ block: "nearest", inline: "nearest" });
                  }}
                >
                  <Icone size={19} strokeWidth={1.8} />{nome}
                </button>
              );
            })}
          </div>
        </div>
        <p role="status" className="sr-only">{pratos.length} pratos</p>
        <ul className="lista">
          {pratos.map((prato) => (
            <li key={prato.id}>
              <button
                className="prato"
                disabled={!prato.disponivel}
                onClick={() => escolher(prato)}
                aria-haspopup="dialog"
              >
                <Foto prato={prato} />
                <span className="descricao">
                  <span className="nome-prato">{prato.nome}</span>
                  <span className="pontos" />
                  <span className="preco">{moeda(prato.precoCentavos)}</span>
                  {!prato.disponivel && <span className="indisponivel">Indisponível</span>}
                </span>
                {prato.disponivel && <span className="mais"><Plus size={21} /></span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
