window.BYR = window.BYR || {};

BYR.Inventario = (() => {
    const { Storage, Auth, Api } = BYR;

    const ensureRole = (user, roles, message) => {
        if (!Auth.hasRole(user, roles)) throw new Error(message);
    };

    const getCategoryName = (categoriaId) => {
        const category = Storage.getCategories().find((item) => item.id === categoriaId);
        return category?.nombre || 'Sin categorÃ­a';
    };

    const getProductsDetailed = () => {
        return Storage.getProducts().map((product) => ({
            ...product,
            categoriaNombre: getCategoryName(product.categoriaId)
        }));
    };

    // â”€â”€ Helpers de mapeo API â†’ localStorage â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    const mapProductoResp = (p) => ({
        _id: p.id,                      // ID numÃ©rico backend (para PUT/DELETE)
        id: p.codigo || `prd_${p.id}`,  // cÃ³digo string usado como clave local
        nombre: p.nombre,
        categoriaId: p.categoriaCodigo || String(p.categoriaId),
        precio: Number(p.precio),
        stock: p.stock,
        stockMinimo: p.stockMinimo,
        descripcion: p.descripcion,
        imagen: p.imagen || '',
        activo: p.activo,
        creadoEn: p.creadoEn
    });

    const mapCategoriaResp = (c) => ({
        _id: c.id,                        // ID numÃ©rico backend
        id: c.codigo || `cat_${c.id}`,    // cÃ³digo string clave local
        nombre: c.nombre,
        descripcion: c.descripcion || '',
        creadoEn: c.creadoEn
    });

    /** Resuelve el ID numÃ©rico de un producto buscÃ¡ndolo en el cachÃ© local. */
    const resolveProductBackendId = (productId) => {
        const product = Storage.getProducts().find((p) => p.id === productId);
        if (!product) throw new Error('Producto no encontrado.');
        if (!product._id) throw new Error('Este producto no tiene ID de backend. Sincroniza primero.');
        return product._id;
    };

    /** Resuelve el ID numÃ©rico de una categorÃ­a buscÃ¡ndola en el cachÃ© local. */
    const resolveCategoryBackendId = (categoryId) => {
        const category = Storage.getCategories().find((c) => c.id === categoryId);
        if (!category) throw new Error('CategorÃ­a no encontrada.');
        if (!category._id) throw new Error('Esta categorÃ­a no tiene ID de backend. Sincroniza primero.');
        return category._id;
    };

    // â”€â”€ Productos CRUD â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    /**
     * Crea un producto via API y actualiza el cachÃ© local.
     * La categorÃ­a seleccionada es un cÃ³digo string (ej. "cat_bio"); se resuelve
     * al ID numÃ©rico del backend antes de enviar la peticiÃ³n.
     */
    const createProduct = async (user, payload) => {
        ensureRole(user, ['administrator'], 'Solo el administrador puede crear productos.');

        const categoryBackendId = resolveCategoryBackendId(payload.categoriaId);

        const created = await Api.createProducto({
            nombre: payload.nombre.trim(),
            categoriaId: categoryBackendId,
            precio: Number(payload.precio),
            stock: Number(payload.stock),
            stockMinimo: Number(payload.stockMinimo),
            descripcion: payload.descripcion.trim(),
            imagen: payload.imagen?.trim() || '',
            activo: true
        });

        const mapped = mapProductoResp(created);
        const products = Storage.getProducts();
        products.push(mapped);
        Storage.saveProducts(products);

        return mapped;
    };

    /**
     * Actualiza un producto via API y refresca el cachÃ© local.
     */
    const updateProduct = async (user, productId, payload) => {
        ensureRole(user, ['administrator'], 'Solo el administrador puede editar productos.');

        const backendId = resolveProductBackendId(productId);
        const categoryBackendId = resolveCategoryBackendId(payload.categoriaId);

        const updated = await Api.updateProducto(backendId, {
            nombre: payload.nombre.trim(),
            categoriaId: categoryBackendId,
            precio: Number(payload.precio),
            stock: Number(payload.stock),
            stockMinimo: Number(payload.stockMinimo),
            descripcion: payload.descripcion.trim(),
            imagen: payload.imagen?.trim() || '',
            activo: true
        });

        const mapped = mapProductoResp(updated);
        const products = Storage.getProducts();
        const index = products.findIndex((p) => p.id === productId);
        if (index >= 0) products[index] = mapped;
        Storage.saveProducts(products);

        return mapped;
    };

    /**
     * Elimina un producto via API y lo quita del cachÃ© local.
     */
    const deleteProduct = async (user, productId) => {
        ensureRole(user, ['administrator'], 'Solo el administrador puede eliminar productos.');

        const backendId = resolveProductBackendId(productId);
        await Api.deleteProducto(backendId);

        Storage.saveProducts(Storage.getProducts().filter((p) => p.id !== productId));
    };

    // â”€â”€ CategorÃ­as CRUD â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    const createCategory = async (user, payload) => {
        ensureRole(user, ['administrator'], 'Solo el administrador puede crear categorÃ­as.');

        // Genera un cÃ³digo desde el nombre (slug simple)
        const codigo = 'cat_' + payload.nombre.trim()
            .toLowerCase()
            .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
            .replace(/[^a-z0-9]+/g, '_')
            .replace(/^_|_$/g, '')
            .slice(0, 30);

        const created = await Api.createCategoria({
            codigo,
            nombre: payload.nombre.trim(),
            descripcion: payload.descripcion?.trim() || ''
        });

        const mapped = mapCategoriaResp(created);
        const categories = Storage.getCategories();
        categories.push(mapped);
        Storage.saveCategories(categories);

        return mapped;
    };

    const updateCategory = async (user, categoryId, payload) => {
        ensureRole(user, ['administrator'], 'Solo el administrador puede editar categorÃ­as.');

        const category = Storage.getCategories().find((c) => c.id === categoryId);
        if (!category) throw new Error('CategorÃ­a no encontrada.');
        if (!category._id) throw new Error('CategorÃ­a sin ID de backend. Sincroniza primero.');

        const updated = await Api.updateCategoria(category._id, {
            codigo: category.id,   // mantener el cÃ³digo original
            nombre: payload.nombre.trim(),
            descripcion: payload.descripcion?.trim() || ''
        });

        const mapped = mapCategoriaResp(updated);
        const categories = Storage.getCategories();
        const index = categories.findIndex((c) => c.id === categoryId);
        if (index >= 0) categories[index] = mapped;
        Storage.saveCategories(categories);

        return mapped;
    };

    const deleteCategory = async (user, categoryId) => {
        ensureRole(user, ['administrator'], 'Solo el administrador puede eliminar categorÃ­as.');

        const backendId = resolveCategoryBackendId(categoryId);
        await Api.deleteCategoria(backendId);

        Storage.saveCategories(Storage.getCategories().filter((c) => c.id !== categoryId));
    };

    // â”€â”€ Movimientos de stock (solo local) â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    const registerMovement = (user, payload) => {
        ensureRole(user, ['administrator', 'employee'], 'No tienes permisos para registrar movimientos.');

        const products = Storage.getProducts();
        const index = products.findIndex((product) => product.id === payload.productId);
        if (index < 0) throw new Error('Producto no encontrado.');

        const quantity = Number(payload.cantidad);
        if (quantity <= 0 || Number.isNaN(quantity)) throw new Error('Cantidad invÃ¡lida.');

        if (payload.tipo === 'salida' && products[index].stock < quantity) {
            throw new Error('Stock insuficiente para registrar salida.');
        }

        const delta = payload.tipo === 'entrada' ? quantity : -quantity;
        products[index].stock += delta;
        Storage.saveProducts(products);

        const movements = Storage.getMovements();
        movements.unshift({
            id: Storage.makeId('mov'),
            productoId: payload.productId,
            tipo: payload.tipo,
            cantidad: quantity,
            motivo: payload.motivo.trim(),
            nota: payload.nota?.trim() || '',
            usuarioId: user.id,
            fecha: Storage.now()
        });
        Storage.saveMovements(movements);
    };

    const applySaleFromOrder = (cliente, items) => {
        const products = Storage.getProducts();

        for (const item of items) {
            const product = products.find((p) => p.id === item.productId);
            if (!product) throw new Error(`Producto no disponible: ${item.nombre}`);
            if (product.stock < item.quantity) throw new Error(`Stock insuficiente para ${item.nombre}`);
        }

        items.forEach((item) => {
            const product = products.find((p) => p.id === item.productId);
            product.stock -= item.quantity;
        });

        Storage.saveProducts(products);

        const movements = Storage.getMovements();
        const saleMovements = items.map((item) => ({
            id: Storage.makeId('mov'),
            productoId: item.productId,
            tipo: 'salida',
            cantidad: item.quantity,
            motivo: 'Venta ecommerce',
            nota: `Pedido generado por cliente ${cliente.nombre}`,
            usuarioId: cliente.id,
            fecha: Storage.now()
        }));

        Storage.saveMovements([...saleMovements, ...movements]);
    };

    const revertSaleFromOrder = (usuario, order) => {
        const products = Storage.getProducts();

        for (const item of order.items) {
            const product = products.find((productRow) => productRow.id === item.productId);
            if (!product) throw new Error(`No se puede revertir stock: producto no encontrado (${item.nombre}).`);
        }

        order.items.forEach((item) => {
            const product = products.find((productRow) => productRow.id === item.productId);
            product.stock += Number(item.quantity);
        });

        Storage.saveProducts(products);

        const movements = Storage.getMovements();
        const reverseMovements = order.items.map((item) => ({
            id: Storage.makeId('mov'),
            productoId: item.productId,
            tipo: 'entrada',
            cantidad: Number(item.quantity),
            motivo: 'ReversiÃ³n por cancelaciÃ³n',
            nota: `Pedido ${order.id} cancelado por ${usuario?.nombre || 'sistema'}`,
            usuarioId: usuario?.id || order.clienteId,
            fecha: Storage.now()
        }));

        Storage.saveMovements([...reverseMovements, ...movements]);
    };

    // â”€â”€ Dashboard â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€

    const getDashboardData = () => {
        const products = Storage.getProducts();
        const orders = Storage.getOrders();

        const lowStock = products.filter((product) => product.stock <= product.stockMinimo);

        const soldMap = {};
        orders.forEach((order) => {
            order.items.forEach((item) => {
                soldMap[item.productId] = (soldMap[item.productId] || 0) + item.quantity;
            });
        });

        const topSelling = Object.entries(soldMap)
            .map(([productId, quantity]) => {
                const product = products.find((item) => item.id === productId);
                return { nombre: product?.nombre || 'Producto eliminado', quantity };
            })
            .sort((a, b) => b.quantity - a.quantity)
            .slice(0, 5);

        const totalSales = orders.reduce((sum, order) => sum + Number(order.total), 0);

        return {
            totalProducts: products.length,
            lowStockCount: lowStock.length,
            totalOrders: orders.length,
            totalSales,
            lowStock,
            topSelling
        };
    };

    const getRecentMovements = (limit = 30) => {
        const users = Storage.getUsers();
        const products = Storage.getProducts();

        return Storage.getMovements().slice(0, limit).map((movement) => ({
            ...movement,
            productoNombre: products.find((product) => product.id === movement.productoId)?.nombre || 'N/D',
            usuarioNombre: users.find((user) => user.id === movement.usuarioId)?.nombre || 'N/D'
        }));
    };

    return {
        getProductsDetailed,
        createProduct,
        updateProduct,
        deleteProduct,
        registerMovement,
        applySaleFromOrder,
        revertSaleFromOrder,
        createCategory,
        updateCategory,
        deleteCategory,
        getDashboardData,
        getRecentMovements,
        mapProductoResp,
        mapCategoriaResp
    };
})();
