import { readFile, stat } from 'node:fs/promises';
import { createServer, type Server } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join, normalize, resolve, sep } from 'node:path';
import { pathToRegexp } from 'path-to-regexp';

const RAIZ_REPO = resolve(import.meta.dirname, '..', '..');

interface VercelConfig {
  outputDirectory: string;
  rewrites?: { source: string; destination: string }[];
}

const TIPOS: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.webmanifest': 'application/manifest+json',
};

/**
 * Servidor estático que imita a Vercel lendo o próprio vercel.json:
 * 1) arquivo que existe na saída é servido;
 * 2) senão, a primeira rewrite que casar serve o destino;
 * 3) senão, 404 (com o 404.html, se houver).
 */
export async function iniciarServidor(): Promise<{ url: string; fechar: () => Promise<void> }> {
  const config: VercelConfig = JSON.parse(await readFile(join(RAIZ_REPO, 'vercel.json'), 'utf-8'));
  const pasta = resolve(RAIZ_REPO, config.outputDirectory);
  // A Vercel usa path-to-regexp (v6) nas rewrites.
  const rewrites = (config.rewrites ?? []).map((r) => ({
    regex: pathToRegexp(r.source),
    destino: r.destination,
  }));

  async function arquivo(caminho: string): Promise<string | null> {
    const absoluto = normalize(join(pasta, caminho));
    if (absoluto !== pasta && !absoluto.startsWith(pasta + sep)) return null;
    const alvo = caminho.endsWith('/') ? join(absoluto, 'index.html') : absoluto;
    try {
      return (await stat(alvo)).isFile() ? alvo : null;
    } catch {
      return null;
    }
  }

  const servidor: Server = createServer(async (req, res) => {
    const caminho = decodeURIComponent(new URL(req.url ?? '/', 'http://x').pathname);

    let alvo = await arquivo(caminho);
    if (!alvo) {
      const rewrite = rewrites.find((r) => r.regex.test(caminho));
      if (rewrite) alvo = await arquivo(rewrite.destino);
    }

    const status = alvo ? 200 : 404;
    alvo ??= await arquivo('/404.html');
    res.statusCode = status;
    if (!alvo) {
      res.end('Not Found');
      return;
    }
    res.setHeader('Content-Type', TIPOS[extname(alvo)] ?? 'application/octet-stream');
    res.end(await readFile(alvo));
  });

  await new Promise<void>((ok) => servidor.listen(0, '127.0.0.1', ok));
  const { port } = servidor.address() as AddressInfo;

  return {
    url: `http://127.0.0.1:${port}`,
    fechar: () =>
      new Promise<void>((ok, erro) => {
        servidor.closeAllConnections();
        servidor.close((e) => (e ? erro(e) : ok()));
      }),
  };
}
