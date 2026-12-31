import { readFile } from 'node:fs/promises';
import { createServer, type ServerResponse } from 'node:http';
import type { AddressInfo } from 'node:net';
import { extname, join, normalize } from 'node:path';
import { gzipSync } from 'node:zlib';

const BASE = '/aventuras-da-biblia/';

const TYPES: Record<string, string> = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.webmanifest': 'application/manifest+json',
};

/** O que o GitHub Pages manda comprimido. */
const TEXT = new Set(['.html', '.js', '.css', '.svg', '.webmanifest']);

/** O pedaço que cada resposta manda na sua vez. */
const CHUNK = 1024;

export interface StaticServer {
  url: string;
  /** Troca a pasta servida, como um deploy novo. */
  serve: (root: string) => void;
  /** Segura as respostas dos caminhos que casam, até chamar a função devolvida. */
  hold: (pattern: RegExp) => () => void;
  /** Faz os caminhos que casam responderem 404. */
  remove: (pattern: RegExp) => void;
  /** Os pedidos do Service Worker (sec-fetch-dest "empty"), e quantos juntos. */
  workerRequests: () => { paths: string[]; peak: number };
  /** Enlace lento, dividido entre todas as respostas, com gzip nos textos. */
  slow: (bitsPerSecond: number, latencyMs: number) => void;
  close: () => Promise<void>;
}

/** Um enlace só: as respostas em andamento mandam um pedaço cada, em rodízio. */
function sharedLink(bytesPerSecond: number) {
  const queue: { response: ServerResponse; body: Buffer; sent: number }[] = [];
  let timer: NodeJS.Timeout | undefined;
  let last = 0;
  let credit = 0;

  const tick = () => {
    const now = performance.now();
    credit += ((now - last) / 1000) * bytesPerSecond;
    last = now;
    while (queue.length) {
      const item = queue[0];
      const size = Math.min(CHUNK, item.body.length - item.sent);
      if (size > credit) break;
      queue.shift();
      // Página fechada no meio: o resto não ocupa o enlace.
      if (item.response.destroyed) continue;
      item.response.write(item.body.subarray(item.sent, item.sent + size));
      item.sent += size;
      credit -= size;
      if (item.sent < item.body.length) queue.push(item);
      else item.response.end();
    }
    if (!queue.length) {
      clearInterval(timer);
      timer = undefined;
    }
  };

  return (response: ServerResponse, body: Buffer) => {
    queue.push({ response, body, sent: 0 });
    if (timer) return;
    // Enlace parado não acumula crédito.
    credit = 0;
    last = performance.now();
    timer = setInterval(tick, 5);
  };
}

/**
 * Imita o GitHub Pages: subpasta, cache de 10 minutos e 404 para o que não
 * existe (o vite preview devolve o index.html nesse caso).
 */
export async function startStaticServer(root: string): Promise<StaticServer> {
  let folder = root;
  const held: { pattern: RegExp; released: Promise<void> }[] = [];
  const removed: RegExp[] = [];
  let link: ReturnType<typeof sharedLink> | undefined;
  let latency = 0;
  const paths: string[] = [];
  let open = 0;
  let peak = 0;

  const server = createServer(async (request, response) => {
    const { pathname } = new URL(request.url ?? '/', 'http://localhost');
    if (request.headers['sec-fetch-dest'] === 'empty') {
      paths.push(pathname);
      peak = Math.max(peak, ++open);
      response.once('close', () => open--);
    }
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

    if (latency) await new Promise((resolve) => setTimeout(resolve, latency));

    const path = normalize(pathname.slice(BASE.length) || 'index.html');
    try {
      const body = await readFile(join(folder, path));
      const headers = {
        'content-type': TYPES[extname(path)] ?? 'application/octet-stream',
        'cache-control': 'max-age=600',
      };
      if (!link) {
        response.writeHead(200, headers);
        response.end(body);
        return;
      }
      const zipped = TEXT.has(extname(path));
      const sent = zipped ? gzipSync(body) : body;
      response.writeHead(200, {
        ...headers,
        ...(zipped && { 'content-encoding': 'gzip' }),
        'content-length': sent.length,
      });
      if (sent.length) link(response, sent);
      else response.end();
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
    workerRequests: () => ({ paths: [...paths], peak }),
    slow: (bitsPerSecond, latencyMs) => {
      link = sharedLink(bitsPerSecond / 8);
      latency = latencyMs;
    },
    close: () =>
      new Promise((resolve) => {
        server.close(() => resolve());
        server.closeAllConnections();
      }),
  };
}
