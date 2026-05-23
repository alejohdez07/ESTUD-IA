/**
 * INTEGRACIONES CON BASE DE DATOS - Ruta 96
 *
 * Backend: Java Spring Boot corriendo en http://localhost:8080
 * Autenticación: JWT (Bearer token almacenado en localStorage)
 *
 * INSTRUCCIONES DE USO:
 * 1. Iniciar el backend: mvn spring-boot:run  (dentro de backend-java/)
 * 2. Cambiar OPERATION_MODE a 'bd' para usar la base de datos real
 */

// ==========================================
// CONFIGURACIÓN
// ==========================================

// URL base del backend Spring Boot
const API_BASE = 'http://localhost:8080/api';

// Modo de operación: 'bd' (base de datos) o 'local' (localStorage)
const OPERATION_MODE = 'bd'; // Cambiado a 'bd' para usar Spring Boot

// Helper: obtener el JWT guardado
function getToken() { return localStorage.getItem('r96_jwt'); }
function saveToken(t) { localStorage.setItem('r96_jwt', t); }
function clearToken() { localStorage.removeItem('r96_jwt'); }

// Helper: cabecera Authorization con Bearer token
function authHeader() {
    const token = getToken();
    return token ? { 'Authorization': 'Bearer ' + token } : {};
}

// ==========================================
// FUNCIONES DE AUTENTICACIÓN
// ==========================================

/**
 * Registrar nuevo usuario en la BD
 */
async function apiRegisterUser(usuario, contrasena, email = '', nombre = '') {
    if (OPERATION_MODE !== 'bd') {
        console.log('[LOCAL] Simulando registro:', usuario);
        return { success: true, message: 'Usuario registrado' };
    }

    try {
        const response = await fetch(`${API_BASE}/auth/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ usuario, contrasena, correo: email, nombreCompleto: nombre })
        });
        const data = await response.json();
        if (response.ok) {
            console.log('✅ Usuario registrado:', data);
            return { success: true, message: data.message, data };
        } else {
            console.error('❌ Error en registro:', data.error);
            return { success: false, message: data.error || 'Error en registro' };
        }
    } catch (error) {
        console.error('❌ Error de red en registro:', error);
        return { success: false, message: 'Error de conexión' };
    }
}

/**
 * Login de usuario
 */
async function apiLoginUser(usuario, contrasena) {
    if (OPERATION_MODE !== 'bd') {
        console.log('[LOCAL] Simulando login:', usuario);
        // Emular login local (mantener compatibilidad)
        const users = getRegisteredUsers();
        const found = users.find(u => u.user === usuario && u.pass === contrasena);
        if (found) {
            currentUser = { user: usuario };
            saveUser(currentUser);
            return { success: true, data: { usuario, usuario_id: 1 } };
        }
        return { success: false, message: 'Credenciales inválidas' };
    }

    try {
        const response = await fetch(`${API_BASE}/auth/login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ usuario, contrasena })
        });
        const data = await response.json();
        if (response.ok) {
            saveToken(data.token);
            currentUser = { user: data.usuario, usuario_id: data.usuarioId, rol: data.rol };
            saveUser(currentUser);
            console.log('✅ Sesión iniciada:', data);
            return { success: true, data };
        } else {
            console.error('❌ Login fallido:', data.error);
            return { success: false, message: data.error || 'Credenciales inválidas' };
        }
    } catch (error) {
        console.error('❌ Error de red en login:', error);
        return { success: false, message: 'Error de conexión' };
    }
}

/**
 * Logout
 */
async function apiLogoutUser() {
    if (OPERATION_MODE === 'bd') {
        try {
            await fetch(`${API_BASE}/auth/logout`, {
                method: 'POST',
                headers: { ...authHeader() }
            });
        } catch (error) {
            console.error('Error en logout:', error);
        }
    }

    clearToken();
    currentUser = null;
    localStorage.removeItem('r96_user_current');
    updateLoginButton();
}

