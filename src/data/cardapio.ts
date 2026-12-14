export const categorias = ["Carnes", "Frangos", "Peixes", "Panquecas"] as const;

export type Prato = {
  id: string;
  nome: string;
  categoria: (typeof categorias)[number];
  precoCentavos: number;
  foto: string | null;
  disponivel: boolean;
};

export const cardapio: Prato[] = [
  { id: "frango-frito", nome: "Frango frito", categoria: "Frangos", precoCentavos: 2000, foto: "/pratos/frango-frito.webp", disponivel: true },
  { id: "estrogonoff-carne", nome: "Estrogonoff de carne", categoria: "Carnes", precoCentavos: 2500, foto: "/pratos/estrogonoff-carne.webp", disponivel: true },
  { id: "bife-acebolado", nome: "Bife acebolado", categoria: "Carnes", precoCentavos: 2500, foto: "/pratos/bife-acebolado.webp", disponivel: true },
  { id: "filezinho-frango", nome: "Filezinho de frango", categoria: "Frangos", precoCentavos: 2000, foto: "/pratos/filezinho-frango.webp", disponivel: true },
  { id: "isca-figado", nome: "Isca de fígado", categoria: "Carnes", precoCentavos: 2000, foto: "/pratos/isca-figado.webp", disponivel: true },
  { id: "assado-panela", nome: "Assado de panela", categoria: "Carnes", precoCentavos: 2500, foto: "/pratos/assado-panela.webp", disponivel: true },
  { id: "tambaqui-frito", nome: "Tambaqui frito", categoria: "Peixes", precoCentavos: 2200, foto: "/pratos/tambaqui-frito.webp", disponivel: true },
  { id: "panqueca-carne", nome: "Panqueca de carne", categoria: "Panquecas", precoCentavos: 2000, foto: "/pratos/panqueca-carne.webp", disponivel: true },
  { id: "panqueca-frango", nome: "Panqueca de frango", categoria: "Panquecas", precoCentavos: 2000, foto: "/pratos/panqueca-frango.webp", disponivel: true },
  { id: "bife-a-cavalo", nome: "Bife a cavalo", categoria: "Carnes", precoCentavos: 2800, foto: "/pratos/bife-a-cavalo.webp", disponivel: true },
  { id: "bife-parmegiana", nome: "Bife à parmegiana", categoria: "Carnes", precoCentavos: 2800, foto: "/pratos/bife-parmegiana.webp", disponivel: true },
  { id: "peixe-delicia", nome: "Peixe à delícia", categoria: "Peixes", precoCentavos: 3800, foto: "/pratos/peixe-delicia.webp", disponivel: true },
  { id: "bisteca-carne", nome: "Bisteca de carne", categoria: "Carnes", precoCentavos: 2500, foto: "/pratos/bisteca-carne.webp", disponivel: true },
  { id: "bisteca-suina", nome: "Bisteca suína", categoria: "Carnes", precoCentavos: 2000, foto: "/pratos/bisteca-suina.webp", disponivel: true },
];

export const porId = new Map(cardapio.map((prato) => [prato.id, prato]));
