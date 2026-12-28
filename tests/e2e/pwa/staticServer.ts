import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join, normalize } from 'node:path';

const BASE = '/aventuras-da-biblia/';

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webmanifest': 'application/manifest+json',
};

export interface StaticServer {
  url: string;
  /** Troca a pasta servida, como um deploy novo. */
  serve: (root: string) => void;
  /** Segura as respostas dos caminhos que casam, até chamar a função devolvida. */
  hold: (pattern: RegExp) => () => void;
  /** Faz os caminhos que casam responderem 404. */
  remove: (pattern: RegExp) => void;
  close: () => Promise<void>;
}

/**
 * Imita o GitHub Pages: subpasta, cache de 10 minutos e 404 para o que não
 * existe (o vite preview devolve o index.html nesse caso).
 */
export async function startStaticServer(root: string): Promise<StaticServer> {
  let folder = root;
  const held: { pattern: RegExp; released: Promise<void> }[] = [];
  const removed: RegExp[] = [];

  const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url ?? '/', 'http://localhost');
    await Promise.all(
      held
        .filter(({ pattern }) => pattern.test(pathname))
        .map(({ released }) => released),
    );

    const notFound = () => response.writeHead(404).end('Not found');
    if (!pathname.startsWith(BASE) || removed.some((p) => p.test(pathname))) {
      notFound();
      return;
    }

    const path = normalize(pathname.slice(BASE.length) || 'index.html');
    try {
      const body = await readFile(join(folder, path));
      response.writeHead(200, {
        'content-type': TYPES[extname(path)] ?? 'application/octet-stream',
        'cache-control': 'max-age=600',
      });
      response.end(body);
    } catch {
      notFound();
    }
  });

  await new Promise<void>((resolve) => server.listen(0, 'localhost', resolve));
  const { port } = server.address() as AddressInfo;

  return {
    url: `http://localhost:${port}${BASE}`,
    serve: (next) => {
      folder = next;
    },
    hold: (pattern) => {
      let release!: () => void;
      const released = new Promise<void>((resolve) => (release = resolve));
      held.push({ pattern, released });
      return release;
    },
    remove: (pattern) => {
      removed.push(pattern);
    },
    close: () =>
      new Promise((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      }),
  };
}
