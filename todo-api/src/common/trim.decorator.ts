import { Transform } from 'class-transformer';

// Прибирає пробіли на початку та в кінці, тому рядок "   " стає порожнім
// і не проходить перевірку @IsNotEmpty().
export const Trim = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim() : value,
  );
