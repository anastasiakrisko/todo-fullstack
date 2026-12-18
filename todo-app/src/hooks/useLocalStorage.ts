import { useEffect, useState } from 'react'

// Хук із попереднього ДЗ: працює як useState, але пам'ятає значення після перезавантаження.
// Задачі тепер зберігає база даних, а тут лишився тільки вибраний список.
export function useLocalStorage<T>(key: string, initialValue: T) {
  const [value, setValue] = useState<T>(() => {
    try {
      const saved = localStorage.getItem(key)
      return saved === null ? initialValue : (JSON.parse(saved) as T)
    } catch {
      return initialValue
    }
  })

  useEffect(() => {
    localStorage.setItem(key, JSON.stringify(value))
  }, [key, value])

  return [value, setValue] as const
}
