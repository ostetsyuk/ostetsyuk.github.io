import { defineConfig } from 'astro/config';
import tailwindcss from '@tailwindcss/vite';

export default defineConfig({
  site: 'https://ostetsyuk.github.io',
  output: 'static',
  vite: {
    plugins: [tailwindcss()],
    // Keep font subsets as separate files so browsers fetch only the ones they need.
    build: { assetsInlineLimit: (file) => (/\.woff2?$/.test(file) ? false : undefined) },
  },
});
