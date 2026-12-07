import { dump } from 'js-yaml'

export function toYaml(value: unknown): string {
  return dump(value, { lineWidth: -1, noRefs: true })
}
