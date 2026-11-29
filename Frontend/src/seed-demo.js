import Product from './models/productsCollection.js';

// Productos ficticios para que el catálogo público pueda probarse desde el primer acceso.
// No sobrescribe ni restablece el inventario de productos existentes.
export const seedDemoProducts = async () => {
    const products = [
        { name: 'Teclado mecánico Demo', description: 'Producto ficticio para probar el catálogo.', price: 45, stock: 100 },
        { name: 'Mouse inalámbrico Demo', description: 'Producto ficticio para probar una compra.', price: 20, stock: 100 },
        { name: 'Auriculares Demo', description: 'Producto ficticio para probar el inventario.', price: 35, stock: 100 }
    ];
    for (const product of products) {
        await Product.updateOne({ name: product.name }, { $setOnInsert: product }, { upsert: true });
    }
    console.log('Catalogo de demostracion preparado');
};
