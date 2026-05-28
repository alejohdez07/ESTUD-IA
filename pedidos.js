window.BYR = window.BYR || {};

BYR.Pedidos = (() => {
    const { Storage, Auth, Inventario, Api } = BYR;

    // ── Mapeo API → formato local ──────────────────────────────────────────

    const mapPedidoResp = (p) => ({
        id: p.referencia,                           // referencia string = clave local
        _apiId: p.id,                               // ID numérico backend
        clienteId: p.clienteEmail || p.referencia,  // los pedidos API usan email
        clienteNombre: p.clienteNombre || 'N/D',
        items: (p.items || []).map((i) => ({
            productId: i.productoId ? `prd_${i.productoId}` : null,
            nombre: i.nombre,
            precio: Number(i.precio),
            quantity: i.cantidad,
            subtotal: Number(i.subtotal)
        })),
        total: Number(p.total),
        estado: p.estado || 'Pendiente',
        pagoConfirmado: !!p.pagoConfirmado,
        stockAplicado: p.estado === 'En preparación' || p.estado === 'Enviado' || p.estado === 'Entregado',
        metodoPago: p.metodoPago || '',
        wompiLinkId: p.wompiLinkId || null,
        fecha: p.creadoEn
    });

    /**
     * Sincroniza los pedidos desde el backend al caché local (byr_pedidos).
     * Se llama desde app.js al navegar a ordersView o dashboardView.
     */
    const syncOrders = async (user) => {
        if (!user) return;

        const isAdmin = Auth.hasRole(user, ['administrator']);
        const email = isAdmin ? null : user.email;

        const pedidos = await Api.getPedidos(email, isAdmin);
        const mapped = pedidos.map(mapPedidoResp);

        // Conservar pedidos locales que el backend aún no conoce (sync pendiente)
        const localOrders = Storage.getOrders();
        const backendIds = new Set(mapped.map((o) => o.id));
        const localOnly = localOrders.filter((o) => !backendIds.has(o.id));

        // Si el frontend ya confirmó el pago (pagoConfirmado:true), conservar el estado
        // local: el backend puede tardar en reflejar el cambio por latencia del webhook.
        const merged = mapped.map((backendOrder) => {
            const local = localOrders.find((o) => o.id === backendOrder.id);
            return (local?.pagoConfirmado === true) ? local : backendOrder;
        });

        Storage.saveOrders([...localOnly, ...merged]);
    };

    // ── Lecturas síncronas (desde caché) ───────────────────────────────────

    const getOrdersByUser = (user) => {
        if (!user) return [];

        const orders = Storage.getOrders();
        const filtered = Auth.hasRole(user, ['administrator'])
            ? orders
            : orders.filter((order) =>
                order.clienteId === user.id ||
                order.clienteId === user.email
            );

        return filtered.map((order) => ({
            ...order,
            clienteNombre: order.clienteNombre || user.nombre || 'N/D'
        }));
    };

    // ── Actualización de estado ────────────────────────────────────────────

    const updateOrderStatus = async (user, orderId, status) => {
        if (!Auth.hasRole(user, ['administrator'])) {
            throw new Error('Solo el administrador puede gestionar estados de pedidos.');
        }

        const validStatuses = ['Pendiente', 'En preparación', 'Enviado', 'Entregado', 'Cancelado'];
        if (!validStatuses.includes(status)) throw new Error('Estado no válido.');

        // Llamar al backend primero
        await Api.updateEstadoPedido(orderId, status);

        // Actualizar caché local
        const orders = Storage.getOrders();
        const index = orders.findIndex((order) => order.id === orderId);
        if (index < 0) return;

        const currentOrder = { ...orders[index] };
        const nextOrder = { ...currentOrder };

        const confirmedStatuses = ['En preparación', 'Enviado', 'Entregado'];

        if (status === 'Cancelado' && currentOrder.stockAplicado) {
            Inventario.revertSaleFromOrder(user, currentOrder);
            nextOrder.stockAplicado = false;
            nextOrder.pagoConfirmado = false;
        }

        if (confirmedStatuses.includes(status) && !currentOrder.stockAplicado) {
            const orderItems = currentOrder.items.map((item) => ({
                productId: item.productId,
                nombre: item.nombre,
                quantity: item.quantity
            }));
            Inventario.applySaleFromOrder(user, orderItems);
            nextOrder.stockAplicado = true;
            nextOrder.pagoConfirmado = true;
        }

        if (status === 'Pendiente') nextOrder.pagoConfirmado = false;

        nextOrder.estado = status;
        orders[index] = nextOrder;
        Storage.saveOrders(orders);
    };

    return {
        getOrdersByUser,
        updateOrderStatus,
        syncOrders,
        mapPedidoResp
    };
})();

