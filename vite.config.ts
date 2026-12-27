// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - TanStack devtools (dev-only, first), tanstackStart, viteReact, tailwindcss, tsConfigPaths,
//     nitro (build-only using cloudflare as a default target), VITE_* env injection, @ path alias,
//     React/TanStack dedupe, error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... }, etc... }) if needed.
import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { mcpPlugin } from "@lovable.dev/mcp-js/stacks/tanstack/vite";

// O GitHub Pages serve um projeto em /<repo>/, não na raiz, por isso os
// caminhos dos assets têm de levar esse prefixo. BASE_PATH deixa isso ser
// decidido no momento do build: o workflow do Pages passa "/nexbytee/",
// e a Vercel (ou qualquer host na raiz) não passa nada e fica em "/".
const base = process.env.BASE_PATH || "/";

// A Vercel define VERCEL=1 durante o build. Sem isto, o nitro geraria para
// Cloudflare e a Vercel não encontrava nada para servir. Detetar aqui evita
// ter de configurar variáveis no painel.
const preset = process.env.NITRO_PRESET || (process.env.VERCEL ? "vercel" : undefined);

export default defineConfig({
  tanstackStart: {
    // Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
    // nitro/vite builds from this
    server: { entry: "server" },
  },
  ...(preset ? { nitro: { preset } } : {}),
  vite: {
    base,
    plugins: [mcpPlugin()],
  },
});
