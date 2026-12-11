import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";

const dataDir = process.env.PGLITE_DATA_DIR || "./pgdata";
const port = Number(process.env.PGLITE_PORT || 5432);

const pg = await PGlite.create({ dataDir });
const server = new PGLiteSocketServer({
  db: pg,
  host: "127.0.0.1",
  port,
  maxConnections: 10,
});
await server.start();
console.log(
  `PGlite (PostgreSQL) listening on ${server.getServerConn()}, dataDir=${dataDir}`,
);

const shutdown = async () => {
  await server.stop();
  await pg.close();
  process.exit(0);
};
process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
