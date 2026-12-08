import { json } from '@codemirror/lang-json'
import CodeMirror from '@uiw/react-codemirror'
import Ajv from 'ajv'
import Ajv2020 from 'ajv/dist/2020'
import { useMemo } from 'react'
import { toJsonSchema } from '../lib/convert/schema'
import { isBig, isObj } from '../lib/json'
import { jsonHighlight, navyTheme } from '../lib/lightTheme'
import { parseJson } from '../lib/validate'
import { useStore } from '../store'

type Check = { kind: 'idle' | 'bad-schema' | 'no-data'; message: string } | { kind: 'pass' } | { kind: 'fail'; errors: { path: string; message: string }[] }

// Ajv does not know lossless big numbers; for checking types an approximate number is enough
function forAjv(v: unknown): unknown {
  if (isBig(v)) return Number(v.value)
  if (Array.isArray(v)) return v.map(forAjv)
  if (isObj(v)) return Object.fromEntries(Object.entries(v).map(([k, c]) => [k, forAjv(c)]))
  return v
}

function check(schemaText: string, data: ReturnType<typeof useStore.getState>['parsed']): Check {
  if (!schemaText.trim()) return { kind: 'idle', message: 'Paste a JSON Schema on the left, or press "Generate from data".' }
  const schema = parseJson(schemaText)
  if (schema.kind !== 'ok') return { kind: 'bad-schema', message: `The schema is not valid JSON: line ${schema.kind === 'error' ? schema.line : 1}` }
  if (data.kind !== 'ok') return { kind: 'no-data', message: 'Put valid JSON in the Raw tab to check it against this schema.' }
  try {
    const s = schema.value as { $schema?: string }
    // draft-04/06/07 schemas use the classic validator, everything else draft 2020-12
    const ajv = /draft-0[67]/.test(s.$schema ?? '')
      ? new Ajv({ allErrors: true, strict: false, validateFormats: false })
      : new Ajv2020({ allErrors: true, strict: false, validateFormats: false })
    const validate = ajv.compile(s as object)
    if (validate(forAjv(data.value))) return { kind: 'pass' }
    return {
      kind: 'fail',
      errors: (validate.errors ?? []).map((e) => ({
        path: '$' + e.instancePath.replace(/\/(\d+)(?=\/|$)/g, '[$1]').replace(/\//g, '.'),
        message: e.message + (e.params && 'allowedValues' in e.params ? `: ${JSON.stringify(e.params.allowedValues)}` : ''),
      })),
    }
  } catch (e) {
    return { kind: 'bad-schema', message: `The schema has a problem: ${(e as Error).message}` }
  }
}

export default function SchemaView() {
  const schemaText = useStore((s) => s.schemaText)
  const setSchemaText = useStore((s) => s.setSchemaText)
  const parsed = useStore((s) => s.parsed)
  const theme = useStore((s) => s.theme)
  const extensions = useMemo(() => [json(), jsonHighlight], [])
  const result = useMemo(() => check(schemaText, parsed), [schemaText, parsed])

  const generate = () => {
    const { parsed: p, showToast } = useStore.getState()
    if (p.kind !== 'ok') return showToast('Put valid JSON in the Raw tab first')
    setSchemaText(toJsonSchema(p.value))
    showToast('Schema generated from your JSON')
  }

  return (
    <div className="schema">
      <div className="diff-side">
        <div className="diff-head">
          <span>JSON Schema</span>
          <button className="link-btn" onClick={generate}>
            Generate from data
          </button>
        </div>
        <div className="editor" data-testid="schema-editor">
          <CodeMirror
            value={schemaText}
            onChange={setSchemaText}
            theme={theme === 'dark' ? navyTheme : 'light'}
            extensions={extensions}
            placeholder='{ "type": "object", "required": ["id"] }'
            basicSetup={{ highlightActiveLine: false, autocompletion: false }}
            height="100%"
          />
        </div>
      </div>
      <div className="schema-out" data-testid="schema-out">
        <div className="diff-head">
          <span>Result for the Raw tab JSON</span>
        </div>
        <div className="schema-body">
          {(result.kind === 'idle' || result.kind === 'no-data') && <div className="t-meta">{result.message}</div>}
          {result.kind === 'bad-schema' && <div className="diff-bad">{result.message}</div>}
          {result.kind === 'pass' && <div className="diff-hint ok">✓ The JSON matches the schema</div>}
          {result.kind === 'fail' && (
            <>
              <div className="diff-bad">
                ✗ {result.errors.length} problem{result.errors.length === 1 ? '' : 's'}
              </div>
              {result.errors.map((e, i) => (
                <div key={i} className="diff-row d-removed">
                  <span className="d-path">{e.path}</span>
                  <span className="d-val">{e.message}</span>
                </div>
              ))}
            </>
          )}
          <p className="t-meta schema-note">Draft 2020-12 and draft-07 are supported. Formats such as "email" are not checked.</p>
        </div>
      </div>
    </div>
  )
}
