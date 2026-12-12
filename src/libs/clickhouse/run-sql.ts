import { ClickHouseClient } from "@clickhouse/client";
import { existsSync } from "node:fs";
import { readFile } from "node:fs/promises";
import path from "node:path";

export const runSQL = async (
  client: ClickHouseClient,
  path: string,
  replacements: Record<string, string> = {},
) => {
  let exists = existsSync(path);

  if (!exists) {
    throw new Error(`SQL File not found at ${path}.`);
  }

  let sql = await readFile(path, "utf-8");

  for (const [k, v] of Object.entries(replacements)) {
    sql = sql.replaceAll(`{{${k}}}`, v.replaceAll("'", "\\'"));
  }

  const sttmts = sql
    .split(/;\s*$/m)
    .map((statement) => statement.replace(/^\s*--.*$/gm, "").trim())
    .filter(Boolean);

  for (const sttmt of sttmts) {
    const startTime = performance.now();
    await client.command({ query: sttmt });
    const firstline = sttmt.split("\n")[0].slice(0, 70);

    console.log(`✔️ ${firstline}... (${Math.round(performance.now() - startTime)} ms)`);
  }
};

export const sqlpath = (filename: string) =>
  path.join(import.meta.dirname, "..", "..", "db", filename);
