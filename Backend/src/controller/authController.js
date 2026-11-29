import Admin from '../models/adminCollection.js';
import bcrypt from 'bcrypt';
import { demoAccount, demoEnabled } from '../demo-account.js';


const register = async (req, res) => {
    try {
        const { username, email, password, code } = req.body ?? {};
        const ADMIN_CODE = process.env.ADMIN_CODE;
        const SALT = Number(process.env.SALT);
        if (!ADMIN_CODE || !Number.isInteger(SALT) || SALT < 4 || SALT > 31) {
            return res.status(500).json({ message: 'Configuracion de registro invalida' });
        }
        if (![username, email, password].every(value => typeof value === 'string' && value.trim())) {
            return res.status(400).json({ message: 'Datos de registro requeridos' });
        }

        if (username.trim().toLowerCase() === demoAccount.username || email.trim().toLowerCase() === demoAccount.email) {
            return res.status(403).json({ message: 'Identidad reservada para la demo' });
        }

        if (process.env.DEMO_MODE === 'true' && (typeof code !== 'string' || code !== ADMIN_CODE || !/^[a-z0-9._+-]+@example\.com$/i.test(email) || username.length > 60 || email.length > 120 || password.length < 6 || Buffer.byteLength(password, 'utf8') > 72)) {
            return res.status(403).json({ message: 'El registro administrativo de la demo requiere un código privado y credenciales ficticias.' });
        }

        // Por defecto el role es user
        let role = 'user';
        // Buscamos en base de datos si ya existe un usuario con el rol del admin
        const adminExist = await Admin.findOne({ role : 'admin' });
        // Primero verificamos que code exista luego lo comparamos.
        if (code && code === ADMIN_CODE) {
            // Evitamos que se pueda registrar mas de un admin.
            if (adminExist) {
                return res.status(403).json({ message: "Ya existe un admin" })
            }

            role = 'admin'
        }

        const passwordHashed = await bcrypt.hash(password, SALT);
        const newAdmin = new Admin({ username, email, password : passwordHashed, role });

        const savedAdmin = await newAdmin.save();
        res.status(201).json({ message: "Te registraste correctamente", admin: { _id: savedAdmin._id, username: savedAdmin.username, email: savedAdmin.email, role: savedAdmin.role } });

    } catch (error) {
        console.error(error);
        if (error.code === 11000) return res.status(409).json({ message: "Usuario o email ya registrado" });
        res.status(500).json({ message: "Error al registrar" });
    }
}; 


const login = async (req, res) => {
    try {
        const { email, password } = req.body ?? {};
        if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
            return res.status(400).render('admin/login', { error: 'Datos invalidos' });
        }
        const user = await Admin.findOne({ email : email })

        if(!user) {
            return res.render('admin/login',{ error: "Usuario no encontrado"});
        }

        const matchPassword = await bcrypt.compare(password, user.password);

        if(!matchPassword) {
            return res.render('admin/login', { error: "Datos invalidos"});
        }

        // Guardamos el ID y el ROLE en la sesion, una vez que se logueo el usuario
        if (user.role !== 'admin' && !(user.role === demoAccount.role && user.email === demoAccount.email && demoEnabled())) return res.status(403).render('admin/login', { error: 'No tenes permisos de administrador' });
        req.session.regenerate(error => {
            if (error) return res.status(500).render('admin/login', { error: 'Error al iniciar sesion' });
            req.session.adminId = user._id;
            req.session.role = user.role;
            req.session.save(error => {
                if (error) return res.status(500).render('admin/login', { error: 'Error al guardar sesion' });
                res.redirect('/api/orders');
            });
        });
        
    } catch (error) {
        res.status(500).render('admin/login', { error: 'Error interno del servidor' });
    }
};

const viewLogin = (req, res) => {
    try {
        res.render('admin/login');
        
    } catch (error) {
        res.status(500).render('admin/login', { error: error.message });
    }
}


const logout = (req, res) => {
    try{
        req.session.destroy((error) => {
            
            if (error) {
                return res.status(500).send("Error al cerrar sesion");
            }

            res.clearCookie('connect.sid');
            res.redirect('/auth/login');
        })

        
    } catch (error) {
        res.status(500).json({ message: "Error al cerrar la sesion", error: error.message });
    }
};

export { register, login, viewLogin, logout }