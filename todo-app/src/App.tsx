import { useCallback, useEffect, useState } from 'react'
import * as api from './api/client'
import { AddTodoForm } from './components/AddTodoForm'
import { FilterBar } from './components/FilterBar'
import { ListPicker } from './components/ListPicker'
import { Pagination } from './components/Pagination'
import { TodoList } from './components/TodoList'
import { useLists } from './hooks/useLists'
import { useLocalStorage } from './hooks/useLocalStorage'
import { useServerEvents } from './hooks/useServerEvents'
import { PAGE_SIZE, useTodos } from './hooks/useTodos'
import type { Filter, List, Todo } from './types'

const EMPTY_TEXT: Record<Filter, string> = {
  all: 'У цьому списку ще немає задач. Додайте першу в полі вище.',
  active: 'Усе виконано, активних задач немає.',
  done: 'Виконаних задач поки немає.',
}

export default function App() {
  const [savedListId, setSavedListId] = useLocalStorage<number | null>('selected-list', null)
  const [filter, setFilter] = useState<Filter>('all')
  const [page, setPage] = useState(1)
  const [actionError, setActionError] = useState<string | null>(null)

  const listsState = useLists()
  const { lists } = listsState
  // Якщо збережений список уже видалено, показуємо перший.
  const selectedList = lists.find((list) => list.id === savedListId) ?? lists[0]

  const todosState = useTodos(selectedList?.id, filter, page)
  const { todos, setTodos, total, activeCount } = todosState

  // Події WebSocket. Після відновлення зв'язку прибираємо помилку й перечитуємо все.
  const { reload: reloadTodos } = todosState
  const { reload: reloadLists } = listsState
  const handleReconnect = useCallback(() => {
    setActionError(null)
    reloadTodos()
    reloadLists()
  }, [reloadTodos, reloadLists])
  useServerEvents(reloadTodos, reloadLists, handleReconnect)

  // Ці значення обчислюємо під час рендеру, окремий state для них не потрібен.
  const pageCount = Math.ceil(total / PAGE_SIZE)
  const error = actionError ?? listsState.error ?? todosState.error

  // Якщо видалили останню задачу на сторінці, переходимо на попередню.
  useEffect(() => {
    if (pageCount > 0 && page > pageCount) setPage(pageCount)
  }, [page, pageCount])

  // Виконує дію, показує помилку, якщо вона сталася, і перечитує дані із сервера.
  async function run(action: () => Promise<void>): Promise<boolean> {
    try {
      await action()
      setActionError(null)
      return true
    } catch (e) {
      setActionError((e as Error).message)
      return false
    } finally {
      reloadTodos()
      reloadLists()
    }
  }

  function selectList(id: number) {
    setSavedListId(id)
    setTodos([])
    setPage(1)
  }

  function changeFilter(next: Filter) {
    setFilter(next)
    setPage(1)
  }

  const addTodo = (list: List, text: string) =>
    run(async () => {
      await api.createTodo(text, list.id)
      setPage(1) // нова задача з'являється першою
      if (filter === 'done') setFilter('all')
    })

  const toggleTodo = (todo: Todo) =>
    run(async () => {
      const updated = await api.updateTodo(todo.id, { done: !todo.done })
      // Без мутацій: map створює новий масив, старий не змінюється.
      setTodos((prev) => prev.map((item) => (item.id === updated.id ? updated : item)))
    })

  const deleteTodo = (id: number) =>
    run(async () => {
      await api.deleteTodo(id)
      setTodos((prev) => prev.filter((item) => item.id !== id))
    })

  const createList = (name: string) =>
    run(async () => {
      const list = await api.createList(name)
      selectList(list.id)
    })

  function deleteList(list: List) {
    if (!window.confirm(`Видалити список «${list.name}» разом з усіма задачами?`)) return
    void run(async () => {
      await api.deleteList(list.id)
      setTodos([])
      setPage(1)
    })
  }

  return (
    <div className="layout">
      <ListPicker
        lists={lists}
        selectedId={selectedList?.id}
        onSelect={selectList}
        onCreate={createList}
      />

      <main className="sheet">
        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        {selectedList ? (
          <>
            <header className="sheet-header">
              <h1>{selectedList.name}</h1>
              <button className="delete-button" onClick={() => deleteList(selectedList)}>
                Видалити список
              </button>
            </header>

            <AddTodoForm onAdd={(text) => addTodo(selectedList, text)} />

            <div className="toolbar">
              <FilterBar filter={filter} onChange={changeFilter} />
              <p>
                Невиконаних: <strong>{activeCount}</strong>
              </p>
            </div>

            {todos.length > 0 ? (
              <TodoList todos={todos} onToggle={toggleTodo} onDelete={deleteTodo} />
            ) : (
              total === 0 &&
              !todosState.loading &&
              !error && <p className="empty">{EMPTY_TEXT[filter]}</p>
            )}

            <Pagination page={page} pageCount={pageCount} onChange={setPage} />
          </>
        ) : (
          !listsState.loading &&
          !error && (
            <div className="welcome">
              <h1>Почніть зі списку</h1>
              <p>Створіть перший список, наприклад «Навчання», і додавайте до нього задачі.</p>
            </div>
          )
        )}
      </main>
    </div>
  )
}
