import Product from "../models/productsCollection.js";
import { isDemoAdmin } from "../demo-account.js";

const demoFilter = (req, id) => isDemoAdmin(req) ? { _id: id, demoEditable: true } : { _id: id };
const validDemoProduct = (name, description, price, stock) => typeof name === "string" && name.length <= 80 && typeof description === "string" && description.length <= 250 && Number(price) <= 10000 && Number(stock) <= 100;

const validProduct = (name, price, stock) => typeof name === 'string' && name.trim() !== '' &&
    (typeof price === 'number' || (typeof price === 'string' && price.trim() !== '')) && Number.isFinite(Number(price)) && Number(price) >= 0 &&
    (typeof stock === 'number' || (typeof stock === 'string' && stock.trim() !== '')) && Number.isInteger(Number(stock)) && Number(stock) >= 0;
const validId = id => typeof id === 'string' && /^[a-fA-F0-9]{24}$/.test(id);


const createProduct = async (req, res) => {
    try {
        const { name, description, price, stock, imgURL } = req.body ?? {};
        if (!validProduct(name, price, stock)) return res.status(400).send('Nombre, precio o stock invalido');

        if (isDemoAdmin(req) && !validDemoProduct(name, description, price, stock)) return res.status(400).send('Datos de prueba fuera de los límites permitidos.');
        if (isDemoAdmin(req) && await Product.countDocuments({ demoEditable: true }) >= 20) return res.status(429).send('Límite de productos de prueba alcanzado. Editá o eliminá uno existente.');

        // Verificamos si ese nombre de producto ya existe en la base de datos.
        const existingProduct = await Product.findOne({ name : name});

        // Realizamos una accion si se cumple
        if (existingProduct) {
            // Buscamos los productos actuales para que la lista no aparezca vacia.
            const products = await Product.find();
            return res.render('admin/products', { products: products, error: "Ya existe un producto con ese nombre, prueba otro" })
        }

        const newProduct = new Product ({ name, description, price, stock, imgURL: isDemoAdmin(req) ? '/uploads/default-fish.png' : imgURL, demoEditable: isDemoAdmin(req) });
        await newProduct.save();

        // Todo salio bien, refrescamos la lista.
        res.redirect('/api/products');

    } catch (error) {
        const products = await Product.find();
        res.render('admin/products', {
            products: products,
            error: "Error al crear el producto" + error.message
        });
    }  
};


const getProducts = async (req, res) => {
    try {
        // Traemos todos los documentos existentes
        const products = await Product.find();

        res.render('admin/products', { products: products });

    } catch (error) {
        res.status(500).send("Error al obtener los productos" + error.message);
    }
};


const getProductById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!validId(id)) return res.status(400).send('Identificador invalido');
        const product = await Product.findOne(demoFilter(req, id));

        // Capturamos el caso de que no exista el producto solicitado
        if (!product) {
            const products = await Product.find();
            return res.render('admin/products', { products, error: "Producto no encontrado"})
        }

        // Renderizamos la vista a la edicion de productos
        res.render('admin/editProduct', { product: product })
    
    } catch (error) {
        res.status(500).send("Error al obtener el producto" + error.message);
    }
};


const updateProductById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!validId(id)) return res.status(400).send('Identificador invalido');
        const { name, description, price, stock } = req.body ?? {};
        if (!validProduct(name, price, stock)) return res.status(400).send('Nombre, precio o stock invalido');
        
        if (isDemoAdmin(req) && !validDemoProduct(name, description, price, stock)) return res.status(400).send('Datos de prueba fuera de los límites permitidos.');
        const dataToUpdate = { name, description, price, stock}

        // MongoDB por defecto te devuelve el documento como estaba antes del cambio con {returnDocument:after} nos devuelve el documento con los cambios.
        const updatedProduct = await Product.findOneAndUpdate(demoFilter(req, id), dataToUpdate, {returnDocument : 'after', runValidators: true})

        if (!updatedProduct) {
            return res.status(404).send("Producto no encontrado para actualizar");
        }

        // Una vez hechos los cambios redireccionamos a la lista de productos
        res.redirect('/api/products');
    
    } catch (error) {
        if (error.code === 11000) return res.status(409).send("Ya existe un producto con ese nombre");
        if (error.name === "ValidationError" || error.name === "CastError") return res.status(400).send("Datos invalidos");
        res.status(500).send("Hubo un error al actualizar" + error.message);
    }
};

const updateStatusProduct = async (req, res) => {
    try{
        const { id } = req.params;
        if (!validId(id)) return res.status(400).send('Identificador invalido');
        const product = await Product.findOne(demoFilter(req, id));

        if (!product) {
            const products = await Product.find();
            return res.render('admin/products', { products, error: "Producto no encontrado" });
        }

        // Invertimos el valor actual
        product.is_active = !product.is_active;
        await product.save();

        res.redirect('/api/products');

    } catch (error) {
        const products = await Product.find();
        res.render('admin/products', { products, error: "Error al cambiar estado" + error.message });
    }
}


const deleteProductById = async (req, res) => {
    try {
        const { id } = req.params;
        if (!validId(id)) return res.status(400).send('Identificador invalido');
        const deleteProduct = await Product.findOneAndDelete(demoFilter(req, id));

        if (!deleteProduct) {
            const products = await Product.find();
            return res.render('admin/products', {products: products, error: "Producto no encontrado para eliminar"});
        }

        // redireccionamos a la lista de productos para ver los cambios.
        res.redirect('/api/products');
    
    } catch (error) {
        const products = await Product.find();
        res.render('admin/products', {products: products, error: "Error al eliminar el producto" + error.message})
    }
}

export { createProduct, getProducts, getProductById, updateProductById, updateStatusProduct, deleteProductById }