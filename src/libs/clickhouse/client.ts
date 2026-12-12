import { ClickHouseClient, createClient } from "@clickhouse/client";

let agentClient: ClickHouseClient | undefined;

export const getAgentClient = () => {
  agentClient ??= createClient({
    url: process.env.CLICKHOUSE_URL ?? "http://localhost:8123",
    username: process.env.CLICKHOUSE_AGENT_USER,
    password: process.env.CLICKHOUSE_AGENT_PASSWORD,
    database: process.env.CLICKHOUSE_DATABASE,
  });

  return agentClient;
};

export const createAdminClient = () =>
  createClient({
    url: process.env.CLICKHOUSE_URL ?? "http://localhost:8123",
    username: process.env.CLICKHOUSE_USER,
    password: process.env.CLICKHOUSE_PASSWORD,
    database: process.env.CLICKHOUSE_DATABASE,
  });
