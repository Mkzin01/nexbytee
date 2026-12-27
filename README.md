# NexByte

Site da NexByte — agência web em Portugal. Websites, landing pages,
identidade visual, SEO e Google Business.

**Live app**: https://nexbytee.lovable.app

Construído com [Lovable](https://lovable.dev) sobre TanStack Start (React + Vite).

## Publicação

Esta app é TanStack Start com **renderização no servidor**. O build não
produz uma pasta de ficheiros estáticos: gera os assets e um servidor.

Mas o conteúdo desta landing page não depende do servidor, por isso dá para
pré-renderizá-la e hospedá-la em qualquer lado.

### GitHub Pages — já no ar

**https://mkzin01.github.io/nexbytee/preview/**

A pasta `preview/` contém o site já construído e é servida pelo build
automático do Pages (o modo "Deploy from a branch", que este repositório já
tinha ligado). É uma solução temporária: permite ver o site sem mexer em
definições, mas mete o resultado do build dentro do repositório.

Regenerar depois de mudar o site:

```sh
npm run build:preview
```

> O site **não** pode ficar na raiz do repositório: o Vite usa um
> `index.html` da raiz como ponto de entrada e o build passa a falhar.
> Daí a subpasta.

#### O caminho definitivo

Quando `Settings → Pages → Source` estiver em **GitHub Actions** (e
`Settings → Actions → General → Workflow permissions` em **Read and
write**), o workflow abaixo publica sozinho, e aí apaga-se a pasta
`preview/`.

### GitHub Pages por workflow (preparado)

`.github/workflows/pages.yml` está pronto mas corre **só manualmente**,
porque enquanto a fonte do Pages não for "GitHub Actions" o job de deploy
falha em 1 segundo e enche o repositório de execuções vermelhas.

O workflow constrói com `BASE_PATH=/<repo>/` — o Pages serve o projeto numa
subpasta, não na raiz — e depois corre `scripts/export-static.mjs`, que
arranca o servidor acabado de construir, lhe pede a página e grava o HTML
ao lado dos assets.

Fizemos isto à mão porque o preset `github-pages` do nitro 3 beta ainda não
consegue pré-renderizar esta app: o crawler recebe 404 e o build falha.

Para reproduzir localmente:

```sh
BASE_PATH=/nexbytee/ NITRO_PRESET=node npm run build
npm run export:static      # escreve dist-pages/
```

**O que fica de fora:** as rotas de servidor (`/mcp`, `/.well-known/...`)
não existem na versão estática. São ferramentas do Lovable e não fazem
parte do site público.

### Vercel — destino definitivo

Suporta SSR, por isso não precisa de export estático nem de caminho base —
e as rotas de servidor (`/mcp`, `/.well-known/...`) voltam a funcionar.

**Não é preciso configurar nada.** O `vite.config.ts` deteta a variável
`VERCEL=1`, que a Vercel define durante o build, e escolhe o preset
sozinho. Importar o repositório chega:

1. [vercel.com/new](https://vercel.com/new) → importar `nexbytee`
2. Aceitar as predefinições → **Deploy**

O build gera `.vercel/output` no formato Build Output API v3 (uma função
SSR em `functions/__server.func` e os assets em `static/`), que é o que a
Vercel espera.

Depois de a Vercel estar a servir, apaga-se a pasta `preview/` e o
workflow do Pages.

### Lovable

Continua a publicar a partir de `main`, sem configuração. O `BASE_PATH` e o
`NITRO_PRESET` não o afetam: o ambiente de build do Lovable força sempre o
seu próprio alvo.

## Desenvolvimento

Precisas de Node.js e npm — [instalar com nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <url-deste-repositorio>
cd nexbytee
npm i
npm run dev
```

| Comando         | O que faz                         |
| --------------- | --------------------------------- |
| `npm run dev`   | Servidor de desenvolvimento       |
| `npm run build` | Build de produção para `.output/` |
| `npm run lint`  | ESLint + Prettier                 |

## Continuar no Lovable

Continua a desenvolver no [editor Lovable](https://lovable.dev/projects/eee20e53-560f-458a-bd7b-f993433e45b4).
Alterações feitas no Lovable são commitadas neste repositório, e o que
enviares para `main` sincroniza de volta para o Lovable.
