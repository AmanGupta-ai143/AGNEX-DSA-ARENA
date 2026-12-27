import { useEffect, useState } from 'react'
import { useAuth } from '../auth/useAuth.ts'
import { importGuestProgress, syncArenaProgress, useGuestProgressCount } from '../arena/progressStore.ts'

export default function ProgressSync() {
  const userId = useAuth().user?.id
  const pending = useGuestProgressCount()
  const [failed, setFailed] = useState(false)

  useEffect(() => {
    if (userId) void syncArenaProgress(userId).then((ok) => setFailed(!ok))
  }, [userId])

  if (!userId || (!failed && pending === 0)) return null

  return (
    <div className="page" role="status">
      {failed && <p className="form-error">Could not sync Arena progress. Check your connection and Supabase migration 0004.</p>}
      {pending > 0 && (
        <p>
          Arena progress saved in this browser: {pending}. Add it only if it is yours.{' '}
          <button type="button" className="primary-button" onClick={() => void importGuestProgress(userId).then((ok) => setFailed(!ok))}>
            Add to my account
          </button>
        </p>
      )}
    </div>
  )
}