/**
 * Verificar sesión
 */
async function apiVerifySesion() {
    if (OPERATION_MODE !== 'bd') return null;

    const token = getToken();
    if (!token) return null;
    try {
        const response = await fetch(`${API_BASE}/auth/verify`, {
            headers: { 'Authorization': 'Bearer ' + token }
        });
        if (response.ok) {
            const data = await response.json();
            currentUser = { user: data.usuario, usuario_id: data.usuario_id, rol: data.rol };
            return currentUser;
        } else {
            clearToken();
        }
    } catch (error) {
        console.error('Error verificando sesión:', error);
    }
    return null;
}

// ==========================================
// FUNCIONES DE PRODUCTOS
// ==========================================

/**
 * Mapea un Producto del backend al formato que usa el frontend
 */
function mapProductoBackend(p) {
    const opciones = p.opciones || [];
    const sizes = opciones.filter(o => o.tipoOpcion === 'talla').map(o => o.valor);
    const colors = opciones.filter(o => o.tipoOpcion === 'color').map(o => o.valor);
    const tags = [p.tipo, ...(p.nombre || '').toLowerCase().split(' ').slice(0, 3)].filter(Boolean);
    return {
        id: p.id,
        name: p.nombre,
        price: parseFloat(p.precio),
        img: p.imagen || 'imagenes/uniformesempresariales.jpeg',
        description: p.descripcion || '',
        material: p.material || '',
        sizes,
        colors,
        type: p.tipo,
        tags
    };
}

/**
 * Mapea una Factura del backend al formato histórico del frontend
 */
function mapFacturaBackend(f) {
    return { id: f.id, date: f.fechaPedido,
        user: (currentUser && currentUser.user) ? currentUser.user : 'Invitado',
        subtotal: parseFloat(f.subtotal || 0), shipping: parseFloat(f.envio || 0),
        total: parseFloat(f.total || 0), payment: f.metodoPago || null,
        numeroFactura: f.numeroFactura || null, estado: f.estado || null,
        items: (f.items || []).map(i => ({
            product: { name: i.nombreProducto, img: '', price: parseFloat(i.precioUnitario || 0) },
            qty: i.cantidad, price: parseFloat(i.precioUnitario || 0),
            subtotal: parseFloat(i.subtotal || 0), prodDiscount: parseFloat(i.descuento || 0),
            total: parseFloat(i.total || 0), selectedSize: i.talla || null, selectedColor: i.color || null
        })) };
}
/**
 * Obtener lista de productos desde BD
 */
async function apiGetProducts() {
    if (OPERATION_MODE !== 'bd') {
        console.log('[LOCAL] Usando productos locales');
        return products; // Array definido en script.js
    }

    try {
        const response = await fetch(`${API_BASE}/productos`);
        if (response.ok) {
            const data = await response.json();
            console.log('✅ Productos obtenidos del backend:', data.length);
            return data.map(mapProductoBackend);
        } else {
            console.error('❌ Error obteniendo productos');
            return products;
        }
    } catch (error) {
        console.error('❌ Error de red obteniendo productos:', error);
        return products;
    }
}

/**
 * Obtener opciones de un producto (tallas, colores)
 */
async function apiGetProductOptions(productId) {
    if (OPERATION_MODE !== 'bd') {
        // Buscar localmente
        const prod = products.find(p => p.id === productId);
        return prod ? { sizes: prod.sizes || [], colors: prod.colors || [] } : { sizes: [], colors: [] };
    }

    try {
        const response = await fetch(`${API_BASE}/productos/${productId}`);
        if (response.ok) {
            const prod = await response.json();
            const opciones = prod.opciones || [];
            return {
                sizes: opciones.filter(o => o.tipoOpcion === 'talla').map(o => o.valor),
                colors: opciones.filter(o => o.tipoOpcion === 'color').map(o => o.valor)
            };
        }
    } catch (error) {
        console.error('Error obteniendo opciones:', error);
    }
    return { sizes: [], colors: [] };
}

