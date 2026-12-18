import {
  CallHandler,
  ExecutionContext,
  Injectable,
  Logger,
  NestInterceptor,
} from '@nestjs/common';
import { Request } from 'express';
import { finalize, Observable } from 'rxjs';

// Вимірює, скільки часу виконувався кожен запит, і пише це в консоль.
@Injectable()
export class TimingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('Timing');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const request = context.switchToHttp().getRequest<Request>();
    const startedAt = Date.now();

    // next.handle() запускає метод контролера,
    // finalize спрацьовує після його завершення - і успішного, і з помилкою.
    return next.handle().pipe(
      finalize(() => {
        const duration = Date.now() - startedAt;
        this.logger.log(`${request.method} ${request.originalUrl} - ${duration} ms`);
      }),
    );
  }
}
