import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  ParseIntPipe,
  Post,
  UseGuards,
} from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import { ApiKeyGuard } from '../common/api-key.guard';
import { CreateListDto } from './dto/create-list.dto';
import { ListDto } from './dto/list.dto';
import { ListsService } from './lists.service';

@ApiTags('lists')
@Controller('lists')
export class ListsController {
  constructor(private readonly listsService: ListsService) {}

  @Get()
  @ApiOkResponse({ type: [ListDto] })
  findAll() {
    return this.listsService.findAll();
  }

  @Post()
  @UseGuards(ApiKeyGuard)
  @ApiSecurity('api-key')
  @ApiCreatedResponse({ type: ListDto })
  create(@Body() dto: CreateListDto) {
    return this.listsService.create(dto);
  }

  @Delete(':id')
  @HttpCode(204)
  @UseGuards(ApiKeyGuard)
  @ApiSecurity('api-key')
  @ApiNoContentResponse()
  remove(@Param('id', ParseIntPipe) id: number) {
    return this.listsService.remove(id);
  }
}
