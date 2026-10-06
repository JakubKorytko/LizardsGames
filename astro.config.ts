import { fileURLToPath } from 'node:url';
import node from '@astrojs/node';
import { defineConfig } from 'astro/config';

const source = fileURLToPath(new URL('./src', import.meta.url));

export default defineConfig({
  output: 'server',
  adapter: node({ mode: 'standalone' }),
  session: false,
  trailingSlash: 'never',
  server: {
    port: 3001,
    host: true,
  },
  vite: {
    resolve: {
      alias: {
        '@app': `${source}/app`,
        '@entities': `${source}/entities`,
        '@features': `${source}/features`,
        '@shared': `${source}/shared`,
        '@widgets': `${source}/widgets`,
      },
    },
  },
});
