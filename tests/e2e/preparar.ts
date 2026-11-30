import "dotenv/config";
import { createConnection } from "mariadb";

// Antes de cada pasada: vacía el registro de envíos para no topar con el límite de 5 por hora.
export default async function preparar() {
  const u = new URL(process.env.DATABASE_URL!);
  const c = await createConnection({
    host: u.hostname,
    port: Number(u.port || 3306),
    user: decodeURIComponent(u.username),
    password: decodeURIComponent(u.password),
    database: u.pathname.slice(1),
  });
  await c.query("DELETE FROM Envio");
  await c.end();
}
