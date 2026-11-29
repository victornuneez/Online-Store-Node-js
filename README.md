# Online Store Node.js

Proyecto académico full-stack que simula una tienda online con catálogo, compra de un producto por pedido y panel administrativo. Utiliza dos servidores Express con vistas Pug y una base de datos MongoDB compartida.

## Live Demo

- [Tienda online](https://online-store-demo-ggf9.onrender.com)
- [Panel administrativo](https://online-store-admin-zk9y.onrender.com/auth/login)

El panel incluye una cuenta pública de prueba (disponible tras desplegar esta actualización):

| Campo | Valor |
| --- | --- |
| Email | `demo-admin@example.com` |
| Password | `DemoAdmin123!` |

Los datos del login se completan automáticamente. Los productos iniciales están protegidos; los visitantes pueden gestionar productos de prueba compartidos y cambiar estados de pedidos ficticios. No usar datos personales. Render puede demorar en despertar.

## Funcionalidades

- Tienda: consultar productos activos, preparar una compra y registrar pedidos con los datos del comprador.
- Inventario: comprobar y descontar una unidad disponible al confirmar el pedido.
- Administración: registrar e iniciar sesión como administrador, crear, editar, activar, desactivar y eliminar productos.
- Pedidos: consultar compras y actualizar su estado (new, preparing, on_the_way, delivered).
- Sesiones administrativas persistidas en MongoDB.

## Arquitectura

```mermaid
flowchart TD
    C[Comprador] --> F[Tienda Express y Pug :4000]
    A[Administrador] --> B[Panel Express y Pug :3000]
    F --> M[(MongoDB compartido)]
    B --> M
```

Los dos servidores acceden directamente a las mismas colecciones de productos y pedidos. Los pedidos conservan el nombre y precio del producto al momento de la compra.

## Tecnologías

| Tecnología | Responsabilidad |
| --- | --- |
| Node.js 24 | Entorno de ejecución recomendado, utilizado en Docker |
| Express | Rutas y controladores |
| Pug y CSS | Renderizado de vistas del servidor |
| MongoDB y Mongoose | Persistencia y modelos |
| express-session y connect-mongo | Sesiones administrativas |
| bcrypt | Hash de contraseñas |
| method-override | Métodos HTTP desde formularios |
| Morgan | Registro de peticiones |
| Docker Compose | Ejecución de ambos servidores |

## Estructura

```text
Online-Store-Node-js/
├── Backend/src/
│   ├── controller/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── views/admin/
│   ├── public/
│   ├── config.js
│   ├── server.js
│   └── package.json
├── Frontend/src/
│   ├── controllers/
│   ├── models/
│   ├── routes/
│   ├── views/
│   ├── public/
│   ├── config.js
│   ├── server.js
│   └── package.json
├── docker-compose.yml
├── .env.example
└── README.md
```

## Ejecución con Docker Compose

Requiere Docker y una instancia MongoDB accesible desde ambos contenedores. Compose no crea un servidor MongoDB.

```bash
git clone https://github.com/victornuneez/Online-Store-Node-js.git
cd Online-Store-Node-js
```

Copiar `.env.example` a `.env` en la raíz y completar:

```env
PORT_BACKEND=3000
PORT_FRONTEND=4000
DB_URI=tu_uri_de_mongodb
ADMIN_CODE=tu_codigo_privado
SALT=12
SESSION_KEY=tu_clave_aleatoria_privada
```

Usar la misma base MongoDB para ambos servidores. Dentro de Docker, localhost apunta al propio contenedor; utilizar una dirección MongoDB accesible desde la red de los contenedores. No publicar las claves.

```bash
docker compose up --build
```

## Ejecución sin Docker

Requiere Node.js 24 y MongoDB en funcionamiento.

Crear `Backend/src/.env`:

```env
PORT=3000
DB_URI=mongodb://127.0.0.1:27017/online_store
ADMIN_CODE=tu_codigo_privado
SALT=12
SESSION_KEY=tu_clave_aleatoria_privada
```

Crear `Frontend/src/.env`:

```env
PORT=4000
DB_URI=mongodb://127.0.0.1:27017/online_store
```

En terminales separadas, desde la raíz del repositorio:

```bash
cd Backend/src
npm install
npm run dev
```

```bash
cd Frontend/src
npm install
npm run dev
```

## Acceso y rutas

| Método | Ruta | Función |
| --- | --- | --- |
| GET | http://localhost:4000/products | Catálogo |
| POST | /shop-car | Preparar compra |
| POST | /confirm-order | Registrar pedido |
| GET | http://localhost:3000/auth/login | Inicio de sesión administrativo |
| POST | /auth/register | Registrar usuario con código administrativo |
| POST | /auth/login | Iniciar sesión |
| POST | /auth/logout | Cerrar sesión |
| GET / POST | /api/products | Listar o crear productos |
| GET | /api/products/edit/:id | Formulario de edición |
| PUT / DELETE | /api/products/:id | Actualizar o eliminar producto |
| PATCH | /api/products/:id/status | Activar o desactivar producto |
| GET | /api/orders | Consultar pedidos |
| PUT | /api/orders/:id/status | Actualizar estado |

Para crear el primer administrador, enviar una petición POST a http://localhost:3000/auth/register con JSON que contenga `username`, `email`, `password` y `code` (el valor privado de ADMIN_CODE). Luego ingresar desde la pantalla de login.

## Comprobaciones manuales

1. Registrar un administrador e iniciar sesión.
2. Crear un producto con stock de una unidad y comprobar que aparece en la tienda.
3. Confirmar una compra con datos ficticios y verificar que el stock baja a cero.
4. Intentar otra compra del mismo producto y comprobar que se rechaza.
5. Consultar el pedido desde el panel y cambiar su estado.
6. Verificar que un producto inactivo no pueda comprarse.

## Despliegue en Render (demo)

Se mantienen dos servicios Node.js gratuitos en Oregon: tienda (`Frontend/src`) y panel (`Backend/src`). Ambos utilizan la base independiente `store_demo` de Atlas. Los dos acceden a las colecciones compartidas; no hay una llamada HTTP entre servidores. El panel publica solamente una identidad de demostración limitada, habilitada en store_demo con DEMO_MODE=true; las credenciales del administrador privado permanecen protegidas. El catálogo puede inicializarse con tres productos ficticios al establecer `DEMO_SEED=true` en la tienda durante el primer despliegue; después, desactivar esa variable. No se restablece stock existente. El modo demo fija los datos del comprador, no permite pagos ni envíos y protege el registro administrativo mediante código privado. Los enlaces públicos figuran al principio del README.

## Alcance y limitaciones

Proyecto académico con configuración para ejecución local y demostración pública. El carrito admite una unidad de un producto por pedido; no integra cobros reales ni una pasarela de pago. La reserva de stock utiliza una actualización atómica del producto y una compensación si falla el guardado del pedido. No constituye una transacción atómica entre ambas colecciones: una interrupción del proceso o un fallo de la compensación puede dejar inconsistencias. No se garantiza preparación para producción.

## Autor

Victor Nunez
