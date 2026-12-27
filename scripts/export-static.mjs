/**
 * Exporta o site para HTML estático, para hospedagem sem servidor
 * (GitHub Pages, por exemplo).
 *
 * O preset "github-pages" do nitro 3 beta ainda não consegue pré-renderizar
 * esta app — o crawler recebe 404 e o build rebenta. Então fazemos o mesmo
 * à mão, que é simples e verificável: arrancar o servidor que o build gerou,
 * pedir-lhe as páginas, e gravar o HTML ao lado dos assets.
 *
 * Correr depois de: BASE_PATH=/<repo>/ NITRO_PRESET=node npm run build
 */
import { spawn } from "node:child_process";
import { cp, mkdir, rm, writeFile } from "node:fs/promises";
import { existsSync } from "node:fs";

const OUT = "dist-pages";
const PORT = 3123;
const ROUTES = ["/"]; // uma rota; a app é uma landing page só
const SERVER = ".output/server/index.mjs";

if (!existsSync(SERVER)) {
  console.error(`[export] falta ${SERVER} — corre o build primeiro.`);
  process.exit(1);
}

const server = spawn(process.execPath, [SERVER], {
  env: { ...process.env, PORT: String(PORT), HOST: "127.0.0.1" },
  stdio: ["ignore", "pipe", "pipe"],
});
let serverLog = "";
server.stdout.on("data", (d) => (serverLog += d));
server.stderr.on("data", (d) => (serverLog += d));

const stop = () => server.kill("SIGTERM");
process.on("exit", stop);

async function waitForServer() {
  for (let i = 0; i < 80; i++) {
    try {
      const r = await fetch(`http://127.0.0.1:${PORT}/`);
      if (r.status < 500) return;
    } catch {
      /* ainda a arrancar */
    }
    await new Promise((r) => setTimeout(r, 250));
  }
  throw new Error(`servidor não arrancou em 20s.\n${serverLog}`);
}

try {
  await waitForServer();

  await rm(OUT, { recursive: true, force: true });
  await mkdir(OUT, { recursive: true });

  // assets estáticos gerados pelo build
  await cp(".output/public", OUT, { recursive: true });

  let ok = 0;
  for (const route of ROUTES) {
    const res = await fetch(`http://127.0.0.1:${PORT}${route}`);
    const html = await res.text();
    if (res.status !== 200) throw new Error(`${route} devolveu ${res.status}`);
    if (!html.includes("<html")) throw new Error(`${route} não devolveu HTML`);

    const file = route === "/" ? "index.html" : `${route.replace(/^\/|\/$/g, "")}.html`;
    await writeFile(`${OUT}/${file}`, html);
    console.log(`[export] ${route} -> ${file} (${(html.length / 1024).toFixed(0)} kB)`);
    ok++;
  }

  // O Pages devolve 404.html quando não encontra o caminho. Servir a mesma
  // página faz com que links diretos continuem a abrir o site.
  await cp(`${OUT}/index.html`, `${OUT}/404.html`);

  // sem isto o GitHub passa o output pelo Jekyll e ignora pastas com _
  await writeFile(`${OUT}/.nojekyll`, "");

  console.log(`[export] ${ok} rota(s) em ${OUT}/`);
} catch (err) {
  console.error("[export] falhou:", err.message);
  console.error(serverLog.slice(-2000));
  process.exitCode = 1;
} finally {
  stop();
}
