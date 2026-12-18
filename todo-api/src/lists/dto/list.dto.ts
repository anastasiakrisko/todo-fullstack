import { ApiProperty } from '@nestjs/swagger';

// Опис відповіді для Swagger.
export class ListDto {
  @ApiProperty() id!: number;
  @ApiProperty() name!: string;
  @ApiProperty() createdAt!: Date;
}
