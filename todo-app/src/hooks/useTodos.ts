import { useCallback, useEffect, useState } from 'react'
import * as api from '../api/client'
import type { Filter, Todo } from '../types'

export const PAGE_SIZE = 5

// Завантажує одну сторінку задач вибраного списку.
export function useTodos(listId: number | undefined, filter: Filter, page: number) {
  const [todos, setTodos] = useState<Todo[]>([])
  const [total, setTotal] = useState(0)
  const [activeCount, setActiveCount] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Щоб перечитати дані, збільшуємо refreshKey - і useEffect нижче спрацьовує знову.
  const [refreshKey, setRefreshKey] = useState(0)
  const reload = useCallback(() => setRefreshKey((key) => key + 1), [])

  useEffect(() => {
    if (listId === undefined) return

    // Якщо користувач швидко змінить фільтр, стара відповідь може прийти пізніше за нову.
    // Прапорець ignore не дає їй перезаписати свіжі дані.
    let ignore = false

    Promise.all([
      api.getTodos(listId, filter, page, PAGE_SIZE),
      // На сторінці видно не всі задачі, тому кількість невиконаних беремо з total.
      api.getTodos(listId, 'active', 1, 1),
    ])
      .then(([current, active]) => {
        if (ignore) return
        setTodos(current.data)
        setTotal(current.total)
        setActiveCount(active.total)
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
  }, [listId, filter, page, refreshKey])

  return { todos, setTodos, total, activeCount, loading, error, reload }
}
