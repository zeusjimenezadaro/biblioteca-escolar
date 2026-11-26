// Instalador (npm run setup): crea la base y las tablas, y carga datos de demostración.
// Se puede repetir sin problema: no borra nada ni duplica los datos.
import mysql from "mysql2/promise";
import { readFile } from "node:fs/promises";
import { databaseConfig } from "../src/config/database.js";
import { hashPassword } from "../src/security/password.js";
import { recalculateStock } from "../src/repositories/books.repository.js";

const { database, ...serverConfig } = databaseConfig;

// Usuarios de prueba: uno por cada rol.
const demoUsers = [
  { name: "Ana Administradora", email: "admin@biblioteca.local", password: "Admin2026", role: "admin" },
  { name: "Bruno Bibliotecario", email: "bibliotecario@biblioteca.local", password: "Biblio2026", role: "bibliotecario" },
  { name: "Zeus Jimenez Adaro", email: "alumno@biblioteca.local", password: "Alumno2026", role: "alumno" },
];

// Libros de ejemplo para el catálogo.
const demoBooks = [
  ["Cien años de soledad", "Gabriel García Márquez", "Novela", 1967, 3, "La historia de la familia Buendía en el pueblo de Macondo."],
  ["El principito", "Antoine de Saint-Exupéry", "Novela", 1943, 4, "Un piloto perdido en el desierto conoce a un pequeño príncipe."],
  ["Martín Fierro", "José Hernández", "Clásicos", 1872, 3, "Poema gauchesco fundamental de la literatura argentina."],
  ["Ficciones", "Jorge Luis Borges", "Cuentos", 1944, 2, "Cuentos sobre laberintos, bibliotecas infinitas y espejos."],
  ["Rayuela", "Julio Cortázar", "Novela", 1963, 2, "Una novela que se puede leer en más de un orden."],
  ["El túnel", "Ernesto Sabato", "Novela", 1948, 2, "La confesión del pintor Juan Pablo Castel."],
  ["Don Quijote de la Mancha", "Miguel de Cervantes", "Clásicos", 1605, 2, "Las aventuras de un hidalgo que se cree caballero andante."],
  ["1984", "George Orwell", "Ciencia ficción", 1949, 3, "Una sociedad vigilada por el Gran Hermano."],
  ["Fahrenheit 451", "Ray Bradbury", "Ciencia ficción", 1953, 2, "Un futuro donde los bomberos queman libros."],
  ["Breve historia del tiempo", "Stephen Hawking", "Ciencia", 1988, 2, "Del Big Bang a los agujeros negros, explicado para todos."],
  ["Código limpio", "Robert C. Martin", "Informática", 2008, 2, "Buenas prácticas para escribir código legible y mantenible."],
  ["Introducción a los algoritmos", "Thomas H. Cormen", "Informática", 1990, 1, "Referencia clásica sobre algoritmos y estructuras de datos."],
  // Novela
  ["Crónica de una muerte anunciada", "Gabriel García Márquez", "Novela", 1981, 3, "Todo el pueblo sabía que iban a matar a Santiago Nasar."],
  ["El amor en los tiempos del cólera", "Gabriel García Márquez", "Novela", 1985, 2, "Un amor que espera más de cincuenta años."],
  ["La casa de los espíritus", "Isabel Allende", "Novela", 1982, 2, "Cuatro generaciones de la familia Trueba."],
  ["Pedro Páramo", "Juan Rulfo", "Novela", 1955, 2, "Juan Preciado viaja a Comala a buscar a su padre."],
  ["El señor presidente", "Miguel Ángel Asturias", "Novela", 1946, 1, "Retrato de una dictadura latinoamericana."],
  ["Sobre héroes y tumbas", "Ernesto Sabato", "Novela", 1961, 2, "Martín y Alejandra en la Buenos Aires de los años cincuenta."],
  ["Los siete locos", "Roberto Arlt", "Novela", 1929, 2, "Erdosain y una sociedad secreta en Buenos Aires."],
  ["El juguete rabioso", "Roberto Arlt", "Novela", 1926, 1, "Las aventuras de Silvio Astier en los suburbios porteños."],
  ["Orgullo y prejuicio", "Jane Austen", "Novela", 1813, 2, "Elizabeth Bennet y el señor Darcy."],
  ["Crimen y castigo", "Fiódor Dostoievski", "Novela", 1866, 2, "La culpa de Raskólnikov después de un crimen."],
  ["El gran Gatsby", "F. Scott Fitzgerald", "Novela", 1925, 2, "Fiestas, lujo y un amor imposible en los años veinte."],
  ["Matar a un ruiseñor", "Harper Lee", "Novela", 1960, 3, "Un juicio injusto visto por los ojos de una niña."],
  ["El viejo y el mar", "Ernest Hemingway", "Novela", 1952, 2, "Un pescador y su lucha contra un pez gigante."],
  ["La metamorfosis", "Franz Kafka", "Novela", 1915, 3, "Gregorio Samsa despierta convertido en un insecto."],
  ["El extranjero", "Albert Camus", "Novela", 1942, 1, "Meursault y la indiferencia ante el mundo."],
  // Cuentos
  ["El Aleph", "Jorge Luis Borges", "Cuentos", 1949, 2, "Un punto que contiene todos los puntos del universo."],
  ["Bestiario", "Julio Cortázar", "Cuentos", 1951, 2, "Lo fantástico aparece en la vida cotidiana."],
  ["Cuentos de la selva", "Horacio Quiroga", "Cuentos", 1918, 4, "Animales de la selva misionera y sus aventuras."],
  ["Cuentos de amor de locura y de muerte", "Horacio Quiroga", "Cuentos", 1917, 2, "Incluye «El almohadón de plumas» y «La gallina degollada»."],
  ["El llano en llamas", "Juan Rulfo", "Cuentos", 1953, 1, "Relatos del campo mexicano después de la revolución."],
  ["Cuentos completos", "Edgar Allan Poe", "Cuentos", 1845, 2, "Terror y misterio: «El gato negro», «El corazón delator»."],
  ["Final del juego", "Julio Cortázar", "Cuentos", 1956, 1, "Incluye «Continuidad de los parques» y «Axolotl»."],
  // Clásicos
  ["La Odisea", "Homero", "Clásicos", null, 2, "El largo regreso de Ulises a Ítaca."],
  ["Hamlet", "William Shakespeare", "Clásicos", 1603, 2, "El príncipe de Dinamarca busca vengar a su padre."],
  ["Romeo y Julieta", "William Shakespeare", "Clásicos", 1597, 3, "Dos jóvenes enamorados de familias enemigas."],
  ["Facundo", "Domingo F. Sarmiento", "Clásicos", 1845, 2, "Civilización y barbarie en la Argentina del siglo XIX."],
  ["La Divina Comedia", "Dante Alighieri", "Clásicos", 1321, 1, "Un viaje por el Infierno, el Purgatorio y el Paraíso."],
  ["Frankenstein", "Mary Shelley", "Clásicos", 1818, 2, "Un científico da vida a una criatura y la abandona."],
  ["Drácula", "Bram Stoker", "Clásicos", 1897, 2, "El conde que viaja de Transilvania a Londres."],
  // Ciencia ficción
  ["Un mundo feliz", "Aldous Huxley", "Ciencia ficción", 1932, 2, "Una sociedad perfecta donde todo está controlado."],
  ["Yo, robot", "Isaac Asimov", "Ciencia ficción", 1950, 2, "Las tres leyes de la robótica puestas a prueba."],
  ["Fundación", "Isaac Asimov", "Ciencia ficción", 1951, 1, "Un plan para salvar a la humanidad de la caída del imperio."],
  ["Dune", "Frank Herbert", "Ciencia ficción", 1965, 2, "Paul Atreides en el planeta desértico Arrakis."],
  ["Crónicas marcianas", "Ray Bradbury", "Ciencia ficción", 1950, 2, "La llegada de los humanos a Marte."],
  ["La invención de Morel", "Adolfo Bioy Casares", "Ciencia ficción", 1940, 1, "Un fugitivo en una isla con habitantes misteriosos."],
  ["El Eternauta", "Héctor G. Oesterheld", "Ciencia ficción", 1957, 3, "Una nevada mortal cae sobre Buenos Aires."],
  ["La guerra de los mundos", "H. G. Wells", "Ciencia ficción", 1898, 1, "Los marcianos invaden la Tierra."],
  // Fantasía
  ["El hobbit", "J. R. R. Tolkien", "Fantasía", 1937, 3, "Bilbo Bolsón parte en una aventura con trece enanos."],
  ["El señor de los anillos", "J. R. R. Tolkien", "Fantasía", 1954, 2, "La misión de destruir el Anillo Único."],
  ["Harry Potter y la piedra filosofal", "J. K. Rowling", "Fantasía", 1997, 4, "Un chico descubre que es mago."],
  ["Las crónicas de Narnia", "C. S. Lewis", "Fantasía", 1950, 2, "Cuatro hermanos entran a un mundo mágico por un ropero."],
  ["La historia interminable", "Michael Ende", "Fantasía", 1979, 2, "Bastián lee un libro que lo lleva a Fantasía."],
  ["Alicia en el país de las maravillas", "Lewis Carroll", "Fantasía", 1865, 2, "Alicia cae por la madriguera de un conejo."],
  // Misterio
  ["Asesinato en el Orient Express", "Agatha Christie", "Misterio", 1934, 2, "Hércules Poirot resuelve un crimen en un tren."],
  ["Diez negritos", "Agatha Christie", "Misterio", 1939, 1, "Diez invitados en una isla, uno a uno desaparecen."],
  ["El sabueso de los Baskerville", "Arthur Conan Doyle", "Misterio", 1902, 2, "Sherlock Holmes y la leyenda de un perro infernal."],
  ["El nombre de la rosa", "Umberto Eco", "Misterio", 1980, 1, "Crímenes en una abadía medieval."],
  ["Los crímenes de Oxford", "Guillermo Martínez", "Misterio", 2003, 2, "Asesinatos anunciados con símbolos matemáticos."],
  // Juvenil
  ["Diario de Ana Frank", "Ana Frank", "Juvenil", 1947, 3, "El diario de una chica escondida durante la guerra."],
  ["Los juegos del hambre", "Suzanne Collins", "Juvenil", 2008, 3, "Katniss Everdeen lucha por sobrevivir."],
  ["Bajo la misma estrella", "John Green", "Juvenil", 2012, 2, "Hazel y Gus, una historia de amor y humor."],
  ["Maravilla", "R. J. Palacio", "Juvenil", 2012, 2, "Auggie empieza la escuela por primera vez."],
  ["Corazón", "Edmondo De Amicis", "Juvenil", 1886, 2, "El diario de un año escolar en Turín."],
  // Poesía
  ["Veinte poemas de amor y una canción desesperada", "Pablo Neruda", "Poesía", 1924, 2, "Los poemas de amor más leídos en español."],
  ["Antología poética", "Alfonsina Storni", "Poesía", 1938, 1, "Una selección de la poeta argentina."],
  ["Platero y yo", "Juan Ramón Jiménez", "Poesía", 1914, 2, "Un poeta y su burrito recorren Moguer."],
  ["Poemas", "Alejandra Pizarnik", "Poesía", 1982, 1, "Antología de la poeta argentina."],
  // Historia
  ["Sapiens: de animales a dioses", "Yuval Noah Harari", "Historia", 2011, 2, "Breve historia de la humanidad."],
  ["Historia de la Argentina", "Félix Luna", "Historia", 1994, 2, "La historia argentina contada de forma accesible."],
  ["Las venas abiertas de América Latina", "Eduardo Galeano", "Historia", 1971, 2, "Cinco siglos de saqueo del continente."],
  // Ciencia
  ["Cosmos", "Carl Sagan", "Ciencia", 1980, 2, "Un viaje por el universo y la historia de la ciencia."],
  ["El origen de las especies", "Charles Darwin", "Ciencia", 1859, 1, "La teoría de la evolución por selección natural."],
  ["El gen egoísta", "Richard Dawkins", "Ciencia", 1976, 1, "La evolución vista desde los genes."],
  ["Física de lo imposible", "Michio Kaku", "Ciencia", 2008, 2, "Teletransportación, viajes en el tiempo y más."],
  // Informática
  ["El programador pragmático", "Andrew Hunt y David Thomas", "Informática", 1999, 2, "Consejos para ser un mejor programador."],
  ["Patrones de diseño", "Erich Gamma y otros", "Informática", 1994, 1, "Soluciones reutilizables para el diseño de software."],
  ["Aprende JavaScript", "Marijn Haverbeke", "Informática", 2011, 3, "Programación desde cero con JavaScript."],
  ["Python para todos", "Charles Severance", "Informática", 2016, 3, "Introducción a la programación con Python."],
  ["Redes de computadoras", "Andrew S. Tanenbaum", "Informática", 1981, 1, "Cómo funcionan internet y las redes."],
  // Matemática y filosofía
  ["El hombre que calculaba", "Malba Tahan", "Matemática", 1938, 3, "Problemas matemáticos en forma de aventuras."],
  ["El diablo de los números", "Hans Magnus Enzensberger", "Matemática", 1997, 2, "Un diablo enseña matemática en sueños."],
  ["El mundo de Sofía", "Jostein Gaarder", "Filosofía", 1991, 2, "Una novela sobre la historia de la filosofía."],
  ["El arte de la guerra", "Sun Tzu", "Filosofía", null, 1, "Estrategia antigua aplicada a cualquier desafío."],
];

