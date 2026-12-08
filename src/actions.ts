import { useStore } from './store'

export function readFileInto(file: File | undefined) {
  if (!file) return
  const { commit, showToast } = useStore.getState()
  file.text().then(
    (t) => {
      commit(t)
      showToast(`Opened ${file.name}`)
    },
    () => showToast(`Could not read ${file.name}`),
  )
}

/** Fetch JSON from a URL. The request goes from this browser straight to that site; nothing passes through us. */
export async function loadFromUrl(url: string) {
  const { commit, showToast, setView } = useStore.getState()
  let parsed: URL
  try {
    parsed = new URL(url.trim())
    if (!/^https?:$/.test(parsed.protocol)) throw new Error()
  } catch {
    return showToast('Enter a full http:// or https:// address')
  }
  showToast(`Loading ${parsed.host}…`)
  try {
    const res = await fetch(parsed, { credentials: 'omit' })
    if (!res.ok) return showToast(`${parsed.host} answered ${res.status} ${res.statusText}`.trim())
    commit(await res.text())
    setView('raw')
    showToast(`Loaded from ${parsed.host}`)
  } catch {
    showToast(`Could not load: ${parsed.host} blocks other sites (CORS), or you are offline`)
  }
}
