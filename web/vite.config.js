import { defineConfig } from 'vite'
import { svelte } from '@sveltejs/vite-plugin-svelte'
import { themeize } from './src/vendor/gc-theme/gc-theme.mjs'

// gc-theme: wrap every colour of our own CSS (night components, notfound, the Svelte <style> blocks) as
// var(--gt-..., <dark value>) so Light / Dark / System work; Dark computes the same colours as before.
const gcTheme = () => ({ name: 'gc-theme', transform(code, id) { return /(night\/components|notfound)\.css$|\.svelte\?svelte&type=style/.test(id) ? { code: themeize(code), map: null } : null } })

// https://vitejs.dev/config/
// sitemap.xml is generated at build time so lastmod is the build date (the faucet is one indexable page)
const sitemap = () => ({
  name: 'gully-sitemap',
  apply: 'build',
  generateBundle() {
    const lastmod = new Date().toISOString().slice(0, 10)
    this.emitFile({
      type: 'asset',
      fileName: 'sitemap.xml',
      source: `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>https://faucet.gullychain.xyz/</loc><lastmod>${lastmod}</lastmod><changefreq>daily</changefreq><priority>1.0</priority></url>\n</urlset>\n`,
    })
  },
})

// 404.html is a second entry (branded 404, served by internal/server/notfound.go)
export default defineConfig(({ isSsrBuild }) => ({
  plugins: isSsrBuild ? [svelte()] : [svelte(), gcTheme(), sitemap()],
  build: isSsrBuild ? { copyPublicDir: false } : { rollupOptions: { input: { main: 'index.html', notfound: '404.html' } } },
}))
