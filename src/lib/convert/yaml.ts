import { dump } from 'js-yaml'
import { bigToString } from '../json'

export function toYaml(value: unknown): string {
  return dump(bigToString(value), { lineWidth: -1, noRefs: true })
}
