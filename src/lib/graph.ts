import { isBig, isContainer, scalarText } from './json'
import { childPath } from './path'

export type GraphRow = { key: string; text: string; kind: 'str' | 'num' | 'bool' | 'null' | 'more' }
export type GraphNode = {
  id: number
  path: string
  title: string
  isArray: boolean
  size: number
  rows: GraphRow[]
  children: number[]
  collapsed: boolean
  x: number
  y: number
  h: number
}
export type GraphEdge = { from: number; to: number; label: string }
export type Graph = { nodes: GraphNode[]; edges: GraphEdge[]; width: number; height: number; total: number; truncated: boolean }

export const CARD_W = 250
const GAP_X = 70
const GAP_Y = 18
const HEAD_H = 30
const ROW_H = 20
const MAX_ROWS = 8

function rowOf(key: string, v: unknown): GraphRow {
  if (v === null) return { key, text: 'null', kind: 'null' }
  if (typeof v === 'string') return { key, text: JSON.stringify(v), kind: 'str' }
  if (typeof v === 'number' || isBig(v)) return { key, text: scalarText(v), kind: 'num' }
  return { key, text: String(v), kind: 'bool' }
}

/** Boxes for objects and arrays, laid out left to right. Primitive values are rows inside their box. */
export function buildGraph(value: unknown, collapsed: Set<string>, maxNodes = 300): Graph {
  const nodes: GraphNode[] = []
  const edges: GraphEdge[] = []
  let total = 0

  const visit = (v: unknown, path: string, title: string): number | null => {
    total++
    if (nodes.length >= maxNodes) return null
    const isArray = Array.isArray(v)
    const pairs: [string | number, unknown][] = isArray ? (v as unknown[]).map((c, i) => [i, c]) : Object.entries(v as object)
    const node: GraphNode = {
      id: nodes.length,
      path,
      title,
      isArray,
      size: pairs.length,
      rows: [],
      children: [],
      collapsed: collapsed.has(path),
      x: 0,
      y: 0,
      h: 0,
    }
    nodes.push(node)
    const prims = pairs.filter(([, c]) => !isContainer(c))
    node.rows = prims.slice(0, MAX_ROWS).map(([k, c]) => rowOf(String(k), c))
    if (prims.length > MAX_ROWS) node.rows.push({ key: '', text: `+${prims.length - MAX_ROWS} more values`, kind: 'more' })
    const kids = pairs.filter(([, c]) => isContainer(c))
    if (node.collapsed && kids.length) node.rows.push({ key: '', text: `▸ ${kids.length} hidden — click to open`, kind: 'more' })
    if (!node.collapsed)
      for (const [k, c] of kids) {
        const id = visit(c, childPath(path, k), String(k))
        if (id === null) break
        node.children.push(id)
        edges.push({ from: node.id, to: id, label: String(k) })
      }
    node.h = HEAD_H + Math.max(1, node.rows.length) * ROW_H + 8
    return node.id
  }

  if (isContainer(value)) visit(value, '$', 'root')

  // Each subtree gets a vertical band; a box sits in the middle of its children's band.
  const band = new Map<number, number>()
  const measure = (id: number): number => {
    const n = nodes[id]
    const kids = n.children.reduce((s, c) => s + measure(c), 0) + Math.max(0, n.children.length - 1) * GAP_Y
    const b = Math.max(n.h, kids)
    band.set(id, b)
    return b
  }
  const place = (id: number, depth: number, top: number) => {
    const n = nodes[id]
    const b = band.get(id)!
    n.x = 20 + depth * (CARD_W + GAP_X)
    n.y = top + (b - n.h) / 2
    const kidsH = n.children.reduce((s, c) => s + band.get(c)!, 0) + Math.max(0, n.children.length - 1) * GAP_Y
    let y = top + (b - kidsH) / 2
    for (const c of n.children) {
      place(c, depth + 1, y)
      y += band.get(c)! + GAP_Y
    }
  }
  if (nodes.length) {
    measure(0)
    place(0, 0, 20)
  }
  const width = nodes.reduce((m, n) => Math.max(m, n.x + CARD_W), 0) + 20
  const height = nodes.reduce((m, n) => Math.max(m, n.y + n.h), 0) + 20
  return { nodes, edges, width, height, total, truncated: total > nodes.length }
}

export const ROW_HEIGHT = ROW_H
export const HEAD_HEIGHT = HEAD_H
