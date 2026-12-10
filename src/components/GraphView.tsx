import { useEffect, useMemo, useRef, useState } from 'react'
import { CARD_W, HEAD_HEIGHT, ROW_HEIGHT, buildGraph, type GraphNode } from '../lib/graph'
import { useStore } from '../store'
import { NoDocument } from './NoDocument'

const KIND_COLOR = { str: 'var(--s)', num: 'var(--n)', bool: 'var(--b)', null: 'var(--nl)', more: 'var(--muted)' }
const CHARS = 31 // monospace characters that fit on one row of a box

const cut = (s: string, n: number) => (s.length > n ? s.slice(0, n - 1) + '…' : s)

function Card({ n, onToggle }: { n: GraphNode; onToggle: () => void }) {
  return (
    <g transform={`translate(${n.x},${n.y})`} onClick={onToggle} className="g-card" role="button" tabIndex={0} onKeyDown={(e) => {
      if (e.key !== 'Enter' && e.key !== ' ') return
      e.preventDefault()
      onToggle()
    }} aria-label={`${n.path}, click to ${n.collapsed ? 'open' : 'close'}`}>
      <title>{n.path}</title>
      <rect width={CARD_W} height={n.h} rx={10} style={{ fill: 'var(--panel)', stroke: 'var(--line)' }} />
      <rect width={CARD_W} height={HEAD_HEIGHT} rx={10} style={{ fill: 'var(--accent)' }} />
      <rect y={HEAD_HEIGHT - 10} width={CARD_W} height={10} style={{ fill: 'var(--accent)' }} />
      <text x={12} y={20} style={{ fill: 'var(--accent-text)', font: '600 12.5px Inter, sans-serif' }}>
        {cut(n.title, 24)}
      </text>
      <text x={CARD_W - 12} y={20} textAnchor="end" style={{ fill: 'var(--accent-text)', font: '12px JetBrains Mono, monospace' }}>
        {n.isArray ? `[${n.size}]` : `{${n.size}}`}
      </text>
      {n.rows.length === 0 && (
        <text x={12} y={HEAD_HEIGHT + 15} style={{ fill: 'var(--muted)', font: '12px Inter, sans-serif' }}>
          {n.size ? 'only nested items →' : 'empty'}
        </text>
      )}
      {n.rows.map((r, i) => (
        <text key={i} x={12} y={HEAD_HEIGHT + 15 + i * ROW_HEIGHT} style={{ font: '12px JetBrains Mono, monospace' }}>
          {r.key && <tspan style={{ fill: 'var(--k)' }}>{cut(r.key, 14)}: </tspan>}
          <tspan style={{ fill: KIND_COLOR[r.kind] }}>{cut(r.text, r.key ? CHARS - Math.min(r.key.length, 14) - 2 : CHARS)}</tspan>
        </text>
      ))}
    </g>
  )
}

/** Turns the on-screen SVG into a PNG, with theme colours written in (CSS variables do not survive export). */
function downloadPng(svg: SVGSVGElement, width: number, height: number) {
  const css = getComputedStyle(document.documentElement)
  const xml = new XMLSerializer()
    .serializeToString(svg)
    .replace(/var\((--[\w-]+)\)/g, (_, v: string) => css.getPropertyValue(v).trim() || '#888')
  const img = new Image()
  img.onload = () => {
    const scale = 2
    const canvas = document.createElement('canvas')
    canvas.width = width * scale
    canvas.height = height * scale
    const g = canvas.getContext('2d')!
    g.fillStyle = css.getPropertyValue('--bg').trim()
    g.fillRect(0, 0, canvas.width, canvas.height)
    g.scale(scale, scale)
    g.drawImage(img, 0, 0, width, height)
    canvas.toBlob((blob) => {
      if (!blob) return
      const a = document.createElement('a')
      a.href = URL.createObjectURL(blob)
      a.download = 'json-graph.png'
      a.click()
      URL.revokeObjectURL(a.href)
    })
  }
  img.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(xml)
}

