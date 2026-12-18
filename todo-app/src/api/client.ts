import type { Filter, List, Todo, TodosPage } from '../types'

// Усі звернення до backend зібрані в цьому файлі.
const API_URL = import.meta.env.VITE_API_URL
const API_KEY = import.meta.env.VITE_API_KEY

if (!API_URL || !API_KEY) {
  throw new Error('Створіть файл todo-app/.env за зразком .env.example і перезапустіть npm run dev')
}

// Спільна функція: надсилає запит і перетворює відповідь або помилку.
async function request<T>(path: string, method = 'GET', body?: object): Promise<T> {
  let response: Response
  try {
    response = await fetch(API_URL + path, {
      method,
      headers: { 'Content-Type': 'application/json', 'x-api-key': API_KEY },
      body: body ? JSON.stringify(body) : undefined,
    })
  } catch {
    throw new Error('Немає зв’язку із сервером. Перевірте, чи запущено todo-api.')
  }

  if (!response.ok) {
    // Backend завжди повертає помилки у форматі { statusCode, message, path, timestamp }
    const error = await response.json().catch(() => null)
    throw new Error(error?.message ?? `Помилка сервера (${response.status})`)
  }

  // 204 No Content - успішна відповідь без тіла (після DELETE).
  return response.status === 204 ? (undefined as T) : response.json()
}

export const getLists = () => request<List[]>('/lists')

export const createList = (name: string) => request<List>('/lists', 'POST', { name })

export const deleteList = (id: number) => request<void>(`/lists/${id}`, 'DELETE')

export const getTodos = (listId: number, status: Filter, page: number, limit: number) =>
  request<TodosPage>(`/todos?listId=${listId}&status=${status}&page=${page}&limit=${limit}`)

export const createTodo = (text: string, listId: number) =>
  request<Todo>('/todos', 'POST', { text, listId })

export const updateTodo = (id: number, changes: { text?: string; done?: boolean }) =>
  request<Todo>(`/todos/${id}`, 'PATCH', changes)

export const deleteTodo = (id: number) => request<void>(`/todos/${id}`, 'DELETE')

// Адреса для WebSocket - та сама, але без /api/v1
export const SOCKET_URL = new URL(API_URL).origin
