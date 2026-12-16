// One page per tool, so each can rank for what people search ("json to csv", "jwt decoder"…).
// Used by the app (to pick the tab from the URL) and by vite.config.ts (to write a static HTML page per tool).

export type ToolView = 'raw' | 'tree' | 'table' | 'graph' | 'query' | 'diff' | 'convert' | 'schema' | 'jwt' | 'generate'
export type ToolFormat = 'yaml' | 'csv' | 'xml' | 'ts' | 'schema'

export type Tool = {
  slug: string // '' is the home page
  view: ToolView
  format?: ToolFormat
  name: string // short link text
  title: string // <title>, under 60 characters
  h1: string
  description: string // meta description, under 160 characters
  intro: string
}

const PRIVATE = 'Runs in your browser; your JSON is never uploaded.'

export const TOOLS: Tool[] = [
  {
    slug: '',
    view: 'raw',
    name: 'JSON Formatter',
    title: 'JSON Formatter & Validator — Free, Private | Kradexo',
    h1: 'Format, validate & explore JSON in your browser',
    description: `Free JSON formatter, validator and viewer with tree, table, graph, diff, JSONPath and converters. ${PRIVATE}`,
    intro: `Paste JSON to beautify or minify it, find errors with a line number and a fix hint, and repair broken JSON in one click. ${PRIVATE}`,
  },
  {
    slug: 'json-validator',
    view: 'raw',
    name: 'JSON Validator',
    title: 'JSON Validator — Find & Fix JSON Errors | Kradexo',
    h1: 'Validate JSON and see how to fix each error',
    description: `Check if JSON is valid, with the line and column of each error, a plain fix and one-click repair. ${PRIVATE}`,
    intro: 'Paste JSON and the status bar shows whether it is valid. Errors come with the line, the column and a hint such as "remove the trailing comma". Repair fixes quotes, trailing commas, comments and unquoted keys.',
  },
  {
    slug: 'json-viewer',
    view: 'tree',
    name: 'JSON Viewer',
    title: 'JSON Viewer — Tree View with Search | Kradexo',
    h1: 'View JSON as a searchable tree',
    description: `Explore JSON as a collapsible tree. Search keys and values, copy any path and edit values. ${PRIVATE}`,
    intro: 'Open nested JSON as a tree you can fold. Search narrows it to matching keys and values, each row copies its JSONPath, and a double-click edits a value.',
  },
  {
    slug: 'json-to-table',
    view: 'table',
    name: 'JSON to Table',
    title: 'JSON to Table Viewer — Sort & Filter | Kradexo',
    h1: 'See a JSON array as a table',
    description: `Turn an array of JSON objects into a table you can sort and filter. Nested keys become columns. ${PRIVATE}`,
    intro: 'The first array in your JSON becomes rows and its keys become columns, with nested keys flattened. Click a column to sort and type to filter.',
  },
  {
    slug: 'json-visualizer',
    view: 'graph',
    name: 'JSON Visualizer',
    title: 'JSON Visualizer — JSON as a Graph | Kradexo',
    h1: 'Visualize JSON as a graph',
    description: `Draw JSON as connected boxes to understand its structure at a glance. Zoom, fold boxes and download a PNG. ${PRIVATE}`,
    intro: 'Every object and array becomes a box joined to its parent. Click a box to fold it, zoom with Ctrl and the mouse wheel, and save the picture as a PNG.',
  },
  {
    slug: 'jsonpath-tester',
    view: 'query',
    name: 'JSONPath Tester',
    title: 'JSONPath Tester — Query JSON Online | Kradexo',
    h1: 'Test JSONPath queries on your JSON',
    description: `Run JSONPath expressions such as $..id or $.items[?(@.price > 100)] and see the matches instantly. ${PRIVATE}`,
    intro: 'Type a JSONPath expression and the matching values appear as you type. Filters, wildcards and recursive search are supported, with examples to start from.',
  },
  {
    slug: 'json-diff',
    view: 'diff',
    name: 'JSON Diff',
    title: 'JSON Diff — Compare Two JSON Files | Kradexo',
    h1: 'Compare two JSON documents',
    description: `See what was added, removed or changed between two JSON documents, with each path. ${PRIVATE}`,
    intro: 'Paste the original on the left and the changed version on the right. Every added, removed and changed value is listed with its path. Key order does not count as a change.',
  },
  {
    slug: 'json-to-csv',
    view: 'convert',
    format: 'csv',
    name: 'JSON to CSV',
    title: 'JSON to CSV Converter — Free & Private | Kradexo',
    h1: 'Convert JSON to CSV',
    description: `Convert a JSON array to CSV for Excel or Google Sheets. Nested keys become columns. Copy or download. ${PRIVATE}`,
    intro: 'The first array of objects becomes CSV rows; nested objects become columns such as address.city. Download the file and open it in Excel or Google Sheets.',
  },
  {
    slug: 'json-to-yaml',
    view: 'convert',
    format: 'yaml',
    name: 'JSON to YAML',
    title: 'JSON to YAML Converter | Kradexo',
    h1: 'Convert JSON to YAML',
    description: `Convert JSON to clean YAML for configs, Kubernetes and CI files. Copy or download. ${PRIVATE}`,
    intro: 'Paste JSON and get YAML that loads back to the same data. Strings that would change type, such as "true" or "123", are quoted for you.',
  },
  {
    slug: 'json-to-xml',
    view: 'convert',
    format: 'xml',
    name: 'JSON to XML',
    title: 'JSON to XML Converter | Kradexo',
    h1: 'Convert JSON to XML',
    description: `Convert JSON to XML with safe tag names and escaped text. Copy or download the .xml file. ${PRIVATE}`,
    intro: 'Objects become elements, arrays repeat their element, and keys that are not valid XML names are made safe.',
  },
  {
    slug: 'json-to-typescript',
    view: 'convert',
    format: 'ts',
    name: 'JSON to TypeScript',
    title: 'JSON to TypeScript Interfaces | Kradexo',
    h1: 'Generate TypeScript interfaces from JSON',
    description: `Turn JSON into TypeScript interfaces. Arrays merge and missing keys become optional. ${PRIVATE}`,
    intro: 'Paste an API response and get ready-to-use interfaces, one per nested object, named from their keys.',
  },
  {
    slug: 'json-schema-generator',
    view: 'convert',
    format: 'schema',
    name: 'JSON Schema Generator',
    title: 'JSON Schema Generator (Draft 2020-12) | Kradexo',
    h1: 'Generate a JSON Schema from JSON',
    description: `Create a draft 2020-12 JSON Schema from example JSON, with types, required keys and array items. ${PRIVATE}`,
    intro: 'Paste example data and get a schema with types, required keys and item shapes. Then check other documents against it in the Schema tab.',
  },
  {
    slug: 'json-schema-validator',
    view: 'schema',
    name: 'JSON Schema Validator',
    title: 'JSON Schema Validator — Draft 2020-12 & 07 | Kradexo',
    h1: 'Validate JSON against a JSON Schema',
    description: `Check JSON against a JSON Schema (draft 2020-12 or draft-07) and see every problem with its path. ${PRIVATE}`,
    intro: 'Put your data in the Raw tab and a schema here. Every problem is listed with its path, or generate a schema from the data to start.',
  },
  {
    slug: 'jwt-decoder',
    view: 'jwt',
    name: 'JWT Decoder',
    title: 'JWT Decoder — Read Token Header & Payload | Kradexo',
    h1: 'Decode a JWT token',
    description: `Decode a JSON Web Token to read its header, payload and expiry time. The token never leaves your browser.`,
    intro: 'Paste a JWT to read its header and claims, with exp, iat and nbf shown as dates and a clear expired or valid label. The signature is not verified.',
  },
  {
    slug: 'dummy-json-generator',
    view: 'generate',
    name: 'Dummy JSON Generator',
    title: 'Dummy JSON Data Generator — Fake Test Data | Kradexo',
    h1: 'Generate dummy JSON test data',
    description: `Make 10 to 5000 fake JSON records from your own example or a simple template. ${PRIVATE}`,
    intro: 'Give one example record and get as many similar ones as you need, or write a template like { "name": "name", "age": "integer:18-60" }. Copy, download or open the result.',
  },
  {
    slug: 'json-beautifier',
    view: 'raw',
    name: 'JSON Beautifier',
    title: 'JSON Beautifier — Pretty Print JSON Online | Kradexo',
    h1: 'Beautify JSON with one click',
    description: `Beautify messy or minified JSON with 2 spaces, 4 spaces or Tab, and sort keys. ${PRIVATE}`,
    intro: 'Paste minified or badly indented JSON and press Beautify. You choose the indent and can sort keys alphabetically. If the JSON has errors, the status bar names the line and Repair can fix common mistakes.',
  },
  {
    slug: 'json-minifier',
    view: 'raw',
    name: 'JSON Minifier',
    title: 'JSON Minifier — Compress JSON Online | Kradexo',
    h1: 'Minify JSON to make it smaller',
    description: `Minify JSON by removing spaces and line breaks, then copy or download the result. ${PRIVATE}`,
    intro: 'Minify strips every space and line break that JSON does not need, so it is smaller to store or send. The status bar shows the size, and Beautify turns it back into readable text.',
  },
  {
    slug: 'json-pretty-print',
    view: 'raw',
    name: 'JSON Pretty Print',
    title: 'JSON Pretty Print — Indent & Sort Keys | Kradexo',
    h1: 'Pretty print JSON',
    description: `Pretty print JSON with the indent you want and optional alphabetical key order. Works with large files. ${PRIVATE}`,
    intro: 'Pretty printing lays JSON out with line breaks and indentation so people can read it. Pick the indent, turn on Sort keys to order every object, and copy or save the result.',
  },
  {
    slug: 'json-escape',
    view: 'raw',
    name: 'JSON Escape',
    title: 'JSON Escape — Turn JSON into a String | Kradexo',
    h1: 'Escape JSON into a single string',
    description: `Escape JSON so it fits inside a string in code, a config or another JSON value. ${PRIVATE}`,
    intro: 'Press Stringify to turn the whole JSON into one escaped string, with quotes as \\" and line breaks as \\n. Use it to put JSON inside code, an environment variable or another JSON field.',
  },
  {
    slug: 'json-unescape',
    view: 'raw',
    name: 'JSON Unescape',
    title: 'JSON Unescape — Turn an Escaped String into JSON | Kradexo',
    h1: 'Unescape a JSON string',
    description: `Turn an escaped JSON string from a log or API response back into readable JSON. ${PRIVATE}`,
    intro: 'Paste an escaped JSON string, such as one copied from a log, and press Parse string. You get the real JSON back, ready to beautify.',
  },
  {
    slug: 'json-to-excel',
    view: 'convert',
    format: 'csv',
    name: 'JSON to Excel',
    title: 'JSON to Excel — Convert JSON to CSV for Excel | Kradexo',
    h1: 'Convert JSON to Excel (CSV)',
    description: `Convert a JSON array into a CSV file that opens in Excel. Nested keys become columns. Copy or download. ${PRIVATE}`,
    intro: 'Excel opens CSV files directly, so this converts a JSON array of objects into one. Nested objects become columns such as address.city. Download the file and double-click it, or import it into Excel.',
  },
  {
    slug: 'json-compare',
    view: 'diff',
    name: 'JSON Compare',
    title: 'JSON Compare — Find Differences Between Two JSONs | Kradexo',
    h1: 'Compare two JSON files',
    description: `Compare two JSON documents and list every added, removed and changed value. ${PRIVATE}`,
    intro: 'Paste two versions of a JSON document and see exactly what differs, with the path of each change. Use it for API responses, configs and test data. Key order does not count as a change.',
  },
  {
    slug: 'python-dict-to-json',
    view: 'raw',
    name: 'Python Dict to JSON',
    title: 'Python Dict to JSON Online — Fix Quotes, True, None | Kradexo',
    h1: 'Convert a Python dict to JSON',
    description: `Paste a Python dict and get valid JSON: single quotes, True, False and None are fixed in one click. ${PRIVATE}`,
    intro: 'Printing a dict in Python gives single quotes, True, False and None, which JSON does not accept. Paste it here and press Repair to get valid JSON. Tuples and custom objects are not converted.',
  },
  {
    slug: 'json-repair',
    view: 'raw',
    name: 'JSON Repair',
    title: 'JSON Repair — Fix Invalid JSON Online | Kradexo',
    h1: 'Repair invalid JSON',
    description: `Fix broken JSON in one click: quotes, unquoted keys, trailing commas, comments and missing brackets. ${PRIVATE}`,
    intro: 'Paste JSON that fails to parse and press Repair. It fixes single quotes, unquoted keys, trailing commas, comments and brackets missing at the end. Check the result, because a repair has to guess what was meant.',
  },
  {
    slug: 'json-formatter-big-numbers',
    view: 'raw',
    name: 'Big Number JSON Formatter',
    title: 'JSON Formatter for Big Numbers — Keeps Every Digit | Kradexo',
    h1: 'Format JSON without rounding big numbers',
    description: `Format JSON with 64-bit IDs and long numbers without losing a digit, where JSON.parse would round them. ${PRIVATE}`,
    intro: 'JavaScript rounds integers above 9007199254740991, so many online formatters silently change long IDs. This formatter keeps every digit when you beautify, view or copy your JSON.',
  },
]

export const toolForPath = (pathname: string): Tool =>
  TOOLS.find((t) => t.slug && pathname.replace(/\/+$/, '').endsWith('/' + t.slug)) ?? TOOLS[0]

/** The page that best matches a tab (and converter format), for the address bar. */
export const toolForView = (view: string, format?: string): Tool =>
  TOOLS.find((t) => t.view === view && (t.view !== 'convert' || t.format === format) && t.slug !== 'json-validator') ?? TOOLS[0]

// Pages live on kradexo.com under the developer topic
export const toolPath = (t: Tool) => `/developer/${t.slug || 'json-formatter'}`

export const TIPS = [
  'Press Repair to fix trailing commas, single quotes and unquoted keys in one go.',
  'In the Tree tab, search for a key or value, then copy its JSONPath to use in your code.',
  'Add ?url= and a link to the address to load JSON from that link.',
  'Ctrl or ⌘ + O opens a file, and Ctrl or ⌘ + Z undoes the last action.',
]
