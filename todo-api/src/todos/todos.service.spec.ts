import { CACHE_MANAGER } from '@nestjs/cache-manager';
import { Test } from '@nestjs/testing';
import { EventsGateway } from '../events/events.gateway';
import { PrismaService } from '../prisma/prisma.service';
import { TodosService } from './todos.service';

// Unit-тест перевіряє лише логіку сервісу.
// Замість бази, кешу та WebSocket підставляємо "заглушки" (mock).
describe('TodosService', () => {
  const todo = { id: 1, text: 'Тест', done: false, listId: 7 };

  const prisma = {
    todo: {
      findMany: jest.fn(),
      count: jest.fn(),
      findUniqueOrThrow: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    },
  };
  const cache = { get: jest.fn(), set: jest.fn(), del: jest.fn() };
  const events = { todoChanged: jest.fn() };

  let service: TodosService;

  beforeEach(async () => {
    jest.resetAllMocks();

    const module = await Test.createTestingModule({
      providers: [
        TodosService,
        { provide: PrismaService, useValue: prisma },
        { provide: CACHE_MANAGER, useValue: cache },
        { provide: EventsGateway, useValue: events },
      ],
    }).compile();

    service = module.get(TodosService);
  });

  it('findAll рахує skip/take і повертає { data, total, page, limit }', async () => {
    prisma.todo.findMany.mockResolvedValue([todo]);
    prisma.todo.count.mockResolvedValue(21);

    const result = await service.findAll({ page: 3, limit: 10, status: 'all' }, 7);

    expect(result).toEqual({ data: [todo], total: 21, page: 3, limit: 10 });
    expect(prisma.todo.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ skip: 20, take: 10 }),
    );
  });

  it.each([
    ['all', undefined],
    ['active', false],
    ['done', true],
  ] as const)('findAll: status=%s шукає done=%s', async (status, done) => {
    await service.findAll({ page: 1, limit: 10, status }, 7);

    expect(prisma.todo.count).toHaveBeenCalledWith({ where: { listId: 7, done } });
  });

  it('findOne бере задачу з кешу й не звертається до бази', async () => {
    cache.get.mockResolvedValue(todo);

    expect(await service.findOne(1)).toEqual(todo);
    expect(prisma.todo.findUniqueOrThrow).not.toHaveBeenCalled();
  });

  it('findOne читає базу і зберігає результат, якщо кеш порожній', async () => {
    prisma.todo.findUniqueOrThrow.mockResolvedValue(todo);

    expect(await service.findOne(1)).toEqual(todo);
    expect(cache.set).toHaveBeenCalledWith('todo:1', todo, expect.any(Number));
  });

  it('create зберігає задачу і надсилає подію', async () => {
    prisma.todo.create.mockResolvedValue(todo);

    await service.create({ text: 'Тест', listId: 7 });

    expect(events.todoChanged).toHaveBeenCalledWith({ action: 'created', id: 1, listId: 7 });
  });

  it('update очищає кеш і надсилає подію', async () => {
    prisma.todo.update.mockResolvedValue({ ...todo, done: true });

    await service.update(1, { done: true });

    expect(cache.del).toHaveBeenCalledWith('todo:1');
    expect(events.todoChanged).toHaveBeenCalledWith({ action: 'updated', id: 1, listId: 7 });
  });

  it('remove очищає кеш і надсилає подію', async () => {
    prisma.todo.delete.mockResolvedValue(todo);

    await service.remove(1);

    expect(cache.del).toHaveBeenCalledWith('todo:1');
    expect(events.todoChanged).toHaveBeenCalledWith({ action: 'deleted', id: 1, listId: 7 });
  });
});
