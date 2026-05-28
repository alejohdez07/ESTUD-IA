window.BYR = window.BYR || {};

BYR.Carrito = (() => {
    const { Storage, Auth, Inventario, Api } = BYR;
    const GUEST_CART_ID = 'guest';

    const getActorCartId = (user) => user?.id || GUEST_CART_ID;

    const getCartItems = (user) => {
        return Storage.getCartByUser(getActorCartId(user));
    };

    const getCartDetailed = (user) => {
        const cart = getCartItems(user);
        const products = Storage.getProducts();

        const items = cart
            .map((item) => {
                const product = products.find((productItem) => productItem.id === item.productId);
                if (!product) return null;
                const subtotal = product.precio * item.quantity;
                return {
                    productId: item.productId,
                    nombre: product.nombre,
                    precio: product.precio,
                    imagen: product.imagen || '',
                    stock: product.stock,
                    quantity: item.quantity,
                    subtotal
                };
            })
            .filter(Boolean);

        const total = items.reduce((sum, item) => sum + item.subtotal, 0);

        return { items, total };
    };

    const addToCart = (user, productId, quantity = 1) => {
        const product = Storage.getProducts().find((item) => item.id === productId);
        if (!product) throw new Error('Producto no encontrado.');
        if (product.stock <= 0) throw new Error('Producto sin stock.');

        const cart = getCartItems(user);
        const existing = cart.find((item) => item.productId === productId);

        if (existing) {
            existing.quantity += quantity;
        } else {
            cart.push({ productId, quantity });
        }

        Storage.saveCartByUser(getActorCartId(user), cart);
    };

    const updateQuantity = (user, productId, quantity) => {
        const cart = getCartItems(user);
        const item = cart.find((row) => row.productId === productId);
        if (!item) return;

        const safeQuantity = Number(quantity);
        if (safeQuantity <= 0) {
            const filtered = cart.filter((row) => row.productId !== productId);
            Storage.saveCartByUser(getActorCartId(user), filtered);
            return;
        }

        item.quantity = safeQuantity;
        Storage.saveCartByUser(getActorCartId(user), cart);
    };

    const removeFromCart = (user, productId) => {
        const cart = getCartItems(user).filter((item) => item.productId !== productId);
        Storage.saveCartByUser(getActorCartId(user), cart);
    };

    const clearCart = (user) => {
        Storage.clearCartByUser(getActorCartId(user));
    };

    const restoreCartFromOrder = (user, order) => {
        if (!user || !order?.items?.length) return;
        const restored = order.items.map((item) => ({
            productId: item.productId,
            quantity: item.quantity
        }));
        Storage.saveCartByUser(user.id, restored);
    };

    const mergeGuestCartToUser = (user) => {
        if (!user) return;

        const guestCart = getCartItems(null);
        if (!guestCart.length) return;

        const userCart = getCartItems(user);
        const mergedMap = {};

        [...userCart, ...guestCart].forEach((row) => {
            mergedMap[row.productId] = (mergedMap[row.productId] || 0) + row.quantity;
        });

        const merged = Object.entries(mergedMap).map(([productId, quantity]) => ({ productId, quantity }));
        Storage.saveCartByUser(user.id, merged);
        Storage.clearCartByUser(GUEST_CART_ID);
    };

    const simulateGatewayRedirect = (method) => {
        const links = {
            Wompi: 'https://wompi.co/'
        };

        const url = links[method] || 'https://wompi.co/';
        const popup = window.open(url, '_blank', 'noopener,noreferrer,width=980,height=760');
        if (!popup) {
            alert(`Redirección a Wompi: ${url}`);
        }
    };

    const checkout = (user, paymentMethod) => {
        if (!Auth.hasRole(user, ['client'])) throw new Error('Solo clientes pueden realizar compras.');

        const { items, total } = getCartDetailed(user);
        if (!items.length) throw new Error('El carrito está vacío.');

        const orders = Storage.getOrders();
        const newOrder = {
            id: Storage.makeId('ord'),
            clienteId: user.id,
            items: items.map((item) => ({
                productId: item.productId,
                nombre: item.nombre,
                precio: item.precio,
                quantity: item.quantity,
                subtotal: item.subtotal
            })),
            total,
            estado: 'Pendiente',
            pagoConfirmado: false,
            stockAplicado: false,
            metodoPago: paymentMethod,
            fecha: Storage.now()
        };

        orders.unshift(newOrder);
        Storage.saveOrders(orders);
        // El carrito se vacía solo cuando el pago sea APROBADO (en processPaymentNotification)

        // Sincronizar con MySQL en segundo plano (fire-and-forget)
        _syncNuevoPedido(newOrder, user).catch(() => {});

        return newOrder;
    };

    const _syncNuevoPedido = async (order, user) => {
        const products = Storage.getProducts();
        await Api.createPedido({
            referencia: order.id,
            clienteEmail: user.email,
            clienteNombre: user.nombre,
            total: order.total,
            metodoPago: order.metodoPago,
            items: order.items.map((i) => {
                const prod = products.find((p) => p.id === i.productId);
                return {
                    productoId: prod?._id ?? null,   // ID numérico del backend
                    nombre: i.nombre,
                    precio: i.precio,
                    cantidad: i.quantity,
                    subtotal: i.subtotal
                };
            })
        });
    };

    const processPaymentNotification = (orderId, approved) => {
        const orders = Storage.getOrders();
        const index = orders.findIndex((order) => order.id === orderId);
        if (index < 0) throw new Error('Pedido no encontrado para confirmar pago.');

        const order = { ...orders[index] };
        if (order.estado !== 'Pendiente') return order;

        if (approved) {
            try {
                if (!order.stockAplicado) {
                    const customer = Storage.getUsers().find((user) => user.id === order.clienteId) || { id: order.clienteId, nombre: 'Cliente' };
                    const orderItems = order.items.map((item) => ({
                        productId: item.productId,
                        nombre: item.nombre,
                        quantity: item.quantity
                    }));

                    Inventario.applySaleFromOrder(customer, orderItems);
                    order.stockAplicado = true;
                }

                order.estado = 'En preparación';
                order.pagoConfirmado = true;
                order.fechaConfirmacion = Storage.now();
                // Vaciar carrito solo cuando el pago es confirmado
                Storage.clearCartByUser(order.clienteId);
            } catch {
                order.estado = 'Cancelado';
                order.pagoConfirmado = false;
                order.fechaConfirmacion = Storage.now();
            }
        } else {
            order.estado = 'Cancelado';
            order.pagoConfirmado = false;
            order.fechaConfirmacion = Storage.now();
        }

        orders[index] = order;
        Storage.saveOrders(orders);

        // Sincronizar estado de pago con MySQL en segundo plano
        _syncPagoConfirmado(order.id, approved).catch(() => {});

        return order;
    };

    const _syncPagoConfirmado = async (orderId, aprobado) => {
        const token = Api.getToken ? Api.getToken() : localStorage.getItem('byr_token');
        await fetch(`${API_BASE}/api/pedidos/${encodeURIComponent(orderId)}/pago`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                ...(token ? { Authorization: `Bearer ${token}` } : {})
            },
            body: JSON.stringify({ aprobado })
        });
    };

    return {
        getCartDetailed,
        addToCart,
        updateQuantity,
        removeFromCart,
        clearCart,
        restoreCartFromOrder,
        mergeGuestCartToUser,
        simulateGatewayRedirect,
        checkout,
        processPaymentNotification,
        syncWompiLinkId: async (orderId, wompiLinkId) => {
            try {
                const token = Api.getToken ? Api.getToken() : localStorage.getItem('byr_token');
                await fetch(`${API_BASE}/api/pedidos/${encodeURIComponent(orderId)}/wompi-link`, {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        ...(token ? { Authorization: `Bearer ${token}` } : {})
                    },
                    body: JSON.stringify({ wompiLinkId })
                });
            } catch { /* ignore */ }
        }
    };
})();
