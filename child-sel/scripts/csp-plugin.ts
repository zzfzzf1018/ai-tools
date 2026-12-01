import { createHash } from 'node:crypto';
import type { Plugin } from 'vite';

const CSP =
  "default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; connect-src 'self'; media-src 'none'; object-src 'none'; base-uri 'none'; form-action 'none'";

function insert(html: string, policy: string) {
  if (!html.includes('<head>')) throw new Error('Cannot insert CSP: missing HTML head');
  return html.replace(
    '<head>',
    `<head>\n    <meta http-equiv="Content-Security-Policy" content="${policy}" />`,
  );
}

export function cspPlugin(mode: 'pwa' | 'single'): Plugin {
  return {
    name: 'hearttalk-csp',
    apply: 'build',
    enforce: 'post',
    ...(mode === 'pwa'
      ? {
          transformIndexHtml: { order: 'post', handler: (html: string) => insert(html, CSP) },
        }
      : {
          generateBundle: {
            order: 'post',
            handler(_options, bundle) {
              const index = bundle['index.html'];
              if (index?.type !== 'asset' || typeof index.source !== 'string')
                throw new Error('Missing single-file index');
              const scripts = [...index.source.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)];
              if (!scripts.length || scripts.some(([, attrs]) => /\bsrc\s*=/i.test(attrs))) {
                throw new Error('Offline HTML must contain only inline scripts');
              }
              const hashes = scripts.map(
                ([, , body]) =>
                  `'sha256-${createHash('sha256').update(body.replace(/\r\n?/g, '\n')).digest('base64')}'`,
              );
              index.source = insert(
                index.source,
                CSP.replace("script-src 'self'", `script-src ${hashes.join(' ')}`),
              );
            },
          },
        }),
  };
}
