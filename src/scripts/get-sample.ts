import { createReadStream, existsSync } from "node:fs";
import Stream from "node:stream";
import { pipeline } from "node:stream/promises";
import path from "path";
import { parser } from "stream-json";
import streamObject from "stream-json/streamers/stream-object.js";
import { configs } from "../configs/scripts";

const BATCH_SIZE = configs.dataset.batchsize;

const filePath = path.join(import.meta.dirname, "..", "..", "data", "games.json");
const hasFile = existsSync(filePath);

if (!hasFile) {
  throw new Error(`JSON file at ${filePath} not exists. ❌`);
}

console.log("JSON file found. ✅");

const rs = createReadStream(filePath, { encoding: "utf-8" });

type GameType = {
  appId: string;
  appInfo: {};
};

async function dumpBatch(batch: Array<GameType>) {
  console.log("dumping:", batch.length);
  // batch = []
  batch.length = 0;
}

async function processBatch(duplex: Stream.Duplex) {
  let count = 0;
  let batch: Array<GameType> = [];

  for await (const { k, v } of duplex) {
    count += 1;
    batch.push({ appId: k, appInfo: v });

    if (batch.length === BATCH_SIZE) await dumpBatch(batch);
  }

  if (batch.length) await dumpBatch(batch);

  console.log("completed with:", count);
}

await pipeline(rs, parser.asStream(), streamObject.asStream(), processBatch);

process.exit(0);
