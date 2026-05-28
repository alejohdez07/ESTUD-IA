window.BYR = window.BYR || {};

BYR.Auth = (() => {
    const { Storage, Api } = BYR;

    // ── Helpers ────────────────────────────────────────────────────────────

    /**
     * Construye el objeto sesión a partir de la respuesta de login del backend.
     * Este objeto es lo que devuelve getCurrentUser() y se guarda en byr_sesion.
     */
    const buildSession = (loginResp) => ({
        id: String(loginResp.userId),   // clave de carrito, pedidos, etc.
        apiId: loginResp.userId,        // ID numérico para llamadas a /api/usuarios/{id}
        nombre: loginResp.nombre,
        email: loginResp.email,
        rol: loginResp.rol,
        permisos: loginResp.permisos || [],
        telefono: loginResp.telefono || '',
        direccion: loginResp.direccion || '',
        loginAt: Storage.now()
    });

    const mapUsuarioResp = (u) => ({
        id: String(u.id),
        apiId: u.id,
        nombre: u.nombre,
        email: u.email,
        rol: u.rol,
        telefono: u.telefono || '',
        direccion: u.direccion || '',
        activo: u.activo,
        permisos: u.permisos || [],
        creadoEn: u.creadoEn
    });

    // ── Auth principal ─────────────────────────────────────────────────────

    /**
     * Inicia sesión contra el backend.
     * Guarda el JWT en localStorage y la sesión enriquecida.
     */
    const login = async ({ email, password }) => {
        const resp = await Api.login(email, password);
        Api.setToken(resp.token);

        // Obtener datos completos del perfil (telefono, direccion)
        let me = null;
        try { me = await Api.getMe(); } catch { /* sin impacto crítico */ }

        const session = buildSession({
            ...resp,
            telefono: me?.telefono || '',
            direccion: me?.direccion || ''
        });
        Storage.setSession(session);
        return session;
    };

    /**
     * Registra un nuevo cliente y luego hace login automático para obtener el JWT.
     */
    const registerClient = async ({ nombre, email, password, telefono, direccion }) => {
        await Api.register({ nombre, email, password, telefono, direccion });
        // Después del registro, hacer login para obtener el token
        return login({ email, password });
    };

    const logout = () => {
        Api.clearToken();
        Storage.clearSession();
    };

    /** Devuelve el usuario activo directamente desde la sesión almacenada. */
    const getCurrentUser = () => Storage.getSession();

    /**
     * Actualiza el perfil del usuario actual via API y refresca la sesión.
     */
    const updateProfile = async (currentUser, payload) => {
        if (!currentUser) throw new Error('Debes iniciar sesión.');

        const updated = await Api.updateProfile({
            nombre: payload.nombre.trim(),
            email: payload.email.trim().toLowerCase(),
            telefono: payload.telefono.trim(),
            direccion: payload.direccion.trim(),
            ...(payload.password?.trim() ? { password: payload.password.trim() } : {})
        });

        // Actualizar la sesión con los nuevos datos
        const session = Storage.getSession();
        Storage.setSession({
            ...session,
            nombre: updated.nombre,
            email: updated.email,
            telefono: updated.telefono || '',
            direccion: updated.direccion || ''
        });

        return getCurrentUser();
    };

    // ── Admin: gestión de usuarios ─────────────────────────────────────────

    /**
     * Lista todos los usuarios (solo administrador).
     * Lee del caché local que se actualiza con syncUsers().
     */
    const getUsersForAdmin = (adminUser) => {
        if (!hasRole(adminUser, ['administrator'])) throw new Error('Solo el administrador puede ver usuarios.');
        return Storage.getUsers();
    };

    /**
     * Sincroniza la lista de usuarios desde el backend (async).
     * Llamado por syncFromApi() de app.js cuando el usuario es admin.
     */
    const syncUsers = async () => {
        const users = await Api.getUsuarios();
        Storage.saveUsers(users.map(mapUsuarioResp));
    };

    /**
     * Crea un usuario via API y refresca el caché local.
     */
    const createUserByAdmin = async (adminUser, payload) => {
        if (!hasRole(adminUser, ['administrator'])) throw new Error('Solo el administrador puede crear usuarios.');

        const created = await Api.createUsuario({
            nombre: payload.nombre.trim(),
            email: payload.email.trim().toLowerCase(),
            telefono: payload.telefono?.trim() || '',
            direccion: payload.direccion?.trim() || '',
            rol: payload.rol,
            password: payload.password
        });

        // Actualizar caché
        const users = Storage.getUsers();
        users.push(mapUsuarioResp(created));
        Storage.saveUsers(users);

        return mapUsuarioResp(created);
    };

    /**
     * Actualiza un usuario via API y refresca el caché local.
     * userId es el ID string del frontend (String del apiId numérico).
     */
    const updateUserByAdmin = async (adminUser, userId, payload) => {
        if (!hasRole(adminUser, ['administrator'])) throw new Error('Solo el administrador puede editar usuarios.');

        if (adminUser.id === userId && payload.rol !== 'administrator') {
            throw new Error('No puedes cambiar tu propio rol de administrador.');
        }

        const numericId = parseInt(userId, 10);
        const body = {
            nombre: payload.nombre.trim(),
            email: payload.email.trim().toLowerCase(),
            telefono: payload.telefono?.trim() || '',
            direccion: payload.direccion?.trim() || '',
            rol: payload.rol
        };
        if (payload.password?.trim()) body.password = payload.password.trim();

        const updated = await Api.updateUsuario(numericId, body);

        // Actualizar caché
        const users = Storage.getUsers();
        const idx = users.findIndex((u) => u.id === userId);
        const mapped = mapUsuarioResp(updated);
        if (idx >= 0) users[idx] = mapped;
        else users.push(mapped);
        Storage.saveUsers(users);

        return mapped;
    };

    /**
     * Elimina un usuario via API y refresca el caché local.
     */
    const deleteUserByAdmin = async (adminUser, userId) => {
        if (!hasRole(adminUser, ['administrator'])) throw new Error('Solo el administrador puede eliminar usuarios.');
        if (adminUser.id === userId) throw new Error('No puedes eliminar tu propio usuario administrador.');

        const numericId = parseInt(userId, 10);
        await Api.deleteUsuario(numericId);

        Storage.saveUsers(Storage.getUsers().filter((u) => u.id !== userId));
    };

    const hasRole = (user, roles) => !!user && roles.includes(user.rol);

    return {
        login,
        registerClient,
        logout,
        getCurrentUser,
        updateProfile,
        getUsersForAdmin,
        syncUsers,
        createUserByAdmin,
        updateUserByAdmin,
        deleteUserByAdmin,
        hasRole
    };
})();

