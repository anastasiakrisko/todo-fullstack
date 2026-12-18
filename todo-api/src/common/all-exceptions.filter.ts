import {
  ArgumentsHost,
  Catch,
  ExceptionFilter,
  HttpException,
  HttpStatus,
  Logger,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Request, Response } from 'express';

// Перехоплює всі помилки й повертає їх клієнту в одному форматі:
// { statusCode, message, path, timestamp }
@Catch()
export class AllExceptionsFilter implements ExceptionFilter {
  private readonly logger = new Logger('Exceptions');

  catch(exception: unknown, host: ArgumentsHost) {
    const http = host.switchToHttp();
    const request = http.getRequest<Request>();
    const response = http.getResponse<Response>();

    const { statusCode, message } = this.describe(exception);

    response.status(statusCode).json({
      statusCode,
      message,
      path: request.originalUrl,
      timestamp: new Date().toISOString(),
    });
  }

  private describe(exception: unknown): { statusCode: number; message: string } {
    // 1. Помилки самого NestJS: NotFoundException, BadRequestException тощо.
    if (exception instanceof HttpException) {
      return {
        statusCode: exception.getStatus(),
        message: this.getHttpMessage(exception),
      };
    }

    // 2. Відомі помилки Prisma.
    if (exception instanceof Prisma.PrismaClientKnownRequestError) {
      // P2025 - запис, який шукають, змінюють або видаляють, не існує.
      if (exception.code === 'P2025') {
        return { statusCode: HttpStatus.NOT_FOUND, message: 'Запис не знайдено' };
      }
      // P2003 - порушено зовнішній ключ: задачу додають у неіснуючий список.
      if (exception.code === 'P2003') {
        return { statusCode: HttpStatus.NOT_FOUND, message: 'Список не знайдено' };
      }
      // P2020 - число завелике для поля в базі, наприклад /todos/99999999999.
      if (exception.code === 'P2020') {
        return { statusCode: HttpStatus.BAD_REQUEST, message: 'Занадто велике число' };
      }
    }

    // 3. Усе інше - наша помилка. Подробиці пишемо в консоль, а не клієнту.
    this.logger.error(exception);
    return {
      statusCode: HttpStatus.INTERNAL_SERVER_ERROR,
      message: 'Внутрішня помилка сервера',
    };
  }

  // ValidationPipe повертає масив повідомлень - об'єднуємо його в один рядок.
  private getHttpMessage(exception: HttpException): string {
    const body = exception.getResponse();
    if (typeof body === 'object' && 'message' in body) {
      return Array.isArray(body.message)
        ? body.message.join('; ')
        : String(body.message);
    }
    return exception.message;
  }
}
