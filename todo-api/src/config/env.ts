import { z } from 'zod';

// Схема змінних середовища. Якщо щось не так, сервер не запуститься.
const envSchema = z.object({
  DATABASE_URL: z
    .string()
    .regex(/^postgres(ql)?:\/\//, 'має починатися з postgresql://'),
  PORT: z.coerce.number().int().min(1).max(65535).default(3000),
  API_KEY: z.string().min(8, 'має містити щонайменше 8 символів'),
});

export type Env = z.infer<typeof envSchema>;

// Цю функцію викликає ConfigModule під час запуску (див. app.module.ts).
export function validateEnv(rawEnv: Record<string, unknown>): Env {
  const result = envSchema.safeParse(rawEnv);

  if (!result.success) {
    const problems = result.error.issues
      .map((issue) => `  - ${issue.path.join('.')}: ${issue.message}`)
      .join('\n');
    throw new Error(
      `Помилка у файлі .env (зразок - .env.example):\n${problems}`,
    );
  }

  return result.data;
}
