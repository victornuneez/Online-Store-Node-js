import { demoAccount, demoEnabled } from '../demo-account.js';

const verifyRole = (req, res, next) => {

    if (req.user && (req.user.role === 'admin' || (req.user.role === demoAccount.role && req.user.email === demoAccount.email && demoEnabled()))) {
        res.locals.demoVisitor = req.user.role === demoAccount.role;
        return next();
    }

    res.status(403).json({ message: "No tenes permisos de administrador"});
};

export { verifyRole };