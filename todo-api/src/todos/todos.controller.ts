import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiQuery,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { ApiKeyGuard } from '../common/api-key.guard';
import {
  ApiPagination,
  Pagination,
  PaginationParams,
} from '../common/pagination.decorator';
import { CreateTodoDto } from './dto/create-todo.dto';
import { TodoDto, TodosPageDto } from './dto/todo.dto';
import { UpdateTodoDto } from './dto/update-todo.dto';
import { TodosService } from './todos.service';

// Контролер лише приймає запити й передає їх у TodosService.
@ApiTags('todos')
@Controller('todos')
export class TodosController {
  constructor(private readonly todosService: TodosService) {}

  @Get()
  @ApiPagination()
  @ApiQuery({ name: 'listId', required: false, type: Number })
  @ApiOkResponse({ type: TodosPageDto })
  findAll(
    @Pagination() pagination: PaginationParams,
    @Query('listId', new ParseIntPipe({ optional: true })) listId?: number,
  ) {
    return this.todosService.findAll(pagination, listId);
  }

  @Get(':id')
  @ApiOkResponse({ type: TodoDto })
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.todosService.findOne(id);
  }

  @Post()
  @UseGuards(ApiKeyGuard)
  @ApiSecurity('api-key')
  @ApiCreatedResponse({ type: TodoDto })
  create(@Body() dto: CreateTodoDto) {
    return this.todosService.create(dto);
  }

  @Patch(':id')
  @UseGuards(ApiKeyGuard)
  @ApiSecurity('api-key')
  @ApiOkResponse({ type: TodoDto })
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateTodoDto) {
    return this.todosService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @UseGuards(ApiKeyGuard)
  @ApiSecurity('api-key')
  @ApiNoContentResponse()
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.todosService.remove(id);
  }
}
