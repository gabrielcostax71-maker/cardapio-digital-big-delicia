import { expect, test, type Page } from "@playwright/test";
import { cardapio } from "../src/data/cardapio";
import { linkPedido, moeda, restaurar } from "../src/lib/pedido";

const chave = "big-delicia:sacola";
const prato = (page: Page, nome: string) => page.locator(".prato").filter({ hasText: nome });
const painel = (page: Page) => page.getByRole("dialog").last();

async function adicionar(page: Page, nome: string, texto = "", qtd = 1) {
  await prato(page, nome).click();
  const detalhe = painel(page);
  await expect(detalhe.getByRole("heading")).toHaveText(nome);
  if (texto) await detalhe.getByRole("textbox").fill(texto);
  for (let i = 1; i < qtd; i++) await detalhe.getByLabel("Aumentar quantidade").click();
  await detalhe.getByRole("button", { name: /Adicionar à sacola/ }).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
}

test.beforeEach(async ({ page }) => {
  // Nenhuma navegação de teste deve sair do servidor local.
  await page.route(/^https?:\/\/(?!127\.0\.0\.1:3000\/)/, (route) => route.abort());
});

for (const [width, height] of [[360, 800], [390, 844], [768, 1024], [1440, 900]]) {
  test(`catálogo, atalhos e navegação em ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await page.goto("/");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator("header .marca")).toHaveCount(0);
    await expect(page.locator(".prato")).toHaveCount(14);
    await expect(page.locator(".prato .nome-prato")).toHaveText(cardapio.map((p) => p.nome));
    await expect(page.locator(".prato .preco")).toHaveText(cardapio.map((p) => moeda(p.precoCentavos)));
    for (const botao of await page.locator(".atalhos button").all()) {
      const nome = await botao.locator(".nome-prato").innerText();
      await botao.click();
      await expect(painel(page).getByRole("heading")).toHaveText(nome);
      await page.keyboard.press("Escape");
      await expect(botao).toBeFocused();
    }
    await page.getByRole("link", { name: "Ver cardápio" }).click();
    await expect(page).toHaveURL(/#cardapio$/);
    await expect(page.locator("header .marca")).toBeVisible();
    const linhas = await page.locator(".prato").evaluateAll((els) =>
      new Set(els.map((el) => el.getBoundingClientRect().top)).size);
    expect(linhas).toEqual(width >= 768 ? 7 : 14);
    const scroll = await page.evaluate(() => scrollY);
    await adicionar(page, "Frango frito");
    expect(await page.evaluate(() => scrollY)).toEqual(scroll);
    await expect(page.locator(".avisos")).toHaveText("Adicionado à sacola");
    for (const [nome, total] of Object.entries({ Carnes: 8, Frangos: 2, Peixes: 2, Panquecas: 2, Todos: 14 })) {
      const filtro = page.getByRole("button", { name: nome, exact: true });
      await filtro.click();
      await expect(filtro).toHaveAttribute("aria-pressed", "true");
      await expect(page.locator(".prato")).toHaveCount(total);
      await expect(page.locator(".sacola-topo")).toContainText("1");
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
    }
    await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
    const fim = await page.locator(".prato").last().boundingBox();
    const barra = await page.locator(".barra").boundingBox();
    expect(fim!.y + fim!.height).toBeLessThan(barra!.y);
    await page.locator(".prato").last().click();
    await expect(painel(page).getByRole("heading")).toHaveText("Bisteca suína");
    await expect(page.locator(".barra")).toBeHidden();
  });
}

test("pedido de R$ 50,00, cópia e URL do WhatsApp interceptada localmente", async ({ page, context }) => {
  await context.grantPermissions(["clipboard-write", "clipboard-read"]);
  let destino = "";
  await page.route("https://wa.me/**", async (route) => {
    destino = route.request().url();
    await route.fulfill({ status: 204 });
  });
  await page.goto("/");
  const observacao = "Limão & molho à parte + talheres";
  await adicionar(page, "Bife a cavalo");
  await adicionar(page, "Tambaqui frito", observacao);
  await expect(page.locator(".barra")).toHaveText(/2 itens.*R\$ 50,00/);
  await page.locator(".barra").click();
  await expect(page.locator(".comanda li").first().locator(".observacao")).toHaveCount(0);
  await expect(page.locator(".comanda li").last().locator(".observacao")).toHaveText(observacao);
  await page.getByLabel("Seu nome").fill(" Gabriel ");
  await page.getByLabel("Observação geral").fill("Enviar talheres, por favor.");
  const texto = `Olá, Big Delícia! Quero fazer um pedido.

1x Bife a cavalo — R$ 28,00
1x Tambaqui frito — R$ 22,00
   Obs.: ${observacao}

Subtotal dos pratos: R$ 50,00
Nome: Gabriel
Observação geral: Enviar talheres, por favor.

Podem confirmar a disponibilidade e a taxa de entrega?`;
  expect(destino).toEqual("");
  await page.getByText("Copiar pedido").click();
  await expect(page.getByRole("button", {name:"Pedido copiado"})).toBeVisible();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toEqual(texto);
  await page.getByText("Finalizar pedido pelo WhatsApp").click();
  await expect.poll(() => destino).toBeTruthy();
  const url = new URL(destino);
  expect(url.origin + url.pathname).toBe("https://wa.me/5595991393608");
  expect([...url.searchParams]).toEqual([["text", texto]]);
  await page.reload();
  await expect(page.locator(".barra")).toHaveText(/2 itens.*R\$ 50,00/);
  await page.locator(".barra").click();
  await expect(page.getByLabel("Seu nome")).toHaveValue("");
  await expect(page.getByLabel("Observação geral")).toHaveValue("");
});

test("R$ 94,00, quantidades, remoção e sacola vazia", async ({ page }) => {
  await page.goto("/");
  await adicionar(page, "Bife à parmegiana", "", 2);
  await adicionar(page, "Peixe à delícia");
  await expect(page.locator(".barra")).toHaveText(/3 itens.*R\$ 94,00/);
  await page.locator(".barra").click();
  await expect(page.locator(".comanda li .preco")).toHaveText(["R$ 56,00", "R$ 38,00"]);
  await page.getByLabel("Diminuir quantidade").first().click();
  await expect(page.locator(".base-sacola .preco")).toHaveText("R$ 66,00");
  await page.getByLabel("Aumentar quantidade").last().click();
  await expect(page.locator(".base-sacola .preco")).toHaveText("R$ 104,00");
  await page.getByLabel("Remover Bife à parmegiana").click();
  await page.getByLabel("Remover Peixe à delícia").click();
  await expect(page.getByText("Sua sacola está vazia")).toBeVisible();
  await expect(page.getByText("Finalizar pedido pelo WhatsApp")).toHaveCount(0);
  await page.getByText("Escolher pratos").click();
  await expect(page.locator(".barra")).toHaveCount(0);
  await expect(page.locator("#cardapio")).toBeFocused();
});

test("edição de observações independentes, espaços e restauração", async ({ page }) => {
  await page.goto("/");
  await adicionar(page, "Frango frito", " Sem sal ");
  await adicionar(page, "Frango frito", "Com limão");
  await adicionar(page, "Frango frito", "Sem sal");
  await page.locator(".barra").click();
  const linhas = page.locator(".comanda li");
  await expect(linhas).toHaveCount(2);
  await expect(linhas.locator("output")).toHaveText(["2", "1"]);
  await linhas.last().getByText("Editar").click();
  await expect(painel(page).getByRole("textbox")).toHaveValue("Com limão");
  await expect(painel(page).getByRole("textbox")).toHaveAttribute("maxlength", "200");
  await painel(page).getByRole("textbox").fill("Sem pimenta");
  await painel(page).getByText(/Salvar alterações/).click();
  await expect(linhas.last().getByText("Editar")).toBeFocused();
  await page.reload();
  await page.locator(".barra").click();
  await expect(linhas.locator(".observacao")).toHaveText(["Sem sal", "Sem pimenta"]);
  await expect(linhas.locator("output")).toHaveText(["2", "1"]);
  await linhas.last().getByText("Editar").click();
  await painel(page).getByRole("textbox").fill(" Sem sal  ");
  await painel(page).getByText(/Salvar alterações/).click();
  await expect(linhas).toHaveCount(1);
  await expect(linhas.locator("output")).toHaveText("3");
  await page.keyboard.press("Escape");
  await expect(page.locator(".barra")).toBeFocused();
});

test("fotos ausentes e armazenamento bloqueado não impedem o pedido", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, "localStorage", { get() { throw new Error("Bloqueado"); } });
    Object.defineProperty(navigator, "clipboard", { value: undefined });
  });
  await page.route("**/pratos/*.webp", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator(".faixa")).toHaveCount(0);
  await expect(page.locator(".atalhos button")).toHaveCount(3);
  await expect(page.locator(".prato")).toHaveCount(14);
  await adicionar(page, "Bife a cavalo");
  await page.locator(".barra").click();
  await page.getByText("Copiar pedido").click();
  const mensagem = await painel(page).getByRole("textbox").inputValue();
  expect(mensagem).toContain("1x Bife a cavalo — R$ 28,00");
  expect(mensagem).not.toMatch(/Nome:|Obs\.:|Observação geral:/);
});

test("ignora dados inválidos e avisa sobre pratos indisponíveis", async ({ page }) => {
  await page.addInitScript((key) => localStorage.setItem(key, JSON.stringify([
    { id: "bife-a-cavalo", quantidade: 1, precoCentavos: 10, observacao: "  OK  " },
    { id: "prato-removido", quantidade: 2 },
    { id: "frango-frito", quantidade: 3 },
    { id: "peixe-delicia", quantidade: -1 },
    { id: "peixe-delicia", quantidade: 1.5 },
    { id: "peixe-delicia", quantidade: 1, observacao: 123 },
    { id: "peixe-delicia", quantidade: 1, observacao: "a".repeat(201) },
    null,
  ])), chave);
  await page.route("**/src/data/cardapio.ts*", async (route) => {
    const response = await route.fetch();
    const body = (await response.text()).replace("disponivel: true", "disponivel: false");
    await route.fulfill({response, body});
  });
  await page.goto("/");
  await expect(page.locator(".avisos")).toContainText("indisponíveis");
  await expect(prato(page, "Frango frito")).toBeDisabled();
  await expect(prato(page, "Frango frito")).toContainText("Indisponível");
  await expect(page.locator(".barra")).toHaveText(/1 item.*R\$ 28,00/);
  expect(await page.evaluate((key) => JSON.parse(localStorage.getItem(key)!), chave))
    .toEqual([{ id: "bife-a-cavalo", quantidade: 1, observacao: "OK" }]);
});

test("animação respeita movimento reduzido, pausa manual e saída da tela", async ({ page }) => {
  await page.goto("/");
  const tile = page.locator(".faixa [aria-hidden=true] > div").first();
  await expect(tile).toHaveCSS("animation-play-state", "paused");
  await page.emulateMedia({reducedMotion: "no-preference"});
  await expect(tile).toHaveCSS("animation-play-state", "running");
  const matrix = await tile.evaluate((el) => getComputedStyle(el).transform);
  await expect.poll(() => tile.evaluate((el) => getComputedStyle(el).transform)).not.toBe(matrix);
  await page.getByLabel("Pausar movimento das fotos").click();
  await expect(tile).toHaveCSS("animation-play-state", "paused");
  await page.getByLabel("Retomar movimento das fotos").click();
  await expect(tile).toHaveCSS("animation-play-state", "running");
  await page.evaluate(() => window.scrollTo({top: document.body.scrollHeight, behavior:"instant"}));
  await expect(tile).toHaveCSS("animation-play-state", "paused");
  await page.evaluate(() => window.scrollTo({top:0, behavior:"instant"}));
  await expect(tile).toHaveCSS("animation-play-state", "running");
});

test("área reduzida pelo teclado mantém campos e ações visíveis", async ({ page }) => {
  await page.goto("/");
  await prato(page, "Frango frito").click();
  await page.getByRole("textbox").fill("Exemplo");
  await page.setViewportSize({width: 390, height: 350});
  await expect(page.getByRole("textbox")).toBeInViewport({ratio: .99});
  await expect(page.getByLabel("Aumentar quantidade")).toBeInViewport({ratio: 1});
  await expect(page.locator(".base .acao")).toBeInViewport({ratio: 1});
  await page.locator(".base .acao").click();
  await page.setViewportSize({width: 390, height: 844});
  await page.locator(".barra").click();
  await page.getByLabel("Seu nome").fill("Ana");
  await page.setViewportSize({width: 390, height: 350});
  await expect(page.getByLabel("Seu nome")).toBeInViewport({ratio: .99});
  await expect(page.locator(".base .acao")).toBeInViewport({ratio: 1});
});

test("bloqueia pedido vazio, inexistente ou com quantidade inválida", () => {
  expect(linkPedido([])).toBeNull();
  expect(linkPedido([{id:"x", quantidade:1, observacao:""}])).toBeNull();
  for (const quantidade of [0, -1, NaN, 1.5, Infinity, Number.MAX_SAFE_INTEGER]) {
    const itens = [{id:"frango-frito", quantidade, observacao:""}];
    expect(linkPedido(itens)).toBeNull();
    expect(restaurar(itens).itens).toHaveLength(0);
  }
});

test("falha de uma foto mantém os outros destaques e o atalho funcional", async ({ page }) => {
  await page.route("**/pratos/bife-a-cavalo.webp", (route) => route.abort());
  await page.goto("/");
  await expect(page.locator(".faixa img").first()).toBeAttached();
  await expect(page.locator('.faixa img[src*="bife-a-cavalo"]')).toHaveCount(0);
  await expect(prato(page, "Bife a cavalo").locator("img")).toHaveCount(0);
  await page.locator(".atalhos button").first().click();
  await expect(painel(page).getByRole("heading")).toHaveText("Bife a cavalo");
  await expect(painel(page).locator("img")).toHaveCount(0);
  await page.getByText(/Adicionar à sacola/).click();
  await expect(page.locator(".barra")).toContainText("R$ 28,00");
});

test("texto a 200% mantém preços e ações acessíveis em 390px", async ({ page }) => {
  await page.goto("/");
  await page.addStyleTag({ content: "html {font-size: 32px}" });
  await page.evaluate(() => document.fonts.ready);
  const semCortes = () => page.evaluate(() => {
    const blocos = document.querySelectorAll("html, .topo, .prato, .acao, .painel, .miolo, .linha, .base");
    return Array.from(blocos).every((el) => el.scrollWidth <= el.clientWidth + 1);
  });
  expect(await semCortes()).toBeTruthy();
  await prato(page, "Estrogonoff de carne").click();
  await expect(page.locator(".base .acao")).toBeInViewport({ ratio: 1 });
  expect(await semCortes()).toBeTruthy();
  await page.locator(".base .acao").click();
  await page.locator(".barra").click();
  await expect(page.locator(".base .acao")).toBeInViewport({ ratio: 1 });
  expect(await semCortes()).toBeTruthy();
});

test("todas as fotos do catálogo carregam e a faixa inicia centralizada", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator(".prato img")).toHaveCount(14);
  await page.locator(".prato img").evaluateAll(async (imagens) => {
    await Promise.all(imagens.map(async (img) => {
      const foto = img as HTMLImageElement;
      foto.loading = "eager";
      await foto.decode();
    }));
  });
  await expect(page.locator(".faixa")).toBeVisible();
  const centro = page.locator('.faixa img[alt="Bife a cavalo"]').first();
  await expect(centro).toBeAttached();
  const caixa = await centro.locator("xpath=../..").boundingBox();
  expect(Math.abs(caixa!.x + caixa!.width / 2 - 195)).toBeLessThan(2);
});