export default function GraphView() {
  const parsed = useStore((s) => s.parsed)
  const [collapsed, setCollapsed] = useState(() => new Set<string>())
  const [zoom, setZoom] = useState(() => (typeof window !== 'undefined' && window.innerWidth < 600 ? 0.6 : 1))
  const svgRef = useRef<SVGSVGElement>(null)
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null)

  // Added by hand: React's onWheel is passive, so it cannot stop the browser from zooming the whole page
  useEffect(() => {
    if (!scroller) return
    const onWheel = (e: WheelEvent) => {
      if (!e.ctrlKey) return
      e.preventDefault()
      setZoom((z) => Math.min(2, Math.max(0.3, +(z - Math.sign(e.deltaY) * 0.1).toFixed(2))))
    }
    scroller.addEventListener('wheel', onWheel, { passive: false })
    return () => scroller.removeEventListener('wheel', onWheel)
  }, [scroller])
  const value = parsed.kind === 'ok' ? parsed.value : undefined
  const graph = useMemo(() => (value === undefined ? null : buildGraph(value, collapsed)), [value, collapsed])

  if (parsed.kind !== 'ok' || !graph) return <NoDocument what="see it as a graph" />
  if (!graph.nodes.length) return <div className="empty">A single value has nothing to draw. Graph view shows objects and arrays.</div>

  const toggle = (path: string) =>
    setCollapsed((s) => {
      const next = new Set(s)
      if (next.has(path)) next.delete(path)
      else next.add(path)
      return next
    })
  const byId = graph.nodes

  return (
    <div className="tree-wrap">
      <div className="tree-search">
        <button className="btn" onClick={() => setCollapsed(new Set())}>
          Open all
        </button>
        <button className="btn" onClick={() => svgRef.current && downloadPng(svgRef.current, graph.width, graph.height)}>
          ⤓ PNG
        </button>
        <span className={graph.truncated ? 't-meta' : 't-meta graph-hint'}>
          {graph.truncated
            ? `Showing ${graph.nodes.length} of ${graph.total} boxes. Click boxes to close them, or use Tree for the rest.`
            : `${graph.nodes.length} boxes · click a box to open or close it`}
        </span>
      </div>
      <div className="graph-area">
      <div className="graph-scroll" data-testid="graph" ref={setScroller}>
        <svg
          ref={svgRef}
          xmlns="http://www.w3.org/2000/svg"
          width={graph.width * zoom}
          height={graph.height * zoom}
          viewBox={`0 0 ${graph.width} ${graph.height}`}
        >
          {graph.edges.map((e) => {
            const a = byId[e.from]
            const b = byId[e.to]
            const x1 = a.x + CARD_W
            const y1 = a.y + HEAD_HEIGHT / 2
            const x2 = b.x
            const y2 = b.y + HEAD_HEIGHT / 2
            const mid = (x1 + x2) / 2
            return (
              <path
                key={e.to}
                d={`M${x1},${y1} C${mid},${y1} ${mid},${y2} ${x2},${y2}`}
                style={{ fill: 'none', stroke: 'var(--accent-line)', strokeWidth: 1.5 }}
              />
            )
          })}
          {graph.nodes.map((n) => (
            <Card key={n.id} n={n} onToggle={() => toggle(n.path)} />
          ))}
        </svg>
      </div>
      <div className="zoom-box">
        <span className="zoom-tip">Tip: Ctrl + mouse wheel to zoom</span>
        <div className="zoom-controls" role="group" aria-label="Zoom">
          <button className="btn" onClick={() => setZoom((z) => Math.max(0.3, +(z - 0.15).toFixed(2)))} aria-label="Zoom out" title="Zoom out">
            −
          </button>
          <span className="zoom-label">{Math.round(zoom * 100)}%</span>
          <button className="btn" onClick={() => setZoom((z) => Math.min(2, +(z + 0.15).toFixed(2)))} aria-label="Zoom in" title="Zoom in">
            +
          </button>
          <button className="btn" onClick={() => setZoom(1)}>
            Reset
          </button>
        </div>
      </div>
      </div>
    </div>
  )
}
