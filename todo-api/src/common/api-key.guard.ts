import {
  CanActivate,
  ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { Request } from 'express';
import { Env } from '../config/env';

// Пропускає запит лише з правильним ключем у заголовку x-api-key.
@Injectable()
export class ApiKeyGuard implements CanActivate {
  constructor(private readonly config: ConfigService<Env, true>) {}

  canActivate(context: ExecutionContext): boolean {
    const request = context.switchToHttp().getRequest<Request>();

    if (request.header('x-api-key') !== this.config.get('API_KEY', { infer: true })) {
      throw new UnauthorizedException('Неправильний або відсутній x-api-key');
    }
    return true;
  }
}
