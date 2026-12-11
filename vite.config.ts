/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import { EXAMPLES, FAQ, HOWTO } from './src/lib/toolContent.ts'
import { TOOLS, toolPath } from './src/lib/tools.ts'

// The site's address, for canonical links and the sitemap. Set SITE_URL when building for the live domain.
// On Cloudflare Pages the main branch is the live site; builds of other branches get no canonical link or sitemap.
const LIVE_URL = 'https://jsonformatter.kradexo.com'
const SITE_URL = (process.env.SITE_URL ?? (process.env.CF_PAGES_BRANCH === 'main' ? LIVE_URL : '')).replace(/\/+$/, '')

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;')

/** Structured data for search engines: the tool as a free web app, and where it sits on the site. */
function jsonLd(t: (typeof TOOLS)[number], url: string): string {
  const graph: object[] = [
    {
      '@type': 'WebApplication',
      name: t.name,
      url,
      description: t.description,
      applicationCategory: 'DeveloperApplication',
      operatingSystem: 'Any',
      browserRequirements: 'Requires JavaScript',
      isAccessibleForFree: true,
      offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
      publisher: { '@type': 'Organization', name: 'Kradexo', url: 'https://kradexo.com' },
    },
  ]
  if (t.slug) {
    graph.push({
      '@type': 'BreadcrumbList',
      itemListElement: [
        { '@type': 'ListItem', position: 1, name: 'JSON Formatter', item: SITE_URL + '/' },
        { '@type': 'ListItem', position: 2, name: t.name, item: url },
      ],
    })
  }
  // "<" is escaped so the text can never close the script tag
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
}

/** The page's text as plain HTML, so crawlers that do not run JavaScript still read it. React replaces it. */
function staticBody(t: (typeof TOOLS)[number]): string {
  const steps = (HOWTO[t.slug] ?? []).map((s) => `<li>${esc(s)}</li>`).join('')
  const ex = EXAMPLES[t.slug]
  const example = ex && `<h2>Example</h2><h3>Before</h3><pre>${esc(ex.before)}</pre><h3>After</h3><pre>${esc(ex.after)}</pre>`
  const faq = FAQ.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')
  const links = TOOLS.map((x) => `<li><a href="${toolPath(x)}">${esc(x.name)}</a></li>`).join('')
  // The first block fills the screen, so the rest does not flash into view before the app starts
  return [
    `<div style="min-height:100vh"><h1>${esc(t.h1)}</h1><p>${esc(t.intro)}</p></div>`,
    steps && `<h2>How to use ${esc(t.name)}</h2><ol>${steps}</ol>`,
    example,
    `<h2>JSON Formatter: questions and answers</h2>${faq}`,
    `<h2>All JSON tools</h2><ul>${links}</ul>`,
  ].filter(Boolean).join('')
}

/** After the build, writes dist/<tool>/index.html for every tool with its own title and description. */
function toolPages(): Plugin {
  return {
    name: 'kradexo-tool-pages',
    apply: 'build',
    closeBundle() {
      const base = readFileSync('dist/index.html', 'utf8')
      for (const t of TOOLS) {
        const url = SITE_URL + toolPath(t)
        const head = [
          `<title>${esc(t.title)}</title>`,
          `<meta name="description" content="${esc(t.description)}" />`,
          `<meta property="og:title" content="${esc(t.title)}" />`,
          `<meta property="og:description" content="${esc(t.description)}" />`,
          `<meta property="og:type" content="website" />`,
          `<meta property="og:site_name" content="Kradexo JSON Formatter" />`,
          `<meta property="og:locale" content="en_US" />`,
          `<meta name="twitter:card" content="summary_large_image" />`,
          `<meta name="twitter:title" content="${esc(t.title)}" />`,
          `<meta name="twitter:description" content="${esc(t.description)}" />`,
          `<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />`,
          SITE_URL
            ? [
                `<link rel="canonical" href="${url}" />`,
                `<meta property="og:url" content="${url}" />`,
                `<meta property="og:image" content="${SITE_URL}/og-image.png" />`,
                `<meta property="og:image:width" content="1200" />`,
                `<meta property="og:image:height" content="630" />`,
                `<meta property="og:image:alt" content="Kradexo JSON Formatter" />`,
                `<meta name="twitter:image" content="${SITE_URL}/og-image.png" />`,
                `<script type="application/ld+json">${jsonLd(t, url)}</script>`,
              ].join('\n    ')
            : '',
        ].filter(Boolean).join('\n    ')
        const html = base
          .replace(/<title>[\s\S]*?<\/title>/, '')
          .replace(/<meta name="description"[^>]*>/, '')
          .replace('</head>', `    ${head}\n  </head>`)
          .replace('<div id="root"></div>', `<div id="root">${staticBody(t)}</div>`)
        const dir = t.slug ? `dist/${t.slug}` : 'dist'
        mkdirSync(dir, { recursive: true })
        writeFileSync(`${dir}/index.html`, html)
      }
      if (SITE_URL) {
        const urls = TOOLS.map((t) => `  <url><loc>${SITE_URL}${toolPath(t)}</loc></url>`).join('\n')
        writeFileSync('dist/sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`)
        writeFileSync('dist/robots.txt', `User-agent: *\nAllow: /\nSitemap: ${SITE_URL}/sitemap.xml\n`)
      }
    },
  }
}

export default defineConfig({
  plugins: [react(), toolPages()],
  // Lazy views import these; listing them stops the dev server from reloading the page on first use
  optimizeDeps: { include: ['ajv', 'ajv/dist/2020', 'jsonpath-plus', 'lossless-json'] },
  test: { include: ['src/**/*.test.ts'] },
})
