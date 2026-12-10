import { useStore } from '../store'

/** After "result → document", keeps the original one click away until it is restored or dismissed. */
export function ReplacedBanner() {
  const replaced = useStore((s) => s.replaced)
  const text = useStore((s) => s.text)
  if (!replaced || text === replaced.original) return null
  const { commit, dismissReplaced, showToast } = useStore.getState()
  return (
    <div className="replaced" role="status">
      <span>Your JSON was replaced with the {replaced.from}.</span>
      <button
        className="btn primary"
        onClick={() => {
          commit(replaced.original)
          dismissReplaced()
          showToast('Original JSON restored')
        }}
      >
        Restore original
      </button>
      <button className="btn" onClick={dismissReplaced}>
        Keep this
      </button>
    </div>
  )
}
