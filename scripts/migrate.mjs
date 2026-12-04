import { readFile } from "node:fs/promises";
import { fileURLToPath } from "node:url";
import { dirname, resolve } from "node:path";
import { neon } from "@neondatabase/serverless";

const connectionString = process.env.DATABASE_URL;
if (!connectionString) {
  throw new Error("Set DATABASE_URL before running the migration.");
}

const directory = dirname(fileURLToPath(import.meta.url));
const schema = await readFile(resolve(directory, "../database/schema.sql"), "utf8");
const sql = neon(connectionString);
await sql.query(schema);
console.log("Database schema is ready.");
