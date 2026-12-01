import { readFileSync } from 'node:fs';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { VitePWA } from 'vite-plugin-pwa';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { cspPlugin } from './scripts/csp-plugin';

const pkg = JSON.parse(readFileSync(new URL('./package.json', import.meta.url), 'utf8')) as {
  version: string;
};

export default defineConfig(({ mode, command }) => {
  const single = mode === 'single';
  return {
    base: './',
    build: { outDir: single ? 'dist-single' : 'dist' },
    define: {
      __APP_VERSION__: JSON.stringify(process.env.APP_VERSION ?? pkg.version),
      __PWA__: JSON.stringify(!single && command === 'build'),
    },
    plugins: [
      react(),
      ...(single
        ? [viteSingleFile(), cspPlugin('single')]
        : [
            cspPlugin('pwa'),
            VitePWA({
              registerType: 'prompt',
              injectRegister: false,
              manifest: {
                name: '心语小镇 HeartTalk Town',
                short_name: '心语小镇',
                lang: 'zh-CN',
                display: 'standalone',
                theme_color: '#2e64d6',
                background_color: '#eaf3ff',
                icons: [
                  { src: 'icon.svg', sizes: 'any', type: 'image/svg+xml' },
                  { src: 'icon-512.png', sizes: '512x512', type: 'image/png' },
                ],
              },
              workbox: {
                clientsClaim: true,
                globPatterns: ['**/*.{js,css,html,svg,png,webmanifest}'],
                navigateFallback: 'index.html',
              },
            }),
          ]),
    ],
  };
});