// 1. Crear la base si no existe (en la nube suele venir creada y puede no haber permiso).
const server = await mysql.createConnection(serverConfig);
try {
  await server.query(`CREATE DATABASE IF NOT EXISTS \`${database}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`);
} catch (error) {
  console.log(`Aviso: no se pudo crear la base «${database}» (${error.code}). Se usa la existente.`);
}
await server.end();

const db = await mysql.createConnection({ ...databaseConfig, multipleStatements: false });
try {
  // 2. Crear las tablas ejecutando cada instrucción de schema.sql.
  const sql = await readFile(new URL("../database/schema.sql", import.meta.url), "utf8");
  const statements = sql
    .replace(/--.*$/gm, "") // Quita los comentarios.
    .split(";")
    .map((s) => s.trim())
    .filter(Boolean);
  for (const statement of statements) await db.query(statement);
  console.log(`Tablas listas (${statements.length}).`);

  // 3. Usuarios de demostración (solo si todavía no existen).
  for (const u of demoUsers) {
    const [rows] = await db.execute("SELECT id FROM users WHERE email = ?", [u.email]);
    if (!rows.length) {
      await db.execute("INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)", [
        u.name,
        u.email,
        await hashPassword(u.password),
        u.role,
      ]);
    }
  }
  console.log("Usuarios de demostración listos.");

  // 4. Libros de ejemplo: agrega los que todavía no están (busca por título y autor).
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

  // 5. Stock: disponibles = total - pedidos pendientes - ejemplares prestados.
  await recalculateStock(db);
  console.log("Stock recalculado según los préstamos activos.");

  console.log("\nBase de datos preparada. Cuentas de prueba:");
  for (const u of demoUsers) console.log(`  ${u.role.padEnd(14)} ${u.email} / ${u.password}`);
} finally {
  await db.end();
}
