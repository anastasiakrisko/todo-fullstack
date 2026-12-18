import { useEffect } from 'react'
import { io } from 'socket.io-client'
import { SOCKET_URL } from '../api/client'

// Слухає події WebSocket, щоб список оновлювався без перезавантаження сторінки,
// навіть якщо зміни зробили в іншій вкладці.
export function useServerEvents(
  onTodoChanged: () => void,
  onListChanged: () => void,
  onReconnect: () => void,
) {
  useEffect(() => {
    const socket = io(SOCKET_URL)

    socket.on('todo.changed', onTodoChanged)
    socket.on('list.changed', onListChanged)

    // Зв'язок відновився після збою: могли пропустити події, тому оновлюємо все.
    socket.io.on('reconnect', onReconnect)

    return () => {
      socket.disconnect()
    }
  }, [onTodoChanged, onListChanged, onReconnect])
}
