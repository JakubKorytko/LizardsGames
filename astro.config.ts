import { fileURLToPath } from 'node:url';
import node from '@astrojs/node';
import { defineConfig, passthroughImageService } from 'astro/config';

const source = fileURLToPath(new URL('./src', import.meta.url));

export default defineConfig({
  output: 'server',
  adapter: node({ mode: 'standalone' }),
  session: false,
  // without this /_image resizes local files on demand, at any size a visitor asks for
  image: { service: passthroughImageService() },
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
        '@shared': `${source}/shared`,
        '@widgets': `${source}/widgets`,
      },
    },
  },
});
