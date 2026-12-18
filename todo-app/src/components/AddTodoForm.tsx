import { useState } from 'react'
import type { FormEvent } from 'react'

type Props = {
  onAdd: (text: string) => Promise<boolean>
}

export function AddTodoForm({ onAdd }: Props) {
  const [text, setText] = useState('')
  const [saving, setSaving] = useState(false)

  async function handleSubmit(event: FormEvent) {
    event.preventDefault() // без цього браузер перезавантажить сторінку
    const trimmed = text.trim()
    if (!trimmed || saving) return

    setSaving(true)
    const added = await onAdd(trimmed)
    setSaving(false)
    // Якщо сталася помилка, текст лишається в полі.
    if (added) setText('')
  }

  return (
    <form className="add-form" onSubmit={handleSubmit}>
      <input
        value={text}
        onChange={(event) => setText(event.target.value)}
        placeholder="Що потрібно зробити?"
        aria-label="Нова задача"
        maxLength={200}
      />
      <button className="button" disabled={!text.trim() || saving}>
        Додати
      </button>
    </form>
  )
}
