# Online Store Node.js

Aplicación de aprendizaje full-stack con dos servidores Node.js: un panel administrativo y una tienda renderizada en el servidor con Pug. El proyecto practica Express, MongoDB/Mongoose, sesiones, autenticación administrativa y Docker.

## Estructura

```text
Backend/src/     Panel administrativo, productos, pedidos y sesiones
Frontend/src/    Catálogo y carrito de la tienda
docker-compose.yml
.env.example
```

## Tecnologías

- Node.js y Express
- Pug
- MongoDB y Mongoose
- `express-session` y `connect-mongo`
- `bcrypt`, `method-override`, Morgan y CORS
- Docker y Docker Compose

## Variables de entorno

Crea `.env` a partir de `.env.example`:

```env
PORT_BACKEND=3000
PORT_FRONTEND=4000
DB_URI=tu_uri_de_mongodb
ADMIN_CODE=tu_codigo_local
SALT=tu_valor_local
SESSION_KEY=tu_clave_de_sesion
```

Reemplaza los placeholders.

## Ejecución con Docker Compose

Requiere Docker y una instancia MongoDB accesible mediante `DB_URI`.

```bash
git clone https://github.com/victornuneez/Online-Store-Node-js.git
cd Online-Store-Node-js
cp .env.example .env
# editar .env
 docker compose up --build
```

El backend se publica en `http://localhost:3000` y el frontend en `http://localhost:4000`, según el compose. El compose no crea un contenedor MongoDB.

## Ejecución sin Docker

```bash
cd Backend/src
npm install
npm run dev
```

En otra terminal:

```bash
cd Frontend/src
npm install
npm run dev
```

Ambos procesos requieren las variables de entorno y una base MongoDB disponible.

## Alcance y limitaciones

Es un proyecto de aprendizaje. La cobertura, seguridad y preparación para producción no fueron auditadas. La configuración depende de una base MongoDB externa.

## Autor

Victor Nunez
