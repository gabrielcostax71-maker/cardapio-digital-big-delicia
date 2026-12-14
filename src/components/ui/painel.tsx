import { useLayoutEffect, useRef, type ReactNode } from "react";
import { X } from "lucide-react";

type Props = {
  tituloId: string;
  fechar: () => void;
  children: ReactNode;
};

export function Painel({ tituloId, fechar, children }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  useLayoutEffect(() => {
    const painel = ref.current!;
    const viewport = window.visualViewport;
    let ajuste = 0;
    function ajustar() {
      if (!viewport) return;
      painel.style.setProperty("--altura", viewport.height + "px");
      painel.style.setProperty("--topo", viewport.offsetTop + "px");
      cancelAnimationFrame(ajuste);
      ajuste = requestAnimationFrame(() => {
        const campo = document.activeElement;
        if (campo?.closest("dialog") === painel && campo.matches("textarea, input")) {
          campo.scrollIntoView({ block: "center", behavior: "instant" });
        }
      });
    }
    ajustar();
    painel.showModal();
    viewport?.addEventListener("resize", ajustar);
    viewport?.addEventListener("scroll", ajustar);
    return () => {
      cancelAnimationFrame(ajuste);
      viewport?.removeEventListener("resize", ajustar);
      viewport?.removeEventListener("scroll", ajustar);
      painel.close();
    };
  }, []);

  return (
    <dialog
      ref={ref}
      aria-labelledby={tituloId}
      onCancel={(evento) => {
        evento.preventDefault();
        fechar();
      }}
      onClick={(evento) => {
        if (evento.currentTarget === evento.target) fechar();
      }}
    >
      <div className="painel">
        <button className="icone fechar" aria-label="Fechar" onClick={fechar}>
          <X size={22} />
        </button>
        {children}
      </div>
    </dialog>
  );
}
