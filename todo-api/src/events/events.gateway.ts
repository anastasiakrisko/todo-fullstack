import { WebSocketGateway, WebSocketServer } from '@nestjs/websockets';
import { Server } from 'socket.io';
import { ALLOWED_ORIGIN } from '../common/cors';

export interface TodoChangedEvent {
  action: 'created' | 'updated' | 'deleted';
  id: number;
  listId: number;
}

// WebSocket: сервер сам повідомляє всі відкриті вкладки про зміни.
@WebSocketGateway({ cors: { origin: ALLOWED_ORIGIN } })
export class EventsGateway {
  @WebSocketServer()
  private readonly server!: Server;

  todoChanged(event: TodoChangedEvent) {
    this.server.emit('todo.changed', event);
  }

  listChanged() {
    this.server.emit('list.changed');
  }
}
