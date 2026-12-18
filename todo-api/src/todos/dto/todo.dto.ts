import { ApiProperty } from '@nestjs/swagger';

// Опис відповідей для Swagger.
export class TodoDto {
  @ApiProperty() id!: number;
  @ApiProperty() text!: string;
  @ApiProperty() done!: boolean;
  @ApiProperty() listId!: number;
  @ApiProperty() createdAt!: Date;
  @ApiProperty() updatedAt!: Date;
}

export class TodosPageDto {
  @ApiProperty({ type: [TodoDto] }) data!: TodoDto[];
  @ApiProperty({ description: 'Скільки задач усього, а не лише на сторінці' })
  total!: number;
  @ApiProperty() page!: number;
  @ApiProperty() limit!: number;
}
