import 'dotenv/config';
import mongoose from 'mongoose';
import { seedDemoAdmin, demoAccount } from './demo-account.js';
import express from 'express';
import productRoutes from './routes/productsRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import orderRoutes from './routes/ordersRoutes.js';
import methodoverride from 'method-override';
import { createSession } from './middleware/session.js';
import { connectDB } from './config.js';
import { fileURLToPath} from 'url'; // funcion que convierte uns URL a una ruta de sistema
import path from 'path'; // herramienta para manejar rutas de archivos sin importar el Os
import morgan from 'morgan'; // logs de peticiones


const PORT = process.env.PORT || 3000

const app = express();
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);
app.locals.demoMode = process.env.DEMO_MODE === 'true';
await connectDB();
if (app.locals.demoMode) {
    await seedDemoAdmin();
    app.locals.demoAccount = demoAccount;
}

// Estado del servidor y la conexión, sin exponer información privada.
app.get('/health', (_req, res) => {
    const connected = mongoose.connection.readyState === 1;
    res.status(connected ? 200 : 503).json({ status: connected ? 'ok' : 'unavailable' });
});

app.get('/', (_req, res) => res.redirect('/auth/login'));


// Obtenemos la ruta absoluta de la carpeta donde esta server, sirve para que el servidor pueda acceder a los demas archivos
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Le decimos a express en donde estan las vistas(Carpeta)
app.set('views', path.join(__dirname, 'views'));

// Le decimos que el motor de renderizado es Pug
app.set('view engine', 'pug');

// servimos los archivos estaticos al navegador.
app.use(express.static(path.join(__dirname, 'public'))); 

// middleware que traduce al servidor los archivos JSON
app.use(express.json());
// Sirve para que el servidor entienda los datos que vengan de un formulario
app.use(express.urlencoded({ extended: true }));
// Permite que el metodo "POST" de un formulario se convierta en PUT o DELETE usando "_method"
app.use(methodoverride('_method'));


// Usamos sessiones para guardar la sesion del usuario.
app.use(createSession)
// log de peticiones
app.use(morgan('dev'));

// RUTAS del servidor.
app.use('/api/products', productRoutes);
app.use('/auth', adminRoutes);
app.use('/api/orders', orderRoutes);


app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server run on http://localhost:${PORT}`)
})