// ==========================================
// FUNCIONES DE FACTURAS
// ==========================================

/**
 * Crear factura en BD
 */
async function apiCreateInvoice(invoiceData) {
    if (OPERATION_MODE !== 'bd') {
        console.log('[LOCAL] Simulando creación de factura');
        // Emular creación local
        const history = JSON.parse(localStorage.getItem('r96_invoices') || '[]');
        const invoice = {
            id: history.length + 1,
            date: new Date().toISOString(),
            ...invoiceData
        };
        history.push(invoice);
        localStorage.setItem('r96_invoices', JSON.stringify(history));
        return { success: true, data: { factura_id: invoice.id } };
    }

    try {
        const response = await fetch(`${API_BASE}/facturas`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', ...authHeader() },
            body: JSON.stringify(invoiceData)
        });
        const data = await response.json();
        if (response.ok) {
            console.log('✅ Factura creada:', data);
            return { success: true, data };
        } else {
            console.error('❌ Error creando factura:', data.error);
            return { success: false, message: data.error || 'Error al crear factura' };
        }
    } catch (error) {
        console.error('❌ Error de red creando factura:', error);
        return { success: false, message: 'Error de conexión' };
    }
}

/**
 * Obtener facturas del usuario
 */
async function apiGetInvoices() {
    if (OPERATION_MODE !== 'bd') {
        console.log('[LOCAL] Usando facturas locales');
        return JSON.parse(localStorage.getItem('r96_invoices') || '[]');
    }

    if (!currentUser) {
        console.log('Usuario no autenticado');
        return [];
    }

    try {
        const response = await fetch(`${API_BASE}/facturas`, {
            headers: { ...authHeader() }
        });
        if (response.ok) {
            const data = await response.json();
            console.log('✅ Facturas obtenidas:', data.length);
            return data.map(mapFacturaBackend);
        } else {
            console.error('❌ Error obteniendo facturas');
            return [];
        }
    } catch (error) {
        console.error('❌ Error de red obteniendo facturas:', error);
        return [];
    }
}

/**
 * Obtener factura específica
 */
async function apiGetInvoice(invoiceId) {
    if (OPERATION_MODE !== 'bd') {
        const invoices = JSON.parse(localStorage.getItem('r96_invoices') || '[]');
        return invoices.find(i => i.id === invoiceId);
    }

    if (!currentUser) return null;

    try {
        const response = await fetch(`${API_BASE}/facturas/${invoiceId}`, {
            headers: { ...authHeader() }
        });
        if (response.ok) return mapFacturaBackend(await response.json());
    } catch (error) {
        console.error('Error obteniendo factura:', error);
    }
    return null;
}

/**
 * Enviar cotización al backend
 */
async function apiCreateCotizacion(datos) {
    if (OPERATION_MODE !== 'bd') {
        console.log('[LOCAL] Simulando envío de cotización');
        return { success: true };
    }
    try {
        const response = await fetch(`${API_BASE}/cotizaciones`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(datos)
        });
        if (response.ok) {
            return { success: true };
        } else {
            const data = await response.json().catch(() => ({}));
            return { success: false, message: data.message || 'Error al enviar cotización' };
        }
    } catch (error) {
        console.error('❌ Error enviando cotización:', error);
        return { success: false, message: 'Error de conexión' };
    }
}

// ==========================================
// WRAPPER: REEMPLAZAR EN script.js
// ==========================================

/**
 * Este wrapper permite cambiar entre BD y localStorage
 * sin modificar mucho script.js
 * 
 * INSTRUCCIONES:
 * 1. En finalizePurchase(), cambiar:
 *    - Antes: localStorage.setItem('r96_invoices', ...)
 *    - Después: apiCreateInvoice({ ... })
 * 
 * 2. En showHistoryModal(), cambiar:
 *    - Antes: JSON.parse(localStorage.getItem('r96_invoices')||'[]')
 *    - Después: await apiGetInvoices()
 */

