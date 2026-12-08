// The converters, kept out of the first download: they load when the Convert tab first needs them.
import { toCsv } from './convert/csv'
import { toJsonSchema } from './convert/schema'
import { toTypeScript } from './convert/typescript'
import { toXml } from './convert/xml'
import { toYaml } from './convert/yaml'
import type { ConvertFormat } from '../store'

export const RUN: Record<ConvertFormat, (v: unknown) => string> = {
  yaml: toYaml,
  csv: toCsv,
  xml: toXml,
  ts: (v) => toTypeScript(v),
  schema: toJsonSchema,
}
