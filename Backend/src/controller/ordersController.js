
import Order from '../models/ordersCollection.js';
import { isDemoAdmin } from '../demo-account.js';
const demoOrderFilter = { buyer_name: 'Cliente Demo', email: 'cliente@example.com', address: 'Direccion ficticia', payment_method: 'Simulado' };

const getOrders = async (req, res) => {
    try {
        // Usamos sort con CreatedAt -1 para que los pedidos nuevos esten arriba.
        const orders = await Order.find(isDemoAdmin(req) ? demoOrderFilter : {}).sort({ createdAt: -1 }).limit(isDemoAdmin(req) ? 100 : 0);

        // Renderizamos el dashboard y le pasamos los datos
        res.render('admin/dashboard', { orders: orders });

    } catch (error) {
        res.status(500).send("Error al obtener los pedidos" + error.message );
    }
};

const updateOrderStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status } = req.body ?? {};
        if (!/^[a-fA-F0-9]{24}$/.test(id)) return res.status(400).send('Identificador invalido');
        if (!['new', 'preparing', 'on_the_way', 'delivered'].includes(status)) {
            return res.status(400).send('Estado de pedido invalido');
        }

        // Actualizamos el estado en la base de datos.
        const order = await Order.findOneAndUpdate(isDemoAdmin(req) ? { _id: id, ...demoOrderFilter } : { _id: id }, { status: status }, { runValidators: true });
        if (!order) return res.status(404).send('Pedido no encontrado');

        // Redirigimos al panel para que se vean los cambios.
        res.redirect('/api/orders')

    } catch(error) {
        res.status(500).send("Error al actualzar estado" + error.message );
    }
}

export { getOrders, updateOrderStatus };