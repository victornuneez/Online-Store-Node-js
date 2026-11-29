import bcrypt from 'bcrypt';
import mongoose from 'mongoose';
import Admin from './models/adminCollection.js';

// Credenciales públicas de prueba, nunca utilizadas para administrar datos reales.
export const demoAccount = Object.freeze({
    username: 'demo-admin',
    email: 'demo-admin@example.com',
    password: 'DemoAdmin123!',
    role: 'demo-admin'
});

export const demoEnabled = () =>
    process.env.DEMO_MODE === 'true' && mongoose.connection.name === 'store_demo';

export const isDemoAdmin = req => req.user?.role === demoAccount.role;

export const seedDemoAdmin = async () => {
    if (!demoEnabled()) throw new Error('El administrador público requiere la base store_demo');
    await Admin.init();

    const existing = await Admin.findOne({
        $or: [{ email: demoAccount.email }, { username: demoAccount.username }]
    });
    if (existing) {
        if (existing.email !== demoAccount.email || existing.username !== demoAccount.username ||
            existing.role !== demoAccount.role || !(await bcrypt.compare(demoAccount.password, existing.password))) {
            throw new Error('La identidad reservada de la demo está ocupada; revisar sin sobrescribir cuentas');
        }
        return;
    }
    await Admin.create({
        username: demoAccount.username,
        email: demoAccount.email,
        password: await bcrypt.hash(demoAccount.password, 12),
        role: demoAccount.role
    });
    console.log('Cuenta publica de demostracion preparada');
};
