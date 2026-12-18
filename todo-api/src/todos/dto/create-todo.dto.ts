import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsNotEmpty, IsString, MaxLength, Min } from 'class-validator';
import { Trim } from '../../common/trim.decorator';

export class CreateTodoDto {
  @ApiProperty({ example: 'Зробити домашнє завдання', maxLength: 200 })
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  text!: string;

  @ApiProperty({ example: 1, description: 'id списку, до якого додається задача' })
  @IsInt()
  @Min(1)
  listId!: number;
}
