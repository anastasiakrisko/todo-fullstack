import type { Todo } from '../types'
import { TodoItem } from './TodoItem'

type Props = {
  todos: Todo[]
  onToggle: (todo: Todo) => void
  onDelete: (id: number) => void
}

export function TodoList({ todos, onToggle, onDelete }: Props) {
  return (
    <ul className="todo-list">
      {todos.map((todo) => (
        <TodoItem key={todo.id} todo={todo} onToggle={onToggle} onDelete={onDelete} />
      ))}
    </ul>
  )
}
