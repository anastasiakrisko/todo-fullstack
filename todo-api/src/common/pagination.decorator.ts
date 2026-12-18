import {
  applyDecorators,
  BadRequestException,
  createParamDecorator,
  ExecutionContext,
} from '@nestjs/common';
import { ApiQuery } from '@nestjs/swagger';
import { Request } from 'express';
import { z } from 'zod';

// Порожнє значення (?page=) вважаємо відсутнім, щоб спрацювало значення за замовчуванням.
const emptyToUndefined = (value: unknown) => (value === '' ? undefined : value);

const paginationSchema = z.object({
  page: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(1).max(1_000_000).default(1),
  ),
  limit: z.preprocess(
    emptyToUndefined,
    z.coerce.number().int().min(1).max(100).default(10),
  ),
  status: z.preprocess(
    emptyToUndefined,
    z.enum(['all', 'active', 'done']).default('all'),
  ),
});

export type PaginationParams = z.infer<typeof paginationSchema>;

// Перетворює рядки з URL на перевірені значення: "?page=2" -> { page: 2, limit: 10, status: 'all' }
export function parsePagination(query: unknown): PaginationParams {
  const result = paginationSchema.safeParse(query);

  if (!result.success) {
    const message = result.error.issues
      .map((issue) => `${issue.path.join('.')}: ${issue.message}`)
      .join('; ');
    throw new BadRequestException(message);
  }
  return result.data;
}

// Декоратор параметра: findAll(@Pagination() pagination: PaginationParams)
export const Pagination = createParamDecorator(
  (_data: unknown, context: ExecutionContext) =>
    parsePagination(context.switchToHttp().getRequest<Request>().query),
);

// Опис тих самих параметрів для Swagger.
export const ApiPagination = () =>
  applyDecorators(
    ApiQuery({ name: 'page', required: false, schema: { type: 'integer', default: 1, minimum: 1 } }),
    ApiQuery({ name: 'limit', required: false, schema: { type: 'integer', default: 10, minimum: 1, maximum: 100 } }),
    ApiQuery({ name: 'status', required: false, enum: ['all', 'active', 'done'] }),
  );
