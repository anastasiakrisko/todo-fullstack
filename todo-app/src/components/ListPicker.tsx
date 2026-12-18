import { useState } from 'react'
import type { FormEvent } from 'react'
import type { List } from '../types'

type Props = {
  lists: List[]
  selectedId: number | undefined
  onSelect: (id: number) => void
  onCreate: (name: string) => Promise<boolean>
}

export function ListPicker({ lists, selectedId, onSelect, onCreate }: Props) {
  const [name, setName] = useState('')

  async function handleSubmit(event: FormEvent) {
    event.preventDefault()
    const trimmed = name.trim()
    if (trimmed && (await onCreate(trimmed))) setName('')
  }

  return (
    <aside className="lists">
      <h2>Списки</h2>
      <ul>
        {lists.map((list) => (
          <li key={list.id}>
            <button
              aria-current={list.id === selectedId ? 'true' : undefined}
              onClick={() => onSelect(list.id)}
            >
              {list.name}
            </button>
          </li>
        ))}
      </ul>
      <form onSubmit={handleSubmit}>
        <input
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="Новий список"
          aria-label="Назва нового списку"
          maxLength={50}
        />
        <button disabled={!name.trim()}>Створити</button>
      </form>
    </aside>
  )
}
