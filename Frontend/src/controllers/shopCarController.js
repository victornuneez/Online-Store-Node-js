import Product from "../models/productsCollection.js";
import Order from "../models/ordersCollection.js";

const validId = id => typeof id === "string" && /^[a-fA-F0-9]{24}$/.test(id);
const validText = value => typeof value === "string" && value.trim().length > 0;

const shopCart = async (req, res) => {
    try {

        // Extraemos el id del producto que viene del formulario
        const { id } = req.body ?? {};
        if (!validId(id)) return res.status(400).send("Producto invalido");

        // Usamos lean para devolver un objeto JS rapido para usar.
        const product = await Product.findById(id).lean();

        if (!product) {
            return res.status(404).send('Producto no encontrado');    
        }

        if (!product.is_active || product.stock < 1) return res.status(409).send('Producto no disponible');

        // Guardamos el producto en forma de lista para que el each de Pug funcione
        const productsInCart = [product];
        const total = product.price;

        res.render('shopCart', { title: 'Tu carrito de compras', products: productsInCart, total: total });
    
    } catch (error) {
        console.error('Error al realizar la compra:', error);
        res.status(500).send('Error al preparar el carrito');
    }
}; 

const confirmOrder = async (req, res) => {
    try {
        // Extraemos los datos que vienen del formulario del carrito.
        const { productId, buyer_name, email, address, payment_method } = req.body ?? {};
        if (!validId(productId) || ![buyer_name, email, address, payment_method].every(validText)) {
            return res.status(400).send("Datos del pedido invalidos");
        }

        if (process.env.DEMO_MODE === 'true' && (buyer_name !== 'Cliente Demo' || email !== 'cliente@example.com' || address !== 'Direccion ficticia' || payment_method !== 'Simulado')) {
            return res.status(400).send('La demo solo acepta los datos ficticios predefinidos. No se realizan cobros ni envíos.');
        }

        // Buscamos el producto en la DB, por seguridad para confirmar el precio y nombre del producto.
        const productData = await Product.findOneAndUpdate(
            { _id: productId, is_active: true, stock: { $gte: 1 } },
            { $inc: { stock: -1 } },
            { returnDocument: "before" }
        ).lean();

        if (!productData) {
            return res.status(409).send('El producto ya no esta disponible');
        }

        const itemInfo = { 
            product_id: productData._id, 
            name: productData.name, 
            unit_price: productData.price, 
            quantity: 1, 
            subtotal: productData.price * 1 
        };

        // El status ya no lo ponemos porque por default se pone en New
        const newOrder = new Order({ items: [itemInfo], total: itemInfo.subtotal, buyer_name: buyer_name, address: address, email: email, payment_method: payment_method });

        // Si falla el guardado, devolvemos la unidad reservada al stock.
        try {
            await newOrder.save();
        } catch (error) {
            await Product.updateOne({ _id: productId }, { $inc: { stock: 1 } });
            throw error;
        }

        res.render('orderConfirmation', { title: 'Pedido confirmado', buyer_name, address });

    } catch (error) {
        console.error('Error al guardar la orden:', error.message);
        res.status(500).send('Hubo un problema al procesar tu orden');
    }
}

export { shopCart, confirmOrder };