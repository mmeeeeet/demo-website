import { defineConfig } from 'vite';

// The production build is committed to docs/ and served by GitHub Pages
// from the /demo-website/ subpath, so asset URLs stay relative ('./').
export default defineConfig({
  base: './',
  build: {
    outDir: 'docs',
    emptyOutDir: true,
  },
});
