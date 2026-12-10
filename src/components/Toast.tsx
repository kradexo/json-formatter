import { useEffect, useState } from 'react'
import { useStore } from '../store'

export function Toast() {
  const toast = useStore((s) => s.toast)
  const [hiddenId, setHiddenId] = useState<number | null>(null)

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setHiddenId(toast.id), 3000)
    return () => clearTimeout(t)
  }, [toast])

  if (!toast || hiddenId === toast.id) return null
  return (
    <div className="toast" key={toast.id} role="status">
      {toast.message}
    </div>
  )
}
