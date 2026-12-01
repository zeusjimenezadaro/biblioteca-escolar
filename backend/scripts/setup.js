// Instalador (npm run setup): crea la base y las tablas, y carga datos de demostración.
// Se puede repetir sin problema: no borra nada ni duplica los datos.
import mysql from "mysql2/promise";
import { readFile } from "node:fs/promises";
import { databaseConfig } from "../src/config/database.js";
import { hashPassword } from "../src/security/password.js";
import { recalculateStock } from "../src/repositories/books.repository.js";
import { demoBooks } from "./data/demo-books.js";
import { demoUsers } from "./data/demo-users.js";

// 1. Crea la base si no existe (en la nube suele venir creada y puede no haber permiso).
async function createDatabase() {
  const { database, ...serverConfig } = databaseConfig;
  const server = await mysql.createConnection(serverConfig);
  try {
    await server.query(
      `CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
    );
  } catch (error) {
    console.log(`Aviso: no se pudo crear la base «${database}» (${error.code}). Se usa la existente.`);
  } finally {
    await server.end();
  }
}

// 2. Crea las tablas ejecutando cada instrucción de schema.sql.
async function createTables(db) {
  const sql = await readFile(new URL("../database/schema.sql", import.meta.url), "utf8");
  const statements = sql
    .replace(/--.*$/gm, "")
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean);
  for (const statement of statements) await db.query(statement);
  console.log(`Tablas listas (${statements.length}).`);
}

// 3. Usuarios de demostración (solo los que todavía no existen).
async function seedUsers(db) {
  for (const user of demoUsers) {
    const [rows] = await db.execute("SELECT id FROM users WHERE email = ?", [user.email]);
    if (rows.length) continue;
    await db.execute("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)", [
      user.name,
      user.email,
      await hashPassword(user.password),
      user.role,
    ]);
  }
  console.log("Usuarios de demostración listos.");
}

// 4. Libros de ejemplo: agrega los que faltan (busca por título y autor).
async function seedBooks(db) {
  let added = 0;
  for (const [title, author, category, year, copies, description] of demoBooks) {
    const [rows] = await db.execute("SELECT id FROM books WHERE title = ? AND author = ?", [title, author]);
    if (rows.length) continue;
    await db.execute(
      "INSERT INTO books (title, author, category, year, total_copies, available_copies, description) VALUES (?, ?, ?, ?, ?, ?, ?)",
      [title, author, category, year, copies, copies, description],
    );
    added++;
  }
  console.log(`Catálogo listo: ${added} libro(s) nuevo(s) de ${demoBooks.length}.`);
}

// Muestra las cuentas para poder probar la app.
function printAccounts() {
  console.log("\nBase de datos preparada. Cuentas de prueba:");
  for (const user of demoUsers) console.log(`  ${user.role.padEnd(14)} ${user.email} / ${user.password}`);
}

await createDatabase();
const db = await mysql.createConnection(databaseConfig);
try {
  await createTables(db);
  await seedUsers(db);
  await seedBooks(db);
  await recalculateStock(db); // 5. Disponibles = total − pedidos pendientes − ejemplares prestados.
  console.log("Stock recalculado según los préstamos activos.");
  printAccounts();
} finally {
  await db.end();
}
