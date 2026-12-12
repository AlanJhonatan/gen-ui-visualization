export { };

declare global {
  namespace NodeJS {
    interface ProcessEnv {
      CLICKHOUSE_URL: string;
      CLICKHOUSE_USER: string;
      CLICKHOUSE_PASSWORD: string;
      CLICKHOUSE_DATABASE: string;
      CLICKHOUSE_AGENT_USER: string;
      CLICKHOUSE_AGENT_PASSWORD: string;
    }
  }
}
