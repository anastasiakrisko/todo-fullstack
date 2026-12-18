import { Cache, CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import { Prisma, Todo } from '@prisma/client';
import { PaginationParams } from '../common/pagination.decorator';
import { EventsGateway } from '../events/events.gateway';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTodoDto } from './dto/create-todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';

const CACHE_TTL_MS = 30_000;
const cacheKey = (id: number) => `todo:${id}`;

// Уся робота із задачами: база даних, кеш і сповіщення клієнтів.
@Injectable()
export class TodosService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventsGateway,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  async findAll({ page, limit, status }: PaginationParams, listId?: number) {
    // undefined у Prisma означає "не фільтрувати за цим полем".
    const where: Prisma.TodoWhereInput = {
      listId,
      done: status === 'all' ? undefined : status === 'done',
    };

    const [data, total] = await Promise.all([
      this.prisma.todo.findMany({
        where,
        orderBy: { id: 'desc' }, // нові задачі зверху
        skip: (page - 1) * limit, // скільки записів пропустити
        take: limit, // скільки записів узяти
      }),
      this.prisma.todo.count({ where }),
    ]);

    return { data, total, page, limit };
  }

  async findOne(id: number): Promise<Todo> {
    const cached = await this.cache.get<Todo>(cacheKey(id));
    if (cached) return cached;

    // Якщо запису немає, Prisma кидає P2025, а AllExceptionsFilter робить з неї 404.
    const todo = await this.prisma.todo.findUniqueOrThrow({ where: { id } });
    await this.cache.set(cacheKey(id), todo, CACHE_TTL_MS);
    return todo;
  }

  async create(dto: CreateTodoDto) {
    const todo = await this.prisma.todo.create({ data: dto });
    this.events.todoChanged({ action: 'created', id: todo.id, listId: todo.listId });
    return todo;
  }

  async update(id: number, dto: UpdateTodoDto) {
    const todo = await this.prisma.todo.update({ where: { id }, data: dto });
    await this.cache.del(cacheKey(id)); // у кеші лишилася стара версія
    this.events.todoChanged({ action: 'updated', id, listId: todo.listId });
    return todo;
  }

  async remove(id: number) {
    const todo = await this.prisma.todo.delete({ where: { id } });
    await this.cache.del(cacheKey(id));
    this.events.todoChanged({ action: 'deleted', id, listId: todo.listId });
  }
}
