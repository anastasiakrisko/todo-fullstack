export type List = { id: number; name: string }

export type Todo = { id: number; text: string; done: boolean; listId: number }

export type Filter = 'all' | 'active' | 'done'

// Відповідь GET /todos
export type TodosPage = {
  data: Todo[]
  total: number
  page: number
  limit: number
}
