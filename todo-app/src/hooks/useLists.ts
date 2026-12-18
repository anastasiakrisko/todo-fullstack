import { useCallback, useEffect, useState } from 'react'
import * as api from '../api/client'
import type { List } from '../types'

// Завантажує списки й оновлює їх, коли змінюється refreshKey.
export function useLists() {
  const [lists, setLists] = useState<List[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshKey, setRefreshKey] = useState(0)

  const reload = useCallback(() => setRefreshKey((key) => key + 1), [])

  useEffect(() => {
    let ignore = false

    api
      .getLists()
      .then((data) => {
        if (ignore) return
        setLists(data)
        setError(null)
      })
      .catch((e: Error) => {
        if (!ignore) setError(e.message)
      })
      .finally(() => {
        if (!ignore) setLoading(false)
      })

    return () => {
      ignore = true
    }
  }, [refreshKey])

  return { lists, loading, error, reload }
}
