window.BYR = window.BYR || {};

BYR.App = (() => {
    const { Storage, Auth, Inventario, Carrito, Pedidos, Api } = BYR;

    const state = {
        currentView: 'catalogView',
        selectedProductId: null,
        selectedUserId: null,
        checkoutModal: null,
        miniCartPanel: null,
        authOverlayModal: null,
        userAdminModal: null,
        productModal: null,
        categoryModal: null,
        pendingCheckout: false,
        allowOverlaySkip: true
    };

    const formatCurrency = (value) => {
        return new Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 }).format(value);
    };

    const roleName = (role) => {
        const map = {
            administrator: 'Administrador',
            employee: 'Empleado',
            client: 'Cliente'
        };
        return map[role] || 'Invitado';
    };

    const showAlert = (message, type = 'success') => {
        const container = document.getElementById('alertContainer');
        const id = `alert_${Date.now()}`;
        container.innerHTML = `
            <div id="${id}" class="alert alert-${type} alert-dismissible fade show" role="alert">
                ${message}
                <button type="button" class="btn-close" data-bs-dismiss="alert"></button>
            </div>
        `;
        setTimeout(() => {
            const element = document.getElementById(id);
            if (element) element.remove();
        }, 3500);
    };

    const getCurrentUser = () => Auth.getCurrentUser();

    /**
     * Sincroniza TODOS los datos posibles desde el backend (MySQL) al caché local.
     * - Productos y categorías: siempre (endpoints públicos).
     * - Pedidos: si el usuario está autenticado.
     * - Usuarios: si el usuario es administrador.
     * Si el backend no está disponible, la app continúa con datos locales.
     */
    const syncFromApi = async () => {
        try {
            const [productos, categorias] = await Promise.all([
                Api.getProductos(),
                Api.getCategorias()
            ]);

            Storage.saveProducts(productos.map(Inventario.mapProductoResp));
            Storage.saveCategories(categorias.map(Inventario.mapCategoriaResp));
        } catch {
            // Backend no disponible: mantener datos locales
        }

        const user = getCurrentUser();
        if (!user) return;

        // Sincronizar pedidos del usuario autenticado
        try {
            await Pedidos.syncOrders(user);
        } catch { /* sin impacto en la navegación */ }

        // Sincronizar lista de usuarios (solo admin)
        if (Auth.hasRole(user, ['administrator'])) {
            try {
                await Auth.syncUsers();
            } catch { /* sin impacto */ }
        }
    };

    const openAuthOverlay = (message, pendingCheckout = false, allowSkip = true) => {
        if (!state.authOverlayModal) return;
        if (pendingCheckout) state.pendingCheckout = true;
        state.allowOverlaySkip = allowSkip;
        document.getElementById('overlayLoginHint').textContent = message;
        document.getElementById('btnOverlaySkip').classList.toggle('d-none', !allowSkip);
        state.authOverlayModal.show();
    };

    const canAccess = (view, user) => {
        const role = user?.rol;
        if (view === 'catalogView' || view === 'authView' || view === 'cartView') return true;
        if (view === 'dashboardView' || view === 'inventoryView') return role === 'administrator' || role === 'employee';
        if (view === 'ordersView' || view === 'profileView') return !!user;
        return false;
    };

    const showView = (viewId) => {
        const user = getCurrentUser();
        if (!canAccess(viewId, user)) {
            showAlert('No tienes permisos para acceder a esa vista.', 'warning');
            state.currentView = user ? 'catalogView' : 'authView';
        } else {
            state.currentView = viewId;
        }

        document.querySelectorAll('.app-view').forEach((view) => view.classList.add('d-none'));
        document.getElementById(state.currentView).classList.remove('d-none');

        updateNavByRole();

        document.querySelectorAll('#menuViews .nav-link').forEach((item) => item.classList.remove('active'));
        const activeMenu = document.querySelector(`#menuViews .nav-link[data-view="${state.currentView}"]`);
        if (activeMenu) activeMenu.classList.add('active');

        // Sincronizar desde MySQL al navegar a vistas que necesitan datos frescos
        const viewsQueNecesitanSync = ['catalogView', 'inventoryView', 'dashboardView', 'ordersView'];
        if (viewsQueNecesitanSync.includes(state.currentView)) {
            renderAll(); // Render inmediato con datos en caché
            syncFromApi().then(() => renderAll()); // Re-render con datos frescos
        } else {
            renderAll();
        }
    };

    const updateNavByRole = () => {
        const user = getCurrentUser();
        const role = user?.rol;

        const visibleMap = {
            guest: ['catalogView', 'cartView'],
            administrator: ['dashboardView', 'catalogView', 'inventoryView', 'ordersView', 'profileView'],
            employee: ['dashboardView', 'catalogView', 'inventoryView', 'profileView'],
            client: ['catalogView', 'cartView', 'ordersView', 'profileView']
        };

        const allowed = visibleMap[role || 'guest'];
        document.querySelectorAll('#menuViews .nav-link').forEach((item) => {
            const view = item.getAttribute('data-view');
            item.closest('.nav-item').classList.toggle('d-none', !allowed.includes(view));
        });

        document.getElementById('btnLogout').classList.toggle('d-none', !user);
        document.getElementById('btnGoAuth').classList.toggle('d-none', !!user);
        document.getElementById('sessionInfo').textContent = user ? `${user.nombre} · ${roleName(user.rol)}` : 'Sin sesión';
        document.getElementById('roleBadge').textContent = roleName(role);
    };

    const renderDashboard = () => {
        const user = getCurrentUser();
        if (!canAccess('dashboardView', user)) return;

        const data = Inventario.getDashboardData();

        document.getElementById('dashboardCards').innerHTML = `
            <div class="col-md-3"><div class="card border-0 shadow-sm"><div class="card-body"><small>Total productos</small><h4>${data.totalProducts}</h4></div></div></div>
            <div class="col-md-3"><div class="card border-0 shadow-sm"><div class="card-body"><small>Bajo stock</small><h4>${data.lowStockCount}</h4></div></div></div>
            <div class="col-md-3"><div class="card border-0 shadow-sm"><div class="card-body"><small>Pedidos</small><h4>${data.totalOrders}</h4></div></div></div>
            <div class="col-md-3"><div class="card border-0 shadow-sm"><div class="card-body"><small>Total ventas</small><h4>${formatCurrency(data.totalSales)}</h4></div></div></div>
        `;

        document.getElementById('lowStockBody').innerHTML = data.lowStock.length
            ? data.lowStock.map((item) => `<tr><td>${item.nombre}</td><td>${item.stock}</td><td>${item.stockMinimo}</td></tr>`).join('')
            : '<tr><td colspan="3" class="text-center text-muted">Sin alertas de stock.</td></tr>';

        document.getElementById('topSalesBody').innerHTML = data.topSelling.length
            ? data.topSelling.map((item) => `<tr><td>${item.nombre}</td><td>${item.quantity}</td></tr>`).join('')
            : '<tr><td colspan="2" class="text-center text-muted">Aún no hay ventas.</td></tr>';
    };

    const renderCatalog = () => {
        const user = getCurrentUser();
        const showStockInCatalog = user?.rol === 'administrator';
        const categories = Storage.getCategories();
        const products = Inventario.getProductsDetailed();
        const categoryFilter = document.getElementById('catalogCategoryFilter');

        const previousCategory = categoryFilter.value || 'all';
        categoryFilter.innerHTML = `<option value="all">Todas</option>${categories
            .map((category) => `<option value="${category.id}">${category.nombre}</option>`)
            .join('')}`;
        categoryFilter.value = categories.some((category) => category.id === previousCategory) ? previousCategory : 'all';

        const featuredNewGrid = document.getElementById('featuredNewGrid');
        const topCategoryChips = document.getElementById('topCategoryChips');
        const topSellingGrid = document.getElementById('topSellingGrid');

        const newestProducts = [...products]
            .sort((a, b) => new Date(b.creadoEn || 0) - new Date(a.creadoEn || 0))
            .slice(0, 4);

        if (featuredNewGrid) {
            featuredNewGrid.innerHTML = newestProducts.length
                ? newestProducts.map((product) => `
                    <div class="col-md-6 col-xl-3">
                        <div class="card h-100 shadow-sm">
                            ${product.imagen ? `<img src="${product.imagen}" class="card-img-top product-image" alt="${product.nombre}">` : ''}
                            <div class="card-body d-flex flex-column">
                                <span class="badge text-bg-light border mb-2 align-self-start">Nuevo</span>
                                <h6 class="mb-1">${product.nombre}</h6>
                                <p class="small text-muted mb-2">${product.categoriaNombre}</p>
                                <strong class="mb-3">${formatCurrency(product.precio)}</strong>
                                ${showStockInCatalog ? `<p class="small ${product.stock <= product.stockMinimo ? 'text-danger' : 'text-success'} mb-2">Stock: ${product.stock}</p>` : ''}
                                <button class="btn btn-primary btn-sm mt-auto" data-action="add-cart" data-id="${product.id}" ${product.stock <= 0 ? 'disabled' : ''}>Agregar</button>
                            </div>
                        </div>
                    </div>
                `).join('')
                : '<div class="col-12"><div class="alert alert-secondary mb-0">Aún no hay productos nuevos.</div></div>';
        }

        if (topCategoryChips) {
            topCategoryChips.innerHTML = categories
                .map((category) => `<button class="btn btn-outline-primary btn-sm" data-action="quick-category" data-category="${category.id}">${category.nombre}</button>`)
                .join('');
        }

        if (topSellingGrid) {
            const soldMap = {};
            Storage.getOrders().forEach((order) => {
                order.items.forEach((item) => {
                    soldMap[item.productId] = (soldMap[item.productId] || 0) + item.quantity;
                });
            });

            const topSelling = Object.entries(soldMap)
                .map(([productId, quantity]) => {
                    const product = products.find((productRow) => productRow.id === productId);
                    return product ? { ...product, sold: quantity } : null;
                })
                .filter(Boolean)
                .sort((a, b) => b.sold - a.sold)
                .slice(0, 4);

            topSellingGrid.innerHTML = topSelling.length
                ? topSelling.map((product) => `
                    <div class="col-md-6 col-xl-3">
                        <div class="card h-100 shadow-sm border-0 top-selling-card">
                            <div class="card-body d-flex flex-column">
                                <span class="small text-muted mb-2">Vendidos: ${product.sold}</span>
                                <h6 class="mb-1">${product.nombre}</h6>
                                <p class="small text-muted mb-2">${product.categoriaNombre}</p>
                                <strong class="mb-3">${formatCurrency(product.precio)}</strong>
                                ${showStockInCatalog ? `<p class="small ${product.stock <= product.stockMinimo ? 'text-danger' : 'text-success'} mb-2">Stock: ${product.stock}</p>` : ''}
                                <button class="btn btn-outline-primary btn-sm mt-auto" data-action="add-cart" data-id="${product.id}" ${product.stock <= 0 ? 'disabled' : ''}>Comprar</button>
                            </div>
                        </div>
                    </div>
                `).join('')
                : '<div class="col-12"><div class="alert alert-light border mb-0">Todavía no hay ventas para mostrar más vendidos.</div></div>';
        }

        const term = document.getElementById('catalogSearch').value.trim().toLowerCase();
        const selectedCategory = categoryFilter.value || 'all';

        const filtered = products.filter((product) => {
            const byCategory = selectedCategory === 'all' || product.categoriaId === selectedCategory;
            const bySearch = product.nombre.toLowerCase().includes(term);
            return byCategory && bySearch;
        });

        document.getElementById('catalogGrid').innerHTML = filtered.length
            ? filtered.map((product) => `
                <div class="col-md-6 col-xl-4">
                    <div class="card h-100 shadow-sm">
                        ${product.imagen ? `<img src="${product.imagen}" class="card-img-top product-image" alt="${product.nombre}">` : ''}
                        <div class="card-body d-flex flex-column">
                            <span class="badge text-bg-secondary align-self-start mb-2">${product.categoriaNombre}</span>
                            <h5 class="card-title">${product.nombre}</h5>
                            <p class="small text-muted">${product.descripcion}</p>
                            <p class="mb-2"><strong>${formatCurrency(product.precio)}</strong></p>
                            ${showStockInCatalog ? `<p class="small ${product.stock <= product.stockMinimo ? 'text-danger' : 'text-success'} mb-2">Stock: ${product.stock}</p>` : ''}
                            <button class="btn btn-primary mt-auto btn-sm" data-action="add-cart" data-id="${product.id}" ${product.stock <= 0 ? 'disabled' : ''}>
                                Agregar al carrito
                            </button>
                        </div>
                    </div>
                </div>
            `).join('')
            : '<div class="col-12"><div class="alert alert-secondary">No se encontraron productos.</div></div>';

        const cartCount = Carrito.getCartDetailed(user).items.reduce((sum, row) => sum + row.quantity, 0);
        document.getElementById('cartCounter').textContent = cartCount;
    };

    const fillCategorySelects = () => {
        const categories = Storage.getCategories();
        const html = categories.map((category) => `<option value="${category.id}">${category.nombre}</option>`).join('');

        document.getElementById('productCategory').innerHTML = html;
        document.getElementById('movementProduct').innerHTML = Inventario.getProductsDetailed()
            .map((product) => `<option value="${product.id}">${product.nombre}</option>`)
            .join('');
    };

    const renderInventory = () => {
        const user = getCurrentUser();
        if (!canAccess('inventoryView', user)) return;

        fillCategorySelects();

        const products = Inventario.getProductsDetailed();
        document.getElementById('inventoryBody').innerHTML = products.map((product) => `
            <tr>
                <td>${product.nombre}</td>
                <td>${product.categoriaNombre}</td>
                <td>${formatCurrency(product.precio)}</td>
                <td class="${product.stock <= product.stockMinimo ? 'text-danger fw-bold' : ''}">${product.stock}</td>
                <td>${product.stockMinimo}</td>
                <td>
                    <button class="btn btn-outline-primary btn-sm" data-action="edit-product" data-id="${product.id}" ${user.rol !== 'administrator' ? 'disabled' : ''}>Editar</button>
                    <button class="btn btn-outline-danger btn-sm" data-action="delete-product" data-id="${product.id}" ${user.rol !== 'administrator' ? 'disabled' : ''}>Eliminar</button>
                </td>
            </tr>
        `).join('');

        const movements = Inventario.getRecentMovements(40);
        document.getElementById('movementsBody').innerHTML = movements.length
            ? movements.map((movement) => `
                <tr>
                    <td>${new Date(movement.fecha).toLocaleString()}</td>
                    <td>${movement.productoNombre}</td>
                    <td><span class="badge ${movement.tipo === 'entrada' ? 'text-bg-success' : 'text-bg-warning'}">${movement.tipo}</span></td>
                    <td>${movement.cantidad}</td>
                    <td>${movement.motivo}</td>
                    <td>${movement.usuarioNombre}</td>
                </tr>
            `).join('')
            : '<tr><td colspan="6" class="text-center text-muted">Sin movimientos registrados.</td></tr>';

        document.getElementById('btnNewProduct').disabled = user.rol !== 'administrator';
        document.getElementById('btnManageCategories').disabled = user.rol !== 'administrator';
    };

    const renderCategories = () => {
        const categories = Storage.getCategories();
        document.getElementById('categoriesBody').innerHTML = categories.map((category) => `
            <tr>
                <td>${category.nombre}</td>
                <td>${category.descripcion}</td>
                <td>
                    <button class="btn btn-outline-primary btn-sm" data-action="edit-category" data-id="${category.id}">Editar</button>
                    <button class="btn btn-outline-danger btn-sm" data-action="delete-category" data-id="${category.id}">Eliminar</button>
                </td>
            </tr>
        `).join('');
    };

    const renderCart = () => {
        const user = getCurrentUser();
        if (!canAccess('cartView', user)) return;

        const { items, total } = Carrito.getCartDetailed(user);
        document.getElementById('cartBody').innerHTML = items.length
            ? items.map((item) => `
                <tr>
                    <td>${item.nombre}</td>
                    <td>${formatCurrency(item.precio)}</td>
                    <td>
                        <div class="btn-group btn-group-sm">
                            <button class="btn btn-outline-secondary" data-action="qty-down" data-id="${item.productId}">-</button>
                            <button class="btn btn-outline-secondary disabled">${item.quantity}</button>
                            <button class="btn btn-outline-secondary" data-action="qty-up" data-id="${item.productId}">+</button>
                        </div>
                    </td>
                    <td>${formatCurrency(item.subtotal)}</td>
                    <td><button class="btn btn-outline-danger btn-sm" data-action="remove-cart" data-id="${item.productId}">Quitar</button></td>
                </tr>
            `).join('')
            : '<tr><td colspan="5" class="text-center text-muted">Tu carrito está vacío.</td></tr>';

        document.getElementById('cartTotal').textContent = formatCurrency(total);
        document.getElementById('cartCounter').textContent = items.reduce((sum, row) => sum + row.quantity, 0);
    };

    const renderMiniCart = () => {
        const user = getCurrentUser();
        const { items, total } = Carrito.getCartDetailed(user);
        const panelBody = document.getElementById('miniCartItems');
        if (!panelBody) return;

        panelBody.innerHTML = items.length
            ? items.map((item) => `
                <article class="mini-cart-item">
                    <img src="${item.imagen || 'imagenes/logo.png'}" alt="${item.nombre}" class="mini-cart-thumb">
                    <div>
                        <p class="mini-cart-name">${item.nombre}</p>
                        <p class="mini-cart-price">${formatCurrency(item.subtotal)}</p>
                    </div>
                    <div class="mini-cart-controls">
                        <div class="btn-group btn-group-sm" role="group">
                            <button class="btn btn-outline-secondary" data-action="mini-qty-down" data-id="${item.productId}">-</button>
                            <button class="btn btn-outline-secondary disabled">${item.quantity}</button>
                            <button class="btn btn-outline-secondary" data-action="mini-qty-up" data-id="${item.productId}">+</button>
                        </div>
                        <button class="btn btn-link text-danger btn-sm mt-1 p-0" data-action="mini-remove" data-id="${item.productId}">Quitar</button>
                    </div>
                </article>
            `).join('')
            : '<p class="mini-cart-empty">Tu carrito está vacío.</p>';

        document.getElementById('miniCartTotal').textContent = formatCurrency(total);

        const totalItems = items.reduce((sum, row) => sum + row.quantity, 0);
        document.getElementById('miniCartCount').textContent = totalItems;
        document.getElementById('cartCounter').textContent = totalItems;
    };

    const renderOrders = () => {
        const user = getCurrentUser();
        if (!canAccess('ordersView', user)) return;

        const orders = Pedidos.getOrdersByUser(user);
        const isAdmin = user.rol === 'administrator';

        document.getElementById('ordersBody').innerHTML = orders.length
            ? orders.map((order) => `
                <tr>
                    <td>${order.id}</td>
                    <td>${new Date(order.fecha).toLocaleDateString()}</td>
                    <td>${order.clienteNombre}</td>
                    <td>${formatCurrency(order.total)}</td>
                    <td>${order.metodoPago}</td>
                    <td><span class="badge text-bg-info">${order.estado}</span></td>
                    <td>
                        ${isAdmin ? `
                            <select class="form-select form-select-sm d-inline-block w-auto" data-action="status-select" data-id="${order.id}">
                                ${['Pendiente', 'En preparación', 'Enviado', 'Entregado', 'Cancelado']
                                    .map((status) => `<option ${order.estado === status ? 'selected' : ''}>${status}</option>`).join('')}
                            </select>
                        ` : (order.metodoPago === 'Wompi' && order.estado === 'Pendiente'
                            ? `<button class="btn btn-outline-primary btn-sm" data-action="verify-wompi" data-id="${order.id}">Verificar pago</button>`
                            : '<span class="text-muted small">Sin acciones</span>')}
                    </td>
                </tr>
            `).join('')
            : '<tr><td colspan="7" class="text-center text-muted">No hay pedidos registrados.</td></tr>';
    };

    const renderProfile = () => {
        const user = getCurrentUser();
        if (!canAccess('profileView', user)) return;

        document.getElementById('profileName').value = user.nombre;
        document.getElementById('profileEmail').value = user.email;
        document.getElementById('profilePhone').value = user.telefono;
        document.getElementById('profileAddress').value = user.direccion;
        document.getElementById('profilePassword').value = '';
    };

    const renderUsersAdmin = () => {
        const user = getCurrentUser();
        const usersCard = document.getElementById('usersAdminCard');
        const usersBody = document.getElementById('usersBody');
        if (!usersCard || !usersBody) return;

        if (user?.rol !== 'administrator') {
            usersCard.classList.add('d-none');
            usersBody.innerHTML = '';
            return;
        }

        usersCard.classList.remove('d-none');

        let users = [];
        try {
            users = Auth.getUsersForAdmin(user);
        } catch (error) {
            usersBody.innerHTML = `<tr><td colspan="5" class="text-center text-danger">${error.message}</td></tr>`;
            return;
        }

        const roleLabel = {
            administrator: 'Administrador',
            employee: 'Empleado',
            client: 'Cliente'
        };

        usersBody.innerHTML = users.length
            ? users.map((row) => `
                <tr>
                    <td>${row.nombre}</td>
                    <td>${row.email}</td>
                    <td>${row.telefono}</td>
                    <td><span class="badge text-bg-secondary">${roleLabel[row.rol] || row.rol}</span></td>
                    <td>
                        <button class="btn btn-outline-primary btn-sm" data-action="edit-user" data-id="${row.id}">Editar</button>
                        <button class="btn btn-outline-danger btn-sm" data-action="delete-user" data-id="${row.id}" ${row.id === user.id ? 'disabled' : ''}>Eliminar</button>
                    </td>
                </tr>
            `).join('')
            : '<tr><td colspan="5" class="text-center text-muted">No hay usuarios registrados.</td></tr>';
    };

    const renderAll = () => {
        updateNavByRole();
        renderCatalog();
        renderDashboard();
        renderInventory();
        renderUsersAdmin();
        renderCategories();
        renderCart();
        renderMiniCart();
        renderOrders();
        renderProfile();
    };

    const bindEvents = () => {
        document.getElementById('menuViews').addEventListener('click', (event) => {
            const button = event.target.closest('[data-view]');
            if (!button) return;
            showView(button.getAttribute('data-view'));
        });

        document.getElementById('btnGoAuth').addEventListener('click', () => showView('authView'));
        document.getElementById('btnLogout').addEventListener('click', () => {
            Auth.logout();
            showAlert('Sesión cerrada correctamente.', 'info');
            showView('authView');
        });

        document.querySelectorAll('[data-auth-tab]').forEach((tab) => {
            tab.addEventListener('click', () => {
                document.querySelectorAll('[data-auth-tab]').forEach((item) => item.classList.remove('active'));
                tab.classList.add('active');

                const selected = tab.getAttribute('data-auth-tab');
                document.getElementById('loginForm').classList.toggle('d-none', selected !== 'login');
                document.getElementById('registerForm').classList.toggle('d-none', selected !== 'register');
            });
        });

        const processSuccessfulLogin = (user) => {
            if (state.authOverlayModal) {
                state.authOverlayModal.hide();
            }

            Carrito.mergeGuestCartToUser(user);
            showAlert('Inicio de sesión exitoso.', 'success');

            if (state.pendingCheckout && user.rol === 'client') {
                state.pendingCheckout = false;
                showView('cartView');
                const { items } = Carrito.getCartDetailed(user);
                if (items.length) state.checkoutModal.show();
            } else {
                state.pendingCheckout = false;
                showView('catalogView');
            }
        };

        document.getElementById('loginForm').addEventListener('submit', async (event) => {
            event.preventDefault();
            const btn = document.getElementById('btnLogin');
            const errEl = document.getElementById('loginFormError');
            errEl.classList.add('d-none');
            btn.disabled = true;
            btn.textContent = 'Entrando…';
            try {
                const user = await Auth.login({
                    email: document.getElementById('loginEmail').value,
                    password: document.getElementById('loginPassword').value
                });
                processSuccessfulLogin(user);
            } catch (error) {
                errEl.textContent = error.message || 'Credenciales incorrectas. Intenta de nuevo.';
                errEl.classList.remove('d-none');
            } finally {
                btn.disabled = false;
                btn.textContent = 'Ingresar';
            }
        });

        document.getElementById('overlayLoginForm').addEventListener('submit', async (event) => {
            event.preventDefault();
            const btn = document.getElementById('btnOverlayLogin');
            const errEl = document.getElementById('overlayLoginError');
            errEl.classList.add('d-none');
            btn.disabled = true;
            btn.textContent = 'Entrando…';
            try {
                const user = await Auth.login({
                    email: document.getElementById('overlayLoginEmail').value,
                    password: document.getElementById('overlayLoginPassword').value
                });
                processSuccessfulLogin(user);
            } catch (error) {
                errEl.textContent = error.message || 'Credenciales incorrectas. Intenta de nuevo.';
                errEl.classList.remove('d-none');
            } finally {
                btn.disabled = false;
                btn.textContent = 'Entrar';
            }
        });

        document.getElementById('btnOverlayGoRegister').addEventListener('click', () => {
            if (state.authOverlayModal) state.authOverlayModal.hide();
            showView('authView');
            const registerTab = document.querySelector('[data-auth-tab="register"]');
            if (registerTab) registerTab.click();
        });

        document.getElementById('btnOverlaySkip').addEventListener('click', () => {
            if (!state.allowOverlaySkip) return;
            if (state.authOverlayModal) state.authOverlayModal.hide();
            showView('catalogView');
        });

        document.getElementById('registerForm').addEventListener('submit', async (event) => {
            event.preventDefault();
            try {
                const user = await Auth.registerClient({
                    nombre: document.getElementById('registerName').value,
                    email: document.getElementById('registerEmail').value,
                    telefono: document.getElementById('registerPhone').value,
                    direccion: document.getElementById('registerAddress').value,
                    password: document.getElementById('registerPassword').value
                });
                Carrito.mergeGuestCartToUser(user);
                showAlert('Cuenta creada correctamente.', 'success');

                if (state.pendingCheckout) {
                    state.pendingCheckout = false;
                    showView('cartView');
                    const { items } = Carrito.getCartDetailed(user);
                    if (items.length) state.checkoutModal.show();
                } else {
                    showView('catalogView');
                }
            } catch (error) {
                showAlert(error.message, 'danger');
            }
        });

        document.getElementById('profileForm').addEventListener('submit', async (event) => {
            event.preventDefault();
            try {
                await Auth.updateProfile(getCurrentUser(), {
                    nombre: document.getElementById('profileName').value,
                    email: document.getElementById('profileEmail').value,
                    telefono: document.getElementById('profilePhone').value,
                    direccion: document.getElementById('profileAddress').value,
                    password: document.getElementById('profilePassword').value
                });
                showAlert('Perfil actualizado.', 'success');
                renderAll();
            } catch (error) {
                showAlert(error.message, 'danger');
            }
        });

        document.getElementById('btnNewUserAdmin').addEventListener('click', () => {
            state.selectedUserId = null;
            document.getElementById('userAdminModalTitle').textContent = 'Nuevo usuario';
            document.getElementById('userAdminForm').reset();
            document.getElementById('userAdminId').value = '';
            document.getElementById('userAdminRole').value = 'client';
            document.getElementById('userAdminPassword').required = true;
            state.userAdminModal.show();
        });

        document.getElementById('usersBody').addEventListener('click', async (event) => {
            const button = event.target.closest('[data-action]');
            if (!button) return;

            const action = button.getAttribute('data-action');
            const userId = button.getAttribute('data-id');

            if (action === 'edit-user') {
                try {
                    const users = Auth.getUsersForAdmin(getCurrentUser());
                    const selected = users.find((row) => row.id === userId);
                    if (!selected) return;

                    state.selectedUserId = selected.id;
                    document.getElementById('userAdminId').value = selected.id;
                    document.getElementById('userAdminName').value = selected.nombre;
                    document.getElementById('userAdminEmail').value = selected.email;
                    document.getElementById('userAdminPhone').value = selected.telefono;
                    document.getElementById('userAdminAddress').value = selected.direccion;
                    document.getElementById('userAdminRole').value = selected.rol;
                    document.getElementById('userAdminPassword').value = '';
                    document.getElementById('userAdminPassword').required = false;
                    document.getElementById('userAdminModalTitle').textContent = 'Editar usuario';
                    state.userAdminModal.show();
                } catch (error) {
                    showAlert(error.message, 'danger');
                }
            }

            if (action === 'delete-user') {
                if (!confirm('¿Eliminar este usuario?')) return;
                try {
                    await Auth.deleteUserByAdmin(getCurrentUser(), userId);
                    showAlert('Usuario eliminado correctamente.', 'success');
                    renderAll();
                } catch (error) {
                    showAlert(error.message, 'danger');
                }
            }
        });

        document.getElementById('userAdminForm').addEventListener('submit', async (event) => {
            event.preventDefault();
            try {
                const payload = {
                    nombre: document.getElementById('userAdminName').value,
                    email: document.getElementById('userAdminEmail').value,
                    telefono: document.getElementById('userAdminPhone').value,
                    direccion: document.getElementById('userAdminAddress').value,
                    rol: document.getElementById('userAdminRole').value,
                    password: document.getElementById('userAdminPassword').value
                };

                if (state.selectedUserId || document.getElementById('userAdminId').value) {
                    await Auth.updateUserByAdmin(getCurrentUser(), state.selectedUserId || document.getElementById('userAdminId').value, payload);
                    showAlert('Usuario actualizado correctamente.', 'success');
                } else {
                    await Auth.createUserByAdmin(getCurrentUser(), payload);
                    showAlert('Usuario creado correctamente.', 'success');
                }

                state.userAdminModal.hide();
                state.selectedUserId = null;
                renderAll();
            } catch (error) {
                showAlert(error.message, 'danger');
            }
        });

        document.getElementById('catalogCategoryFilter').addEventListener('change', renderCatalog);
        document.getElementById('catalogSearch').addEventListener('input', renderCatalog);

        document.getElementById('catalogView').addEventListener('click', (event) => {
            const addToCartButton = event.target.closest('[data-action="add-cart"]');
            if (addToCartButton) {
                try {
                    Carrito.addToCart(getCurrentUser(), addToCartButton.getAttribute('data-id'), 1);
                    showAlert('Producto agregado al carrito.', 'success');
                    renderAll();
                    if (state.miniCartPanel) state.miniCartPanel.show();
                } catch (error) {
                    showAlert(error.message, 'warning');
                }
                return;
            }

            const quickCategoryButton = event.target.closest('[data-action="quick-category"]');
            if (quickCategoryButton) {
                document.getElementById('catalogCategoryFilter').value = quickCategoryButton.getAttribute('data-category');
                renderCatalog();
                return;
            }

            if (event.target.id === 'btnSeeAllCatalog') {
                document.getElementById('catalogCategoryFilter').value = 'all';
                document.getElementById('catalogSearch').value = '';
                renderCatalog();
            }
        });

        document.getElementById('btnNewProduct').addEventListener('click', () => {
            state.selectedProductId = null;
            document.getElementById('productModalTitle').textContent = 'Nuevo producto';
            document.getElementById('productForm').reset();
            state.productModal.show();
        });

        document.getElementById('inventoryBody').addEventListener('click', async (event) => {
            const actionButton = event.target.closest('[data-action]');
            if (!actionButton) return;

            const action = actionButton.getAttribute('data-action');
            const id = actionButton.getAttribute('data-id');
            const user = getCurrentUser();

            if (action === 'edit-product') {
                const user = getCurrentUser();
                if (user.rol !== 'administrator') {
                    showAlert('Solo administradores pueden editar productos.', 'warning');
                    return;
                }
                const product = Storage.getProducts().find((item) => item.id === id);
                if (!product) return;
                state.selectedProductId = id;
                document.getElementById('productModalTitle').textContent = 'Editar producto';
                document.getElementById('productId').value = product.id;
                document.getElementById('productName').value = product.nombre;
                document.getElementById('productCategory').value = product.categoriaId;
                document.getElementById('productPrice').value = product.precio;
                document.getElementById('productStock').value = product.stock;
                document.getElementById('productMinStock').value = product.stockMinimo;
                document.getElementById('productImage').value = product.imagen || '';
                document.getElementById('productDescription').value = product.descripcion;
                state.productModal.show();
            }

            if (action === 'delete-product') {
                if (user.rol !== 'administrator') {
                    showAlert('Solo administradores pueden eliminar productos.', 'warning');
                    return;
                }
                if (!confirm('¿Eliminar este producto?')) return;
                try {
                    const producto = Storage.getProducts().find(p => p.id === id);
                    await Inventario.deleteProduct(user, id);
                    Audit.log(user, 'DELETE_PRODUCT', {
                        entidad: 'producto',
                        entidadId: id,
                        cambios: { nombre: { viejo: producto?.nombre, nuevo: 'ELIMINADO' } },
                        nota: 'Producto eliminado por administrador'
                    });
                    showAlert('Producto eliminado.', 'success');
                    renderAll();
                } catch (error) {
                    showAlert(error.message, 'danger');
                }
            }
        });

        document.getElementById('productForm').addEventListener('submit', async (event) => {
            event.preventDefault();
            const user = getCurrentUser();
            if (user.rol !== 'administrator') {
                showAlert('Solo administradores pueden crear o editar productos.', 'warning');
                return;
            }
            const payload = {
                nombre: document.getElementById('productName').value,
                categoriaId: document.getElementById('productCategory').value,
                precio: document.getElementById('productPrice').value,
                stock: document.getElementById('productStock').value,
                stockMinimo: document.getElementById('productMinStock').value,
                imagen: document.getElementById('productImage').value,
                descripcion: document.getElementById('productDescription').value
            };

            try {
                if (state.selectedProductId) {
                    const productoViejo = Storage.getProducts().find(p => p.id === state.selectedProductId);
                    await Inventario.updateProduct(user, state.selectedProductId, payload);
                    Audit.log(user, 'UPDATE_PRODUCT', {
                        entidad: 'producto',
                        entidadId: state.selectedProductId,
                        cambios: {
                            precio: { viejo: productoViejo?.precio, nuevo: payload.precio },
                            stock: { viejo: productoViejo?.stock, nuevo: payload.stock }
                        },
                        nota: 'Producto actualizado'
                    });
                    showAlert('Producto actualizado.', 'success');
                } else {
                    const productoNuevo = await Inventario.createProduct(user, payload);
                    Audit.log(user, 'CREATE_PRODUCT', {
                        entidad: 'producto',
                        entidadId: productoNuevo?.id,
                        cambios: { nuevo: payload.nombre },
                        nota: 'Nuevo producto creado'
                    });
                    showAlert('Producto creado.', 'success');
                }
                state.productModal.hide();
                renderAll();
            } catch (error) {
                showAlert(error.message, 'danger');
            }
        });

        document.getElementById('btnManageCategories').addEventListener('click', () => {
            state.categoryModal.show();
            renderCategories();
        });

        document.getElementById('categoryForm').addEventListener('submit', async (event) => {
            event.preventDefault();
            const user = getCurrentUser();
            if (user.rol !== 'administrator') {
                showAlert('Solo administradores pueden crear o editar categorías.', 'warning');
                return;
            }
            const id = document.getElementById('categoryId').value;
            const payload = {
                nombre: document.getElementById('categoryName').value,
                descripcion: document.getElementById('categoryDescription').value
            };

            try {
                if (id) {
                    await Inventario.updateCategory(user, id, payload);
                    showAlert('Categoría actualizada.', 'success');
                } else {
                    await Inventario.createCategory(user, payload);
                    showAlert('Categoría creada.', 'success');
                }

                document.getElementById('categoryForm').reset();
                document.getElementById('categoryId').value = '';
                renderAll();
            } catch (error) {
                showAlert(error.message, 'danger');
            }
        });

        document.getElementById('categoriesBody').addEventListener('click', async (event) => {
            const button = event.target.closest('[data-action]');
            if (!button) return;

            const action = button.getAttribute('data-action');
            const id = button.getAttribute('data-id');
            const user = getCurrentUser();
            const category = Storage.getCategories().find((item) => item.id === id);

            if (action === 'edit-category' && category) {
                if (user.rol !== 'administrator') {
                    showAlert('Solo administradores pueden editar categorías.', 'warning');
                    return;
                }
                document.getElementById('categoryId').value = category.id;
                document.getElementById('categoryName').value = category.nombre;
                document.getElementById('categoryDescription').value = category.descripcion;
            }

            if (action === 'delete-category') {
                if (user.rol !== 'administrator') {
                    showAlert('Solo administradores pueden eliminar categorías.', 'warning');
                    return;
                }
                if (!confirm('¿Eliminar categoría?')) return;
                try {
                    await Inventario.deleteCategory(getCurrentUser(), id);
                    showAlert('Categoría eliminada.', 'success');
                    renderAll();
                } catch (error) {
                    showAlert(error.message, 'danger');
                }
            }
        });

        document.getElementById('movementForm').addEventListener('submit', (event) => {
            event.preventDefault();
            try {
                Inventario.registerMovement(getCurrentUser(), {
                    productId: document.getElementById('movementProduct').value,
                    tipo: document.getElementById('movementType').value,
                    cantidad: document.getElementById('movementQty').value,
                    motivo: document.getElementById('movementReason').value,
                    nota: document.getElementById('movementNote').value
                });
                event.target.reset();
                showAlert('Movimiento registrado.', 'success');
                renderAll();
            } catch (error) {
                showAlert(error.message, 'danger');
            }
        });

        document.getElementById('cartBody').addEventListener('click', (event) => {
            const button = event.target.closest('[data-action]');
            if (!button) return;

            const action = button.getAttribute('data-action');
            const productId = button.getAttribute('data-id');
            const user = getCurrentUser();
            const cart = Carrito.getCartDetailed(user).items;
            const item = cart.find((row) => row.productId === productId);

            if (action === 'qty-up' && item) Carrito.updateQuantity(user, productId, item.quantity + 1);
            if (action === 'qty-down' && item) Carrito.updateQuantity(user, productId, item.quantity - 1);
            if (action === 'remove-cart') Carrito.removeFromCart(user, productId);

            renderAll();
        });

        document.getElementById('miniCartItems').addEventListener('click', (event) => {
            const button = event.target.closest('[data-action]');
            if (!button) return;

            const action = button.getAttribute('data-action');
            const productId = button.getAttribute('data-id');
            const user = getCurrentUser();
            const cart = Carrito.getCartDetailed(user).items;
            const item = cart.find((row) => row.productId === productId);

            if (action === 'mini-qty-up' && item) Carrito.updateQuantity(user, productId, item.quantity + 1);
            if (action === 'mini-qty-down' && item) Carrito.updateQuantity(user, productId, item.quantity - 1);
            if (action === 'mini-remove') Carrito.removeFromCart(user, productId);

            renderAll();
        });

        document.getElementById('btnClearCart').addEventListener('click', () => {
            const user = getCurrentUser();
            Carrito.clearCart(user);
            renderAll();
        });

        const attemptCheckout = () => {
            const user = getCurrentUser();
            if (!user) {
                showAlert('Para pagar debes iniciar sesión o registrarte.', 'warning');
                openAuthOverlay('Para finalizar tu compra, inicia sesión para identificar al comprador.', true, false);
                return;
            }

            if (user.rol !== 'client') {
                showAlert('Solo un usuario cliente puede finalizar la compra.', 'warning');
                return;
            }

            const { items } = Carrito.getCartDetailed(user);
            if (!items.length) {
                showAlert('El carrito está vacío.', 'warning');
                return;
            }
            if (state.miniCartPanel) state.miniCartPanel.hide();
            state.checkoutModal.show();
        };

        document.getElementById('btnCheckout').addEventListener('click', attemptCheckout);

        document.getElementById('btnMiniCartGoCart').addEventListener('click', () => {
            if (state.miniCartPanel) state.miniCartPanel.hide();
            showView('cartView');
        });

        document.getElementById('btnMiniCartCheckout').addEventListener('click', attemptCheckout);

        document.querySelectorAll('.payment-btn').forEach((button) => {
            button.addEventListener('click', async () => {
                const method = button.getAttribute('data-payment');
                try {
                    const order = Carrito.checkout(getCurrentUser(), method);
                    state.checkoutModal.hide();

                    if (method === 'Wompi') {
                        showAlert(`Pedido <strong>${order.id}</strong> creado. Abriendo pago con Wompi…`, 'info');

                        // Esperar a que Bootstrap termine la animación de cierre del modal
                        // y limpie overflow:hidden + backdrop antes de abrir el widget.
                        await new Promise((resolve) => {
                            const el = document.getElementById('checkoutModal');
                            el.addEventListener('hidden.bs.modal', resolve, { once: true });
                            setTimeout(resolve, 600); // fallback si el evento no llega
                        });

                        // Limpiar residuos Bootstrap que bloquean el widget de Wompi
                        document.body.classList.remove('modal-open');
                        document.body.style.removeProperty('overflow');
                        document.body.style.removeProperty('padding-right');
                        document.querySelectorAll('.modal-backdrop').forEach((el) => el.remove());

                        // Subscribir SSE antes de abrir el Widget:
                        const cancelarSSE = suscribirActualizacionesPago(order.id);

                        try {
                            await BYR.Wompi.abrirWidget(
                                order.id,
                                order.total,
                                // onSuccess: pago APPROVED
                                (transaction) => {
                                    cancelarSSE();
                                    const updatedOrder = Carrito.processPaymentNotification(order.id, true);
                                    showView('ordersView');
                                    renderAll();
                                    showAlert(`Pago aprobado. Pedido <strong>${updatedOrder.id}</strong> ahora en: ${updatedOrder.estado}.`, 'success');
                                },
                                // onDeclined: DECLINED / VOIDED / ERROR
                                (transaction) => {
                                    cancelarSSE();
                                    const status = transaction?.status || 'DECLINED';
                                    Carrito.processPaymentNotification(order.id, false);
                                    showView('cartView');
                                    renderAll();
                                    showAlert(`Pago ${status}. Tus productos siguen en el carrito si deseas intentarlo de nuevo.`, 'warning');
                                },
                                // onClosed: usuario cerró el Widget sin iniciar ninguna transacción
                                () => {
                                    cancelarSSE();
                                    Carrito.processPaymentNotification(order.id, false);
                                    showView('cartView');
                                    renderAll();
                                    showAlert(
                                        'Cerraste el pago. Tus productos siguen en el carrito cuando quieras retomar.',
                                        'info'
                                    );
                                },
                                // onPending: transacción creada pero sin resolución aún
                                // el SSE queda activo esperando el webhook de Wompi
                                (transaction) => {
                                    showView('ordersView');
                                    renderAll();
                                    showAlert(
                                        `Tu pago está siendo procesado por Wompi. El pedido ` +
                                        `<strong>${order.id}</strong> se actualizará automáticamente cuando se confirme.`,
                                        'info'
                                    );
                                }
                            );
                        } catch (wompiError) {
                            // Wompi puede lanzar strings en vez de Error objects
                            const msg = (wompiError instanceof Error)
                                ? wompiError.message
                                : String(wompiError);
                            // Cancelar la orden pero el carrito queda intacto (nunca se vació)
                            Carrito.processPaymentNotification(order.id, false);
                            showView('cartView');
                            renderAll();
                            const esErrorRed = msg.includes('Failed to fetch') ||
                                               msg.includes('NetworkError') ||
                                               msg.includes('net::');
                            showAlert(
                                esErrorRed
                                    ? 'No se pudo conectar con el backend (localhost:8081). ' +
                                      'Asegúrate de que el servidor Spring Boot esté corriendo y MySQL activo. ' +
                                      'Tus productos siguen en el carrito.'
                                    : `Error al abrir pago Wompi: ${msg} Tus productos siguen en el carrito.`,
                                'danger'
                            );
                        }
                    } else {
                        Carrito.simulateGatewayRedirect(method);
                        showAlert(`Pedido ${order.id} en estado Pendiente mientras llega confirmación de pago.`, 'info');
                        showView('ordersView');

                        setTimeout(() => {
                            try {
                                const approved = Math.random() >= 0.35;
                                const updatedOrder = Carrito.processPaymentNotification(order.id, approved);

                                if (updatedOrder.estado === 'En preparación') {
                                    showAlert(`Pago confirmado para ${updatedOrder.id}. Estado actualizado a En preparación.`, 'success');
                                } else {
                                    showAlert(`Pago rechazado por la pasarela. Pedido ${updatedOrder.id} cancelado.`, 'warning');
                                }

                                renderAll();
                            } catch (error) {
                                showAlert(error.message, 'danger');
                            }
                        }, 2600);
                    }
                } catch (error) {
                    showAlert(error.message, 'danger');
                }
            });
        });

        document.getElementById('ordersBody').addEventListener('change', async (event) => {
            const selector = event.target.closest('[data-action="status-select"]');
            if (!selector) return;
            const orderId = selector.getAttribute('data-id');
            const status = selector.value;

            try {
                await Pedidos.updateOrderStatus(getCurrentUser(), orderId, status);
                showAlert('Estado de pedido actualizado.', 'success');
                renderAll();
            } catch (error) {
                showAlert(error.message, 'danger');
            }
        });

        // (bloque verify-wompi eliminado: el webhook notifica al frontend vía SSE)

        document.getElementById('ordersBody').addEventListener('click', async (event) => {
            const btn = event.target.closest('[data-action="verify-wompi"]');
            if (!btn) return; // ya no hay botones de este tipo; guardia de seguridad

            const orderId = btn.getAttribute('data-id');
            const linkId = btn.getAttribute('data-link');
            btn.disabled = true;
            btn.textContent = 'Verificando…';

            try {
                const linkId = btn.getAttribute('data-link');
                // Si tiene linkId (pedidos nuevos) usa el endpoint de link; si no, busca por referencia (orderId)
                const url = linkId
                    ? `http://localhost:8081/api/pagos/wompi/link/${encodeURIComponent(linkId)}/estado`
                    : `http://localhost:8081/api/pagos/wompi/verificar/${encodeURIComponent(orderId)}`;

                const response = await fetch(url);
                if (!response.ok) throw new Error(`Error ${response.status} al consultar Wompi`);
                const { status } = await response.json();

                if (status === 'APPROVED') {
                    const updatedOrder = Carrito.processPaymentNotification(orderId, true);
                    renderAll();
                    showAlert(`Pago aprobado. Pedido <strong>${updatedOrder.id}</strong> ahora en: ${updatedOrder.estado}.`, 'success');
                } else if (status === 'PENDING') {
                    showAlert('El pago aún no ha sido confirmado por Wompi. Intenta de nuevo en unos minutos.', 'info');
                    btn.disabled = false;
                    btn.textContent = 'Verificar pago';
                } else {
                    const updatedOrder = Carrito.processPaymentNotification(orderId, false);
                    renderAll();
                    showAlert(`Pago ${status}. Pedido <strong>${updatedOrder.id}</strong> cancelado.`, 'warning');
                }
            } catch (error) {
                showAlert(`No se pudo verificar el pago: ${error.message}`, 'danger');
                btn.disabled = false;
                btn.textContent = 'Verificar pago';
            }
        });
    };

    /**
     * Suscribe al SSE del backend para UN pedido específico.
     * Solo ese cliente recibe el evento cuando Wompi confirma ese pago.
     * Retorna una función cancel() para cerrar el stream antes de que llegue el evento
     * (p.ej. cuando el Widget ya resuelve el pago por su propio callback).
     */
    const suscribirActualizacionesPago = (referencia) => {
        if (!referencia || typeof EventSource === 'undefined') return () => {};

        const source = new EventSource(
            `http://localhost:8081/api/pagos/wompi/eventos/${encodeURIComponent(referencia)}`
        );
        let handled = false;

        const close = () => {
            if (!handled) { handled = true; source.close(); }
        };

        source.addEventListener('pago-actualizado', (event) => {
            if (handled) return;
            close();
            try {
                const { estado } = JSON.parse(event.data);
                const orders = Storage.getOrders();
                const idx = orders.findIndex((o) => o.id === referencia);
                if (idx < 0) return;

                orders[idx].estado = estado;
                if (estado !== 'Pendiente') orders[idx].pagoConfirmado = true;
                Storage.saveOrders(orders);
                renderAll();

                const aprobado = estado === 'En preparación';
                showAlert(
                    aprobado
                        ? `Pago confirmado por Wompi. Pedido <strong>${referencia}</strong> en: ${estado}.`
                        : `Pago rechazado por Wompi. Pedido <strong>${referencia}</strong>: ${estado}.`,
                    aprobado ? 'success' : 'warning'
                );
            } catch (_) {}
        });

        source.onerror = () => close();

        return close; // caller puede cancelar si el Widget ya resolvió el pago
    };

    const init = async () => {
        Storage.init();

        state.productModal = new bootstrap.Modal(document.getElementById('productModal'));
        state.categoryModal = new bootstrap.Modal(document.getElementById('categoryModal'));
        state.checkoutModal = new bootstrap.Modal(document.getElementById('checkoutModal'));
        state.miniCartPanel = new bootstrap.Offcanvas(document.getElementById('miniCartPanel'));
        state.authOverlayModal = new bootstrap.Modal(document.getElementById('authOverlayModal'));
        state.userAdminModal = new bootstrap.Modal(document.getElementById('userAdminModal'));

        bindEvents();
        updateNavByRole();

        // Cargar datos frescos desde MySQL antes del primer render
        await syncFromApi();

        showView('catalogView');

        if (!getCurrentUser()) {
            openInitialAuthOverlay();
        }

        // Detectar retorno desde el checkout de Wompi (solo en producción con dominio público)
        handleWompiReturn();

        // NO abrir SSE para pedidos pendientes de sesiones anteriores al iniciar:
        // cada EventSource ocupa una conexión HTTP/1.1 (límite 6 por origen).
        // Con varios pedidos de prueba acumulados se llena el pool y los fetch
        // quedan bloqueados. La verificación de pagos históricos se hace manualmente
        // con el botón "Verificar pago" en la vista de pedidos.
    };

    /**
     * Cuando Wompi redirige de vuelta a la app (solo con dominio público, no localhost)
     * incluye: ?id=<transaccionId>&ref=<orderId>
     */
    const handleWompiReturn = async () => {
        const params = new URLSearchParams(window.location.search);
        const transaccionId = params.get('id');
        const ordenId = params.get('ref');

        if (!transaccionId || !ordenId) return;

        // Limpiar los parámetros de la URL para no procesarlos dos veces
        const cleanUrl = window.location.pathname;
        history.replaceState(null, '', cleanUrl);

        showView('ordersView');
        showAlert('Verificando el estado de tu pago con Wompi…', 'info');

        try {
            const response = await fetch(`http://localhost:8081/api/pagos/wompi/transaccion/${encodeURIComponent(transaccionId)}`);
            if (!response.ok) {
                throw new Error(`Error ${response.status} al verificar transacción`);
            }
            const { status } = await response.json();
            const aprobado = status === 'APPROVED';

            const updatedOrder = Carrito.processPaymentNotification(ordenId, aprobado);
            renderAll();

            if (aprobado) {
                showAlert(`Pago aprobado para el pedido <strong>${ordenId}</strong>. Estado: En preparación.`, 'success');
            } else {
                showAlert(`El pago para el pedido <strong>${ordenId}</strong> fue ${status}. Pedido cancelado.`, 'warning');
            }
        } catch (error) {
            showAlert(`No se pudo verificar el pago: ${error.message}`, 'danger');
        }
    };

    const openInitialAuthOverlay = () => {
        if (!state.authOverlayModal) return;
        openAuthOverlay('Ingresa para personalizar tu experiencia de compra o continúa como visitante.', false, true);
    };

    return { init };
})();

document.addEventListener('DOMContentLoaded', () => {
    BYR.App.init();
});
