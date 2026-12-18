import { ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsBoolean,
  IsNotEmpty,
  IsString,
  MaxLength,
  ValidateIf,
} from 'class-validator';
import { Trim } from '../../common/trim.decorator';

// Обидва поля необов'язкові: можна надіслати лише те, що змінюється.
// ValidateIf перевіряє поле, тільки якщо його передали.
export class UpdateTodoDto {
  @ApiPropertyOptional({ example: 'Новий текст', maxLength: 200 })
  @ValidateIf((dto: UpdateTodoDto) => dto.text !== undefined)
  @Trim()
  @IsString()
  @IsNotEmpty()
  @MaxLength(200)
  text?: string;

  @ApiPropertyOptional({ example: true })
  @ValidateIf((dto: UpdateTodoDto) => dto.done !== undefined)
  @IsBoolean()
  done?: boolean;
}
