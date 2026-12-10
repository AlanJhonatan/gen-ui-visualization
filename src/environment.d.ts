export {};

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      CLICKHOUSE_URL: string;
      CLICKHOUSE_USER: string;
      CLICKHOUSE_PASSWORD: string;
    }
  }
}
