/// <reference types="vitest/config" />
import react from '@vitejs/plugin-react'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { defineConfig, type Plugin } from 'vite'
import { EXAMPLES, HOWTO } from './src/lib/toolContent.ts'
import { ABOUT, faqFor, relatedFor } from './src/lib/toolExtra.ts'
import { TIPS, TOOLS, toolPath } from './src/lib/tools.ts'

// The app is served from kradexo.com: pages at /developer/<tool>, built files under /jf/.
// `npm run build` writes dist/pages (copied into the website repo) and dist/_redirects (old subdomain).
const SITE_URL = 'https://kradexo.com'
const HOME_URL = SITE_URL + toolPath(TOOLS[0])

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
  const crumbs = [
    { name: 'Kradexo', item: SITE_URL + '/' },
    { name: 'Developer tools', item: SITE_URL + '/developer' },
    { name: 'JSON Formatter', item: HOME_URL },
    ...(t.slug ? [{ name: t.name, item: url }] : []),
  ]
  graph.push({ '@type': 'BreadcrumbList', itemListElement: crumbs.map((c, i) => ({ '@type': 'ListItem', position: i + 1, ...c })) })
  // "<" is escaped so the text can never close the script tag
  return JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }).replace(/</g, '\\u003c')
}

/** The page's text as plain HTML, so crawlers that do not run JavaScript still read it. React replaces it. */
function staticBody(t: (typeof TOOLS)[number]): string {
  const steps = (HOWTO[t.slug] ?? []).map((s) => `<li>${esc(s)}</li>`).join('')
  const ex = EXAMPLES[t.slug]
  const example = ex && `<h2>Example</h2><h3>Before</h3><pre>${esc(ex.before)}</pre><h3>After</h3><pre>${esc(ex.after)}</pre>`
  const about = (ABOUT[t.slug] ?? []).map((x) => `<p>${esc(x)}</p>`).join('')
  const faq = faqFor(t.slug).map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join('')
  const related = relatedFor(t.slug).map((x) => `<li><a href="${toolPath(x)}">${esc(x.name)}</a></li>`).join('')
  const links = TOOLS.map((x) => `<li><a href="${toolPath(x)}">${esc(x.name)}</a></li>`).join('')
  // The first block fills the screen, so the rest does not flash into view before the app starts
  return [
    `<div style="min-height:100vh"><h1>${esc(t.h1)}</h1><p>${esc(t.intro)}</p></div>`,
    `<section id="tips"><h2>Tips &amp; tricks</h2><ul>${TIPS.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></section>`,
    steps && `<h2>How to use ${esc(t.name)}</h2><ol>${steps}</ol>`,
    about && `<h2>About ${esc(t.name)}</h2>${about}`,
    example,
    `<h2>${esc(t.name)}: questions and answers</h2>${faq}`,
    related && `<h2>Related tools</h2><ul>${related}</ul>`,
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
            `<link rel="canonical" href="${url}" />`,
            `<meta property="og:url" content="${url}" />`,
            `<meta property="og:image" content="${SITE_URL}/jf/og-image.png" />`,
            `<meta property="og:image:width" content="1200" />`,
            `<meta property="og:image:height" content="630" />`,
            `<meta property="og:image:alt" content="Kradexo JSON Formatter" />`,
            `<meta name="twitter:image" content="${SITE_URL}/jf/og-image.png" />`,
            `<script type="application/ld+json">${jsonLd(t, url)}</script>`,
        ].filter(Boolean).join('\n    ')
        const html = base
          .replace(/<title>[\s\S]*?<\/title>/, '')
          .replace(/<meta name="description"[^>]*>/, '')
          .replace('</head>', `    ${head}\n  </head>`)
          .replace('<div id="root"></div>', `<div id="root">${staticBody(t)}</div>`)
        mkdirSync('dist/pages/developer', { recursive: true })
        writeFileSync(`dist/pages${toolPath(t)}.html`, html)
      }
      // The old subdomain: each page moves for good to its own new address. Query strings are kept.
      const moved = TOOLS.filter((t) => t.slug).flatMap((t) => [`/${t.slug} ${SITE_URL}${toolPath(t)} 301`, `/${t.slug}/ ${SITE_URL}${toolPath(t)} 301`])
      writeFileSync('dist/_redirects', [`/ ${HOME_URL} 301`, ...moved, `/sitemap.xml ${SITE_URL}/sitemap.xml 301`, `/* ${HOME_URL} 301`, ''].join('\n'))
    },
  }
}

export default defineConfig(({ command }) => ({
  base: command === 'build' ? '/jf/' : '/',
  plugins: [react(), toolPages()],
  // Lazy views import these; listing them stops the dev server from reloading the page on first use
  optimizeDeps: { include: ['ajv', 'ajv/dist/2020', 'jsonpath-plus', 'lossless-json'] },
  test: { include: ['src/**/*.test.ts'] },
}))
