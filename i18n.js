/**
 * Sistema Multi-idioma
 * Soporte ES / EN con almacenamiento de preferencia
 */

const I18n = (() => {
    const languages = ['es', 'en'];
    const currentLang = localStorage.getItem('byr_lang') || 'es';

    const translations = {
        es: {
            // Navbar
            'dashboard': 'Dashboard',
            'catalog': 'Catálogo',
            'inventory': 'Inventario',
            'cart': 'Carrito',
            'orders': 'Pedidos',
            'profile': 'Perfil',
            'signin': 'Ingresar',
            'signout': 'Cerrar sesión',
            
            // Productos
            'add_to_cart': 'Agregar al carrito',
            'price': 'Precio',
            'stock': 'Stock',
            'minimum': 'Mínimo',
            'actions': 'Acciones',
            'edit': 'Editar',
            'delete': 'Eliminar',
            'create': 'Crear',
            'save': 'Guardar',
            'cancel': 'Cancelar',
            
            // Pedidos
            'order_status': 'Estado del Pedido',
            'pending': 'Pendiente',
            'preparing': 'En preparación',
            'shipped': 'Enviado',
            'delivered': 'Entregado',
            'canceled': 'Cancelado',
            'total': 'Total',
            'date': 'Fecha',
            
            // Mensajes
            'welcome': 'Bienvenido',
            'success': 'Éxito',
            'error': 'Error',
            'warning': 'Advertencia',
            'confirm_delete': '¿Está seguro de que desea eliminar esto?',
            'loading': 'Cargando...',
            'no_data': 'Sin datos disponibles'
        },
        en: {
            // Navbar
            'dashboard': 'Dashboard',
            'catalog': 'Catalog',
            'inventory': 'Inventory',
            'cart': 'Cart',
            'orders': 'Orders',
            'profile': 'Profile',
            'signin': 'Sign In',
            'signout': 'Sign Out',
            
            // Products
            'add_to_cart': 'Add to Cart',
            'price': 'Price',
            'stock': 'Stock',
            'minimum': 'Minimum',
            'actions': 'Actions',
            'edit': 'Edit',
            'delete': 'Delete',
            'create': 'Create',
            'save': 'Save',
            'cancel': 'Cancel',
            
            // Orders
            'order_status': 'Order Status',
            'pending': 'Pending',
            'preparing': 'Preparing',
            'shipped': 'Shipped',
            'delivered': 'Delivered',
            'canceled': 'Canceled',
            'total': 'Total',
            'date': 'Date',
            
            // Messages
            'welcome': 'Welcome',
            'success': 'Success',
            'error': 'Error',
            'warning': 'Warning',
            'confirm_delete': 'Are you sure you want to delete this?',
            'loading': 'Loading...',
            'no_data': 'No data available'
        }
    };

    const t = (key, lang = currentLang) => {
        return translations[lang]?.[key] || translations['es'][key] || key;
    };

    const setLanguage = (lang) => {
        if (!languages.includes(lang)) return;
        localStorage.setItem('byr_lang', lang);
        location.reload(); // Recarga para aplicar cambios
    };

    const getLanguage = () => {
        return localStorage.getItem('byr_lang') || 'es';
    };

    const getLanguages = () => languages;

    // Traducir atributos HTML
    const translatePage = () => {
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            el.textContent = t(key);
        });

        document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
            const key = el.getAttribute('data-i18n-placeholder');
            el.placeholder = t(key);
        });
    };

    return {
        t,
        setLanguage,
        getLanguage,
        getLanguages,
        translatePage
    };
})();
