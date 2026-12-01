# Biblioteca Escolar

Trabajo integrador de Zeus Jimenez Adaro (Escuela Técnica N.º 5).

Es una app para el celular que sirve para manejar la biblioteca de la escuela. Los alumnos ven qué libros hay y piden préstamos, el bibliotecario carga libros y aprueba los pedidos, y el administrador maneja los usuarios.

Está hecha con React Native (Expo) del lado del celular y Node.js con Express y MySQL del lado del servidor.

## Entregables

- **APK para Android:** [apk/BibliotecaEscolar.apk](apk/BibliotecaEscolar.apk)
- **Manual de usuario:** [docs/MANUAL_DE_USUARIO.md](docs/MANUAL_DE_USUARIO.md)
- **Guía de instalación:** [docs/GUIA_DE_INSTALACION.md](docs/GUIA_DE_INSTALACION.md)
- **Documentación de la API:** [backend/README.md](backend/README.md)
- **Videos:** [alumno](video/1-alumno.mp4), [bibliotecario](video/2-bibliotecario.mp4) y [administrador](video/3-administrador.mp4)

La API está publicada en https://biblioteca-escolar-api.vercel.app, así que la APK funciona sin instalar nada más.

## Cuentas para probar

| Rol | Correo | Contraseña |
|---|---|---|
| Administrador | admin@biblioteca.local | Admin2026 |
| Bibliotecario | bibliotecario@biblioteca.local | Biblio2026 |
| Alumno | alumno@biblioteca.local | Alumno2026 |

También se puede crear una cuenta nueva o entrar con Google, GitHub o Discord.

## Qué hace la app

- Registro e inicio de sesión con correo, o con Google, GitHub y Discord.
- La sesión queda guardada, así que no hay que loguearse cada vez que se abre la app.
- Tres roles, y cada uno ve pantallas distintas:
  - **Alumno:** ve el catálogo, pide libros (hasta 3) y cancela sus pedidos.
  - **Bibliotecario:** agrega, edita y borra libros, y aprueba, rechaza o marca como devueltos los préstamos.
  - **Administrador:** lo mismo que el bibliotecario, y además cambia roles y activa, desactiva o borra cuentas.
- Buscador y filtro por categoría en el catálogo.
- Modo claro y oscuro.
- Se adapta a celulares y tablets, en vertical y en horizontal.

La API usa tokens JWT (de acceso y de renovación) y revisa el rol en cada pedido, así que no alcanza con esconder botones en la app.

## Cómo correrlo

Hace falta Node.js y MySQL (yo usé el de XAMPP).

Backend:

```bash
cd backend
npm install
npm run setup
npm start
```

`npm run setup` crea la base de datos, las tablas y carga los libros y las cuentas de prueba.

Frontend, en otra terminal:

```bash
cd frontend
npm install
npx expo start
```

Después se escanea el código QR con la app Expo Go en el celular.

Lo de las variables de entorno y cómo generar la APK está explicado paso a paso en la [guía de instalación](docs/GUIA_DE_INSTALACION.md).