// Función auxiliar para hacer llamadas y manejar errores
async function apiCall(fn, ...args) {
    try {
        const result = await fn(...args);
        return result;
    } catch (error) {
        console.error('API Error:', error);
        showToast('Error de conexión con el servidor');
        return null;
    }
}

// ==========================================
// INICIALIZACIÓN
// ==========================================

// Cuando se carga la página:
document.addEventListener('DOMContentLoaded', async () => {
    console.log(`[${OPERATION_MODE.toUpperCase()}] Modo de operación iniciado`);

    if (OPERATION_MODE === 'bd') {
        // Verificar sesión si usamos BD
        const sesion = await apiVerifySesion();
        if (sesion) {
            console.log('✅ Sesión activa desde servidor:', sesion.user);
            saveUser(sesion);
            updateLoginButton();
        }

        // Cargar productos desde BD y reemplazar el array local
        try {
            const productsFromDb = await apiGetProducts();
            if (productsFromDb && productsFromDb.length > 0) {
                console.log('✅ Productos cargados desde BD:', productsFromDb.length);
                products.splice(0, products.length, ...productsFromDb);
                renderProducts();
            }
        } catch(e) {
            console.error('Error cargando productos del backend:', e);
        }
    }

    // Manejar envío del formulario de cotización
    const cotizForm = document.getElementById('cotizacionForm');
    if (cotizForm) {
        cotizForm.addEventListener('submit', async function(e) {
            e.preventDefault();
            const submitBtn = cotizForm.querySelector('button[type="submit"]');
            const originalText = submitBtn ? submitBtn.textContent : '';
            if (submitBtn) { submitBtn.disabled = true; submitBtn.textContent = 'Enviando...'; }

            const datos = {
                nombre:   (cotizForm.querySelector('#nombre') || {}).value || '',
                empresa:  (cotizForm.querySelector('#empresa') || {}).value || '',
                correo:   (cotizForm.querySelector('#correo') || {}).value || '',
                telefono: (cotizForm.querySelector('#telefono') || {}).value || '',
                mensaje:  (cotizForm.querySelector('#mensaje') || {}).value || ''
            };

            const result = await apiCreateCotizacion(datos);
            if (result.success) {
                cotizForm.reset();
                alert('✅ ¡Cotización enviada! Nos comunicaremos pronto contigo.');
            } else {
                alert('❌ Error al enviar: ' + (result.message || 'Intenta de nuevo más tarde.'));
            }

            if (submitBtn) { submitBtn.disabled = false; submitBtn.textContent = originalText; }
        });
    }
});

// ==========================================
// NOTAS IMPORTANTES
// ==========================================

/*
CAMBIOS NECESARIOS EN script.js:

1. En doRegister():
   Cambiar:
   users.push({ user: u, pass: p, invoices: [] });
   saveRegisteredUsers(users);
   
   Por:
   const result = await apiRegisterUser(u, p);
   if (result.success) { ... }

2. En doLogin():
   Cambiar:
   const found = users.find(x=>x.user===u && x.pass===p);
   
   Por:
   const result = await apiLoginUser(u, p);
   if (result.success) { ... }

3. En finalizePurchase():
   Cambiar:
   const history = JSON.parse(localStorage.getItem('r96_invoices')||'[]');
   history.push(summary);
   localStorage.setItem('r96_invoices', JSON.stringify(history));
   
   Por:
   const result = await apiCreateInvoice({
       user: currentUser.user,
       subtotal: computed.subtotal,
       items: computed.details,
       ...
   });
   if (result.success) { ... }

4. En showHistoryModal():
   Cambiar:
   history = JSON.parse(localStorage.getItem('r96_invoices')||'[]');
   
   Por:
   history = await apiGetInvoices();

GRADUALMENTE:
- Mantén OPERATION_MODE = 'local' hasta tenerlo todo funcionando
- Cambia a 'bd' cuando todo esté listo
- Las APIs tendrán fallbacks a localStorage si hay error
*/
