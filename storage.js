

window.BYR = window.BYR || {};

// Capa de almacenamiento centralizada.
// Estructura localStorage:
// - byr_usuarios: [{id, nombre, email, password, rol, telefono, direccion, creadoEn}]
// - byr_productos: [{id, nombre, categoriaId, precio, stock, stockMinimo, descripcion, imagen, activo, creadoEn}]
// - byr_categorias: [{id, nombre, descripcion, creadoEn}]
// - byr_movimientos: [{id, productoId, tipo, cantidad, motivo, nota, usuarioId, fecha}]
// - byr_carrito: { [userId]: [{productId, quantity}] }
// - byr_pedidos: [{id, clienteId, items, total, estado, metodoPago, fecha}]
// - byr_sesion: {userId, rol, loginAt}
BYR.Storage = (() => {
    const KEYS = {
        users: 'byr_usuarios',
        products: 'byr_productos',
        categories: 'byr_categorias',
        movements: 'byr_movimientos',
        cart: 'byr_carrito',
        orders: 'byr_pedidos',
        session: 'byr_sesion'
    };

    const now = () => new Date().toISOString();

    const read = (key, fallback) => {
        try {
            const value = localStorage.getItem(key);
            return value ? JSON.parse(value) : fallback;
        } catch {
            return fallback;
        }
    };

    const write = (key, value) => localStorage.setItem(key, JSON.stringify(value));

    const makeId = (prefix) => `${prefix}_${Date.now()}_${Math.floor(Math.random() * 9999)}`;

    const getUsers = () => read(KEYS.users, []);
    const saveUsers = (users) => write(KEYS.users, users);

    const getProducts = () => read(KEYS.products, []);
    const saveProducts = (products) => write(KEYS.products, products);

    const getCategories = () => read(KEYS.categories, []);
    const saveCategories = (categories) => write(KEYS.categories, categories);

    const getMovements = () => read(KEYS.movements, []);
    const saveMovements = (movements) => write(KEYS.movements, movements);

    const getOrders = () => read(KEYS.orders, []);
    const saveOrders = (orders) => write(KEYS.orders, orders);

    const getSession = () => read(KEYS.session, null);
    const setSession = (session) => write(KEYS.session, session);
    const clearSession = () => localStorage.removeItem(KEYS.session);

    const getAllCarts = () => read(KEYS.cart, {});

    const getCartByUser = (userId) => {
        const carts = getAllCarts();
        return carts[userId] || [];
    };

    const saveCartByUser = (userId, cartItems) => {
        const carts = getAllCarts();
        carts[userId] = cartItems;
        write(KEYS.cart, carts);
    };

    const clearCartByUser = (userId) => {
        const carts = getAllCarts();
        carts[userId] = [];
        write(KEYS.cart, carts);
    };

    const buildDefaultProducts = () => [
        {
            id: 'prd_batas',
            nombre: 'Batas Quirúrgicas x50',
            categoriaId: 'cat_bio',
            precio: 85000,
            stock: 40,
            stockMinimo: 12,
            descripcion: 'Batas desechables para control de bioseguridad en procedimientos odontológicos.',
            imagen: 'imagenes/batasquirurgicas.jpg',
            activo: true,
            creadoEn: now()
        },
        {
            id: 'prd_ester',
            nombre: 'Bolsas de Esterilización x100',
            categoriaId: 'cat_bio',
            precio: 62000,
            stock: 58,
            stockMinimo: 15,
            descripcion: 'Bolsas para autoclave con sellado seguro para instrumental odontológico.',
            imagen: 'imagenes/bolsasesterilizacion.jpg',
            activo: true,
            creadoEn: now()
        },
        {
            id: 'prd_gorros',
            nombre: 'Gorros Quirúrgicos x50',
            categoriaId: 'cat_bio',
            precio: 28000,
            stock: 75,
            stockMinimo: 15,
            descripcion: 'Gorros desechables para protección de personal clínico en consulta dental.',
            imagen: 'imagenes/gorrosquirurgicos.jpg',
            activo: true,
            creadoEn: now()
        },
        {
            id: 'prd_guantes',
            nombre: 'Guantes de Nitrilo Caja x100',
            categoriaId: 'cat_bio',
            precio: 45000,
            stock: 120,
            stockMinimo: 20,
            descripcion: 'Guantes resistentes para procedimientos clínicos y limpieza de instrumental.',
            imagen: 'imagenes/guantes.jpg',
            activo: true,
            creadoEn: now()
        },
        {
            id: 'prd_scan',
            nombre: 'Scanner Intraoral Runyes',
            categoriaId: 'cat_med',
            precio: 20000000,
            stock: 8,
            stockMinimo: 3,
            descripcion: 'Escáner intraoral portátil para diagnóstico y planificación digital.',
            imagen: 'imagenes/scaner.jpg',
            activo: true,
            creadoEn: now()
        },
        {
            id: 'prd_tapabocas',
            nombre: 'Tapabocas Quirúrgicos x50',
            categoriaId: 'cat_bio',
            precio: 22000,
            stock: 110,
            stockMinimo: 20,
            descripcion: 'Tapabocas de 3 capas para protección respiratoria en procedimientos clínicos.',
            imagen: 'imagenes/tapabocas.jpg',
            activo: true,
            creadoEn: now()
        },
        {
            id: 'prd_resina',
            nombre: 'Resina Fotocurable Kit x4',
            categoriaId: 'cat_odo',
            precio: 186000,
            stock: 36,
            stockMinimo: 8,
            descripcion: 'Kit de resinas para restauraciones estéticas con excelente pulido.',
            imagen: 'imagenes/bolsasesterilizacion.jpg',
            activo: true,
            creadoEn: now()
        },
        {
            id: 'prd_lampara',
            nombre: 'Lámpara de Fotocurado LED',
            categoriaId: 'cat_med',
            precio: 320000,
            stock: 16,
            stockMinimo: 4,
            descripcion: 'Lámpara LED de alta intensidad para fotopolimerización en restauraciones odontológicas.',
            imagen: 'imagenes/ChatGPT Image 13 feb 2026, 01_00_37 a.m..png',
            activo: true,
            creadoEn: now()
        },
        {
            id: 'prd_espejos',
            nombre: 'Kit Espejos Dentales x12',
            categoriaId: 'cat_odo',
            precio: 98000,
            stock: 28,
            stockMinimo: 6,
            descripcion: 'Set de espejos dentales con mango antideslizante para revisión y diagnóstico clínico.',
            imagen: 'imagenes/ChatGPT Image 13 feb 2026, 01_00_42 a.m..png',
            activo: true,
            creadoEn: now()
        },
        {
            id: 'prd_succion',
            nombre: 'Sistema de Succión Quirúrgica Dental',
            categoriaId: 'cat_med',
            precio: 780000,
            stock: 9,
            stockMinimo: 2,
            descripcion: 'Equipo de succión para control eficiente de fluidos durante procedimientos odontológicos.',
            imagen: 'imagenes/ChatGPT Image 13 feb 2026, 01_00_45 a.m..png',
            activo: true,
            creadoEn: now()
        },
        {
            id: 'prd_kitprofilaxis',
            nombre: 'Kit de Profilaxis Completo',
            categoriaId: 'cat_odo',
            precio: 145000,
            stock: 22,
            stockMinimo: 5,
            descripcion: 'Kit para profilaxis con accesorios de limpieza, pulido y mantenimiento preventivo.',
            imagen: 'imagenes/ChatGPT Image 13 feb 2026, 01_00_59 a.m..png',
            activo: true,
            creadoEn: now()
        }
    ];

    const migrateCategories = () => {
        const categories = getCategories();
        if (!categories.length) return;

        let changed = false;
        const migrated = categories.map((category) => {
            if (category.id === 'cat_med' && category.nombre === 'Médicos') {
                changed = true;
                return {
                    ...category,
                    nombre: 'Instrumental odontológico',
                    descripcion: 'Instrumental y equipos para práctica dental'
                };
            }

            if (category.id === 'cat_odo' && category.nombre === 'Odontológicos') {
                changed = true;
                return {
                    ...category,
                    nombre: 'Odontología general',
                    descripcion: 'Materiales y consumibles para salud oral'
                };
            }

            if (category.id === 'cat_med' && category.nombre === 'Médico clínico') {
                changed = true;
                return {
                    ...category,
                    nombre: 'Instrumental odontológico',
                    descripcion: 'Instrumental y equipos para práctica dental'
                };
            }

            if (category.id === 'cat_odo' && category.nombre === 'Salud oral') {
                changed = true;
                return {
                    ...category,
                    nombre: 'Odontología general',
                    descripcion: 'Materiales y consumibles para salud oral'
                };
            }

            return category;
        });

        if (changed) saveCategories(migrated);
    };

    const ensureDemoUser = () => {
        const users = getUsers();
        if (!users.length) return;

        const hasDemo = users.some((user) => user.email.toLowerCase() === 'demo@byr.com');
        if (hasDemo) return;

        users.push({
            id: 'usr_demo',
            nombre: 'Usuario Demo',
            email: 'demo@byr.com',
            password: 'demo',
            rol: 'client',
            telefono: '+57 3004444444',
            direccion: 'Cuenta de pruebas',
            creadoEn: now()
        });

        saveUsers(users);
    };

    const ensureAdminUser = () => {
        const users = getUsers();
        if (!users.length) return;

        const hasAdmin = users.some((user) => user.email.toLowerCase() === 'admin@byr.com');
        if (hasAdmin) return;

        users.unshift({
            id: 'usr_admin',
            nombre: 'Administrador BYR',
            email: 'admin@byr.com',
            password: 'Admin123*',
            rol: 'administrator',
            telefono: '+57 3001111111',
            direccion: 'Sede Principal BYR',
            creadoEn: now()
        });

        saveUsers(users);
    };

    const normalizeUserRoles = () => {
        const users = getUsers();
        if (!users.length) return;

        const validRoles = ['administrator', 'employee', 'client'];
        let changed = false;

        const normalized = users.map((user) => {
            const currentRole = (user.rol || '').toString().toLowerCase();
            const role = (currentRole === 'user' || currentRole === 'usuario') ? 'client' : currentRole;

            if (!validRoles.includes(role)) {
                changed = true;
                return { ...user, rol: 'client' };
            }

            if (role !== user.rol) {
                changed = true;
                return { ...user, rol: role };
            }

            return user;
        });

        if (changed) saveUsers(normalized);
    };

    const ensureCatalogProducts = () => {
        const products = getProducts();
        if (!products.length) return;

        const defaults = buildDefaultProducts();
        const existingIds = new Set(products.map((product) => product.id));
        const missingProducts = defaults.filter((product) => !existingIds.has(product.id));

        if (!missingProducts.length) return;
        saveProducts([...products, ...missingProducts]);
    };

    const init = () => {
        if (!localStorage.getItem(KEYS.categories)) {
            saveCategories([
                { id: 'cat_odo', nombre: 'Odontología general', descripcion: 'Materiales y consumibles para salud oral', creadoEn: now() },
                { id: 'cat_med', nombre: 'Instrumental odontológico', descripcion: 'Instrumental y equipos para práctica dental', creadoEn: now() },
                { id: 'cat_bio', nombre: 'Bioseguridad', descripcion: 'Protección y esterilización', creadoEn: now() }
            ]);
        }

        migrateCategories();

        if (!localStorage.getItem(KEYS.products)) {
            saveProducts(buildDefaultProducts());
        }

        if (!localStorage.getItem(KEYS.users)) {
            saveUsers([
                {
                    id: 'usr_admin',
                    nombre: 'Administrador BYR',
                    email: 'admin@byr.com',
                    password: 'Admin123*',
                    rol: 'administrator',
                    telefono: '+57 3001111111',
                    direccion: 'Sede Principal BYR',
                    creadoEn: now()
                },
                {
                    id: 'usr_employee',
                    nombre: 'Empleado BYR',
                    email: 'empleado@byr.com',
                    password: 'Empleado123*',
                    rol: 'employee',
                    telefono: '+57 3002222222',
                    direccion: 'Bodega BYR',
                    creadoEn: now()
                },
                {
                    id: 'usr_client',
                    nombre: 'Cliente Demo',
                    email: 'cliente@byr.com',
                    password: 'Cliente123*',
                    rol: 'client',
                    telefono: '+57 3003333333',
                    direccion: 'Clínica Demo',
                    creadoEn: now()
                },
                {
                    id: 'usr_demo',
                    nombre: 'Usuario Demo',
                    email: 'demo@byr.com',
                    password: 'demo',
                    rol: 'client',
                    telefono: '+57 3004444444',
                    direccion: 'Cuenta de pruebas',
                    creadoEn: now()
                }
            ]);
        }

        ensureDemoUser();
        ensureAdminUser();
        normalizeUserRoles();
        ensureCatalogProducts();

        if (!localStorage.getItem(KEYS.movements)) saveMovements([]);
        if (!localStorage.getItem(KEYS.orders)) saveOrders([]);
        if (!localStorage.getItem(KEYS.cart)) write(KEYS.cart, {});
    };

    return {
        KEYS,
        now,
        makeId,
        init,
        getUsers,
        saveUsers,
        getProducts,
        saveProducts,
        getCategories,
        saveCategories,
        getMovements,
        saveMovements,
        getOrders,
        saveOrders,
        getSession,
        setSession,
        clearSession,
        getCartByUser,
        saveCartByUser,
        clearCartByUser
    };
})();
