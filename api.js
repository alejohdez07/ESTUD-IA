window.BYR = window.BYR || {};

/**
 * Cliente HTTP centralizado para el backend Spring Boot.
 * Gestiona el token JWT y expone métodos para todos los endpoints.
 */
BYR.Api = (() => {
    const BASE = 'http://localhost:8081';
    const TOKEN_KEY = 'byr_token';

    // ── Token ──────────────────────────────────────────────────────────────
    const getToken = () => localStorage.getItem(TOKEN_KEY);
    const setToken = (token) => localStorage.setItem(TOKEN_KEY, token);
    const clearToken = () => localStorage.removeItem(TOKEN_KEY);

    const authHeaders = () => {
        const token = getToken();
        return {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {})
        };
    };

    // ── Fetch base ─────────────────────────────────────────────────────────
    const request = async (method, path, body) => {
        const options = { method, headers: authHeaders() };
        if (body !== undefined) options.body = JSON.stringify(body);

        const res = await fetch(`${BASE}${path}`, options);

        if (!res.ok) {
            let msg = `Error ${res.status}`;
            try {
                const err = await res.json();
                msg = err.message || err.error || JSON.stringify(err) || msg;
            } catch { /* sin cuerpo */ }
            throw new Error(msg);
        }

        if (res.status === 204) return null;
        return res.json();
    };

    // ── Auth ───────────────────────────────────────────────────────────────
    /** POST /api/auth/login → LoginResponse { token, userId, nombre, email, rol, permisos } */
    const login = (email, password) =>
        request('POST', '/api/auth/login', { email, password });

    /** POST /api/auth/register → UsuarioResponse */
    const register = (data) =>
        request('POST', '/api/auth/register', data);

    /** GET /api/auth/me → UsuarioResponse del usuario autenticado */
    const getMe = () =>
        request('GET', '/api/auth/me');

    /** PUT /api/auth/profile → UsuarioResponse (actualizar perfil propio) */
    const updateProfile = (data) =>
        request('PUT', '/api/auth/profile', data);

    // ── Productos ──────────────────────────────────────────────────────────
    const getProductos = (soloActivos = false) =>
        request('GET', `/api/productos?soloActivos=${soloActivos}`);

    const createProducto = (data) =>
        request('POST', '/api/productos', data);

    const updateProducto = (id, data) =>
        request('PUT', `/api/productos/${id}`, data);

    const deleteProducto = (id) =>
        request('DELETE', `/api/productos/${id}`);

    // ── Categorías ─────────────────────────────────────────────────────────
    const getCategorias = () =>
        request('GET', '/api/categorias');

    const createCategoria = (data) =>
        request('POST', '/api/categorias', data);

    const updateCategoria = (id, data) =>
        request('PUT', `/api/categorias/${id}`, data);

    const deleteCategoria = (id) =>
        request('DELETE', `/api/categorias/${id}`);

    // ── Pedidos ────────────────────────────────────────────────────────────
    const createPedido = (data) =>
        request('POST', '/api/pedidos', data);

    const getPedidos = (email = null, admin = false) => {
        const params = new URLSearchParams();
        if (email) params.set('email', email);
        if (admin) params.set('admin', 'true');
        const qs = params.toString();
        return request('GET', `/api/pedidos${qs ? `?${qs}` : ''}`);
    };

    const updateEstadoPedido = (referencia, estado) =>
        request('PATCH', `/api/pedidos/${encodeURIComponent(referencia)}/estado`, { estado });

    const confirmarPago = (referencia, aprobado) =>
        request('PATCH', `/api/pedidos/${encodeURIComponent(referencia)}/pago`, { aprobado });

    // ── Usuarios ───────────────────────────────────────────────────────────
    const getUsuarios = () =>
        request('GET', '/api/usuarios');

    const createUsuario = (data) =>
        request('POST', '/api/usuarios', data);

    const updateUsuario = (id, data) =>
        request('PUT', `/api/usuarios/${id}`, data);

    const deleteUsuario = (id) =>
        request('DELETE', `/api/usuarios/${id}`);

    return {
        // token
        getToken, setToken, clearToken,
        // auth
        login, register, getMe, updateProfile,
        // productos
        getProductos, createProducto, updateProducto, deleteProducto,
        // categorías
        getCategorias, createCategoria, updateCategoria, deleteCategoria,
        // pedidos
        createPedido, getPedidos, updateEstadoPedido, confirmarPago,
        // usuarios
        getUsuarios, createUsuario, updateUsuario, deleteUsuario
    };
})();
