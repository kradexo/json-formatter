import { useStore } from './store'

export function readFileInto(file: File | undefined) {
  if (!file) return
  const { setText, showToast } = useStore.getState()
  file.text().then(
    (t) => {
      setText(t)
      showToast(`Opened ${file.name}`)
    },
    () => showToast(`Could not read ${file.name}`),
  )
}
