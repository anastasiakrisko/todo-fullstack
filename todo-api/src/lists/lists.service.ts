import { Cache, CACHE_MANAGER } from '@nestjs/cache-manager';
import { Inject, Injectable } from '@nestjs/common';
import { EventsGateway } from '../events/events.gateway';
import { PrismaService } from '../prisma/prisma.service';
import { CreateListDto } from './dto/create-list.dto';

@Injectable()
export class ListsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly events: EventsGateway,
    @Inject(CACHE_MANAGER) private readonly cache: Cache,
  ) {}

  findAll() {
    return this.prisma.list.findMany({ orderBy: { id: 'asc' } });
  }

  async create(dto: CreateListDto) {
    const list = await this.prisma.list.create({ data: dto });
    this.events.listChanged();
    return list;
  }

  async remove(id: number) {
    await this.prisma.list.delete({ where: { id } });
    // Разом зі списком база видалила його задачі, тож кеш задач уже неактуальний.
    await this.cache.clear();
    this.events.listChanged();
  }
}
