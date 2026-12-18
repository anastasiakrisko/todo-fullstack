import type { Todo } from '../types'

type Props = {
  todo: Todo
  onToggle: (todo: Todo) => void
  onDelete: (id: number) => void
}

export function TodoItem({ todo, onToggle, onDelete }: Props) {
  return (
    <li className={todo.done ? 'todo todo-done' : 'todo'}>
      <label>
        <input type="checkbox" checked={todo.done} onChange={() => onToggle(todo)} />
        <span>{todo.text}</span>
      </label>
      <button
        className="delete-button"
        onClick={() => onDelete(todo.id)}
        aria-label={`Видалити задачу «${todo.text}»`}
      >
        Видалити
      </button>
    </li>
  )
}
