import { useEffect, useState } from "react";
import { restaurar, type Item } from "./pedido";

const chave = "big-delicia:sacola";

export function useSacola() {
  const [itens, setItens] = useState<Item[]>([]);
  const [pronta, setPronta] = useState(false);
  const [aviso, setAviso] = useState("");

  useEffect(() => {
    try {
      const salvo = restaurar(JSON.parse(localStorage.getItem(chave) ?? "[]"));
      setItens(salvo.itens);
      if (salvo.indisponiveis) {
        setAviso("Alguns pratos ficaram indisponíveis e foram retirados da sacola.");
      }
    } catch {
      // O pedido pode continuar em memória sem acesso ao armazenamento.
    }
    setPronta(true);
  }, []);

  useEffect(() => {
    if (!pronta) return;
    try {
      localStorage.setItem(chave, JSON.stringify(itens));
    } catch {
      // O navegador pode bloquear a gravação ou estar sem espaço.
    }
  }, [itens, pronta]);

  useEffect(() => {
    if (!aviso) return;
    const timer = setTimeout(() => setAviso(""), aviso.includes("indisponíveis") ? 6000 : 2300);
    return () => clearTimeout(timer);
  }, [aviso]);

  return { itens, setItens, aviso, setAviso };
}
