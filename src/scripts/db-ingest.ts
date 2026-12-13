import { createReadStream, existsSync } from "node:fs";
import Stream from "node:stream";
import { pipeline } from "node:stream/promises";
import path from "path";
import { parser } from "stream-json";
import streamObject from "stream-json/streamers/stream-object.js";
import { configs } from "../configs/scripts";
import { createAdminClient } from "../libs/clickhouse/client";
import { runSQL, sqlpath } from "../libs/clickhouse/run-sql";
import { printTableStats } from "../libs/clickhouse/table-stats";

const BATCH_SIZE = configs.dataset.batchsize;

const filePath = path.join(import.meta.dirname, "..", "..", "data", "games.json");
const hasFile = existsSync(filePath);

if (!hasFile) {
  throw new Error(`JSON file at ${filePath} not exists. ❌`);
}

console.log("✔️ JSON import file found.");

const client = createAdminClient();
console.log("🤔 Truncating table");

await client.command({ query: "TRUNCATE TABLE IF EXISTS steam.games_raw" });

type RawRow = { app_id: number; raw: string };

const startedAt = performance.now();
let count = 0;

const rs = createReadStream(filePath, { encoding: "utf-8" });

const dumpBatch = async (rows: Array<RawRow>) => {
  await client.insert({
    table: "steam.games_raw",
    values: rows,
    format: "JSONEachRow",
  });

  count += rows.length;
  const secs = (performance.now() - startedAt) / 1000;

  process.stdout.write(
    `\r  📦 ${count.toLocaleString("en-US")} games (${Math.round(count / secs)}/s)`,
  );
};

async function processBatch(duplex: Stream.Duplex) {
  let batch: Array<RawRow> = [];

  for await (const { k, v } of duplex) {
    batch.push({ app_id: k, raw: v });

    if (batch.length === BATCH_SIZE) {
      await dumpBatch(batch);
      batch.length = 0;
    }
  }

  if (batch.length) await dumpBatch(batch);
  batch.length = 0;
}

await pipeline(rs, parser.asStream(), streamObject.asStream(), processBatch);

// \r makes rewrites in the same line
console.log(
  `\r  ✔ ${count.toLocaleString("en-US")} games in ${((performance.now() - startedAt) / 1000).toFixed(1)} s`,
);

console.log("☝️ Setting up SQL Transformers");
await runSQL(client, sqlpath("setup-transformers.sql"));

console.log("☝️ Setting up tables for JOINS");
await runSQL(client, sqlpath("setup-table-relations.sql"));

await printTableStats(client);
await client.close();

console.log("✔ Ingest finished. Next step: npm test");
