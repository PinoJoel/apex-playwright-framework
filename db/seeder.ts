import fs from 'node:fs';
import path from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export const DB_PATH = path.resolve(__dirname, 'apex_qa.sqlite');

export function seedDatabase(): void {
  const schemaSql = fs.readFileSync(path.resolve(__dirname, 'schema.sql'), 'utf-8');
  const seedSql = fs.readFileSync(path.resolve(__dirname, 'seed.sql'), 'utf-8');

  const db = new DatabaseSync(DB_PATH);
  db.exec(schemaSql);
  db.exec(seedSql);
  db.close();
}

if (require.main === module) {
  seedDatabase();
  console.log(`SQL seed completed: ${DB_PATH}`);
}
