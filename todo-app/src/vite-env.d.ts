// Підказує TypeScript, які змінні є у файлі .env
interface ImportMetaEnv {
  readonly VITE_API_URL: string
  readonly VITE_API_KEY: string
}
