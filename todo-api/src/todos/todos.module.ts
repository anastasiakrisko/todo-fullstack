import { Module } from '@nestjs/common';
import { EventsModule } from '../events/events.module';
import { TodosController } from './todos.controller';
import { TodosService } from './todos.service';

@Module({
  imports: [EventsModule],
  controllers: [TodosController],
  providers: [TodosService],
})
export class TodosModule {}
