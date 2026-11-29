import { Router } from 'express';
import { getProducts } from '../controllers/productsController.js';

const router = Router();

router.get('/', (req, res) => res.redirect('/products'));
router.get('/products', getProducts);

export default router;