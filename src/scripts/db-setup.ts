import path from "node:path";
import { createAdminClient } from "../libs/clickhouse/client";
import { runSQL, sqlpath } from "../libs/clickhouse/run-sql";

const agentPassword = process.env.CLICKHOUSE_AGENT_PASSWORD;

if (!agentPassword) {
  throw new Error("Need an agent password on .env");
}

const client = createAdminClient();

await runSQL(client, sqlpath("setup-tables.sql"));

await runSQL(client, sqlpath("setup-users.sql"), {
  AGENT_PASSWORD: agentPassword,
});
