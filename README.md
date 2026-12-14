# Big Delícia

Cardápio em português com React, TypeScript, Tailwind CSS e Vite. Funciona sem servidor de aplicação, credenciais ou banco de dados. O restaurante recebe a mensagem somente se o cliente a enviar no WhatsApp.

## Desenvolvimento

Use Node.js 24 e npm. Na raiz do projeto, execute `npm ci` e depois `npm run dev`. A porta padrão é 3000.

- `npm run build` verifica os tipos e gera o site estático em `dist/`.
- `npm run preview` serve a versão compilada para conferência.
- `npm test` executa os testes com Playwright. O comando inicia o Vite se necessário. O ambiente na nuvem já tem Chromium. Em outros sistemas sem Chromium em `/usr/bin/chromium`, execute `npx playwright install chromium` antes da primeira suíte.
- O arquivo `vercel.json` configura a Vercel para instalar com `npm ci`, compilar com `npm run build` e servir `dist/` com o preset Vite. Não são necessárias variáveis de ambiente para a aplicação.

## Publicação na Vercel

Com a CLI da Vercel instalada, use `vercel login` e autorize uma conta com acesso à equipe `oliveira-aristocrata`. Na raiz do projeto, confira a conta e a equipe antes de publicar.

```sh
vercel whoami
vercel teams ls
vercel deploy --prod --scope oliveira-aristocrata --project cardapio-digital-big-delicia --create-if-missing --yes
```

Esse comando publica o conteúdo local em produção, criando o projeto se ele ainda não existir. Para vincular este diretório ao projeto após a publicação, execute `vercel link --scope oliveira-aristocrata --project cardapio-digital-big-delicia --yes`. O vínculo local em `.vercel/` fica fora do controle de versão.

## Manutenção

- Em `src/data/cardapio.ts`, edite o nome, a categoria, o preço em centavos e a disponibilidade de cada prato. Por exemplo, `2800` equivale a R$ 28,00. Preserve o identificador para manter as sacolas salvas. Use `disponivel: false` para suspender as inclusões.
- As 14 imagens em `public/pratos/` são ilustrativas, geradas para o protótipo. Substitua todas por fotos autorizadas, de preferência WebP em 4:3, mantendo os nomes ou atualizando `foto` no catálogo. Use `foto: null` se ainda não houver imagem. O aviso “Foto ilustrativa” está em `src/components/Detalhes.tsx`.
- Os atalhos e a ordem de fotos da abertura usam os IDs do catálogo em `src/components/Cardapio.tsx`. O efeito e a pausa estão em `src/components/ui/tilted-grid-hero.tsx`.
- A montagem e a codificação da mensagem ficam em `src/lib/pedido.ts`. A cópia e a navegação usam o mesmo texto. Os testes interceptam o destino externo sem enviar o pedido.
- Somente os identificadores, quantidades e observações individuais são gravados em `big-delicia:sacola` no armazenamento local do navegador. Nome e observação geral ficam em memória.
