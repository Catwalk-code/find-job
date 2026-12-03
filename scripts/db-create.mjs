import { readFileSync } from 'node:fs';
import pg from 'pg';

const url = process.env.DATABASE_URL;
if (!url) throw new Error('DATABASE_URL не задан (.env)');

const target = new URL(url);
const dbName = target.pathname.slice(1);
const adminUrl = `${target.protocol}//${target.username}:${target.password}@${target.hostname}:${target.port || 5432}/postgres`;

const sql = readFileSync(new URL('../db/create.sql', import.meta.url), 'utf8');

const statements = sql
  .split(';')
  .map((s) => s.trim())
  .filter(Boolean);

const client = new pg.Client({ connectionString: adminUrl });
await client.connect();
try {
  for (const stmt of statements) {
    try {
      await client.query(stmt);
      console.log(`Выполнено: ${stmt.replace(/\s+/g, ' ')}`);
    } catch (e) {
      if (e.code === '42P04') {
        console.log(`База данных "${dbName}" уже существует — пропускаем.`);
      } else {
        throw e;
      }
    }
  }
} finally {
  await client.end();
}
console.log('Скрипт db/create.sql выполнен.');
