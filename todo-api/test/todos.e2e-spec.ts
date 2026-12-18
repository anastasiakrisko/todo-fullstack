import { INestApplication } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';
import { setupApp } from '../src/setup-app';

// e2e-тест запускає весь застосунок зі справжньою базою даних.
// Тести створюють окремий список і наприкінці видаляють його, тож ваші задачі не зміняться.
describe('/api/v1/todos (e2e)', () => {
  let app: INestApplication<App>;
  let apiKey: string;
  let listId: number;
  let todoId: number;

  const api = () => request(app.getHttpServer());

  const createTodo = (body: object) =>
    api().post('/api/v1/todos').set('x-api-key', apiKey).send(body);

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] }).compile();
    app = module.createNestApplication();
    setupApp(app);
    await app.init();

    apiKey = app.get(ConfigService).getOrThrow<string>('API_KEY');
    const response = await api()
      .post('/api/v1/lists')
      .set('x-api-key', apiKey)
      .send({ name: 'e2e' })
      .expect(201);
    listId = response.body.id;
  });

  afterAll(async () => {
    if (listId) {
      await api().delete(`/api/v1/lists/${listId}`).set('x-api-key', apiKey);
    }
    await app?.close();
  });

  it('POST без API-ключа повертає 401', () =>
    api().post('/api/v1/todos').send({ text: 'Тест', listId }).expect(401));

  it('POST не приймає порожній текст', () =>
    createTodo({ text: '   ', listId }).expect(400));

  it('POST у неіснуючий список повертає 404', () =>
    createTodo({ text: 'Тест', listId: 2_000_000_000 }).expect(404));

  it('POST створює задачу', async () => {
    const response = await createTodo({ text: '  Перша  ', listId }).expect(201);

    expect(response.body).toMatchObject({ text: 'Перша', done: false, listId });
    todoId = response.body.id;
  });

  it('GET /:id повертає задачу', async () => {
    const response = await api().get(`/api/v1/todos/${todoId}`).expect(200);
    expect(response.body.text).toBe('Перша');
  });

  it('PATCH змінює задачу, і GET /:id не віддає стару версію з кешу', async () => {
    await api()
      .patch(`/api/v1/todos/${todoId}`)
      .set('x-api-key', apiKey)
      .send({ done: true })
      .expect(200);

    const response = await api().get(`/api/v1/todos/${todoId}`).expect(200);
    expect(response.body.done).toBe(true);
  });

  it('GET повертає сторінку { data, total, page, limit } і фільтрує за статусом', async () => {
    await createTodo({ text: 'Друга', listId }).expect(201);
    await createTodo({ text: 'Третя', listId }).expect(201);

    const page = await api().get('/api/v1/todos').query({ listId, page: 2, limit: 2 });
    expect(page.body).toMatchObject({ total: 3, page: 2, limit: 2 });
    expect(page.body.data).toHaveLength(1);

    const active = await api().get('/api/v1/todos').query({ listId, status: 'active' });
    expect(active.body.total).toBe(2);

    const done = await api().get('/api/v1/todos').query({ listId, status: 'done' });
    expect(done.body.total).toBe(1);
  });

  it('GET з неправильними параметрами повертає 400', () =>
    api().get('/api/v1/todos?page=0').expect(400));

  it('GET з порожніми параметрами використовує значення за замовчуванням', async () => {
    const response = await api().get('/api/v1/todos?page=&limit=&status=').expect(200);
    expect(response.body).toMatchObject({ page: 1, limit: 10 });
  });

  it('DELETE видаляє задачу, після чого GET повертає 404 в єдиному форматі', async () => {
    await api().delete(`/api/v1/todos/${todoId}`).set('x-api-key', apiKey).expect(204);

    const response = await api().get(`/api/v1/todos/${todoId}`).expect(404);
    expect(response.body).toEqual({
      statusCode: 404,
      message: 'Запис не знайдено',
      path: `/api/v1/todos/${todoId}`,
      timestamp: expect.any(String),
    });
  });
});
