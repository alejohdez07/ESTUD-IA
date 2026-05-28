/**
 * Sistema de Caché Local
 * Almacena datos temporales para mejorar rendimiento
 */

const Cache = (() => {
    const CACHE_PREFIX = 'byr_cache_';
    const DEFAULT_TTL = 5 * 60 * 1000; // 5 minutos por defecto

    /**
     * Obtiene un valor del caché
     */
    const get = (key) => {
        const cacheKey = CACHE_PREFIX + key;
        const cached = localStorage.getItem(cacheKey);
        
        if (!cached) return null;

        try {
            const data = JSON.parse(cached);
            
            // Verificar si expiró
            if (data.expires && data.expires < Date.now()) {
                localStorage.removeItem(cacheKey);
                return null;
            }

            return data.value;
        } catch {
            return null;
        }
    };

    /**
     * Almacena un valor en caché
     */
    const set = (key, value, ttl = DEFAULT_TTL) => {
        const cacheKey = CACHE_PREFIX + key;
        const data = {
            value,
            expires: ttl ? Date.now() + ttl : null,
            timestamp: Date.now()
        };

        try {
            localStorage.setItem(cacheKey, JSON.stringify(data));
            return true;
        } catch (e) {
            console.warn('Cache storage full:', e);
            return false;
        }
    };

    /**
     * Elimina una entrada del caché
     */
    const remove = (key) => {
        const cacheKey = CACHE_PREFIX + key;
        localStorage.removeItem(cacheKey);
    };

    /**
     * Limpia todo el caché
     */
    const clear = () => {
        const keys = Object.keys(localStorage);
        keys.forEach(key => {
            if (key.startsWith(CACHE_PREFIX)) {
                localStorage.removeItem(key);
            }
        });
    };

    /**
     * Caché inteligente: obtiene con fallback a búsqueda
     */
    const getOrCompute = (key, computeFn, ttl = DEFAULT_TTL) => {
        let cached = get(key);
        
        if (cached !== null) {
            return cached;
        }

        const computed = computeFn();
        set(key, computed, ttl);
        return computed;
    };

    /**
     * Caché para búsquedas (guarda últimas búsquedas)
     */
    const getSearchCache = () => {
        return get('search_history') || [];
    };

    const addSearchCache = (query) => {
        const history = getSearchCache();
        
        // Evitar duplicados
        const filtered = history.filter(q => q !== query);
        filtered.unshift(query); // Agregar al inicio
        
        // Mantener solo últimas 20
        if (filtered.length > 20) filtered.pop();
        
        set('search_history', filtered, null); // Sin expiración
    };

    /**
     * Obtiene estadísticas del caché
     */
    const getStats = () => {
        const keys = Object.keys(localStorage);
        let size = 0;
        let count = 0;
        let expired = 0;

        keys.forEach(key => {
            if (key.startsWith(CACHE_PREFIX)) {
                count++;
                const cached = localStorage.getItem(key);
                size += cached.length;
                
                try {
                    const data = JSON.parse(cached);
                    if (data.expires && data.expires < Date.now()) {
                        expired++;
                    }
                } catch {}
            }
        });

        return {
            count,
            expired,
            sizeKB: (size / 1024).toFixed(2),
            utilization: ((count / 1000) * 100).toFixed(1) + '%'
        };
    };

    /**
     * Limpia entradas expiradas
     */
    const cleanupExpired = () => {
        const keys = Object.keys(localStorage);
        let cleaned = 0;

        keys.forEach(key => {
            if (key.startsWith(CACHE_PREFIX)) {
                const cached = localStorage.getItem(key);
                try {
                    const data = JSON.parse(cached);
                    if (data.expires && data.expires < Date.now()) {
                        localStorage.removeItem(key);
                        cleaned++;
                    }
                } catch {}
            }
        });

        return cleaned;
    };

    // Limpiar caché expirado cada 10 minutos
    setInterval(cleanupExpired, 10 * 60 * 1000);

    return {
        get,
        set,
        remove,
        clear,
        getOrCompute,
        getSearchCache,
        addSearchCache,
        getStats,
        cleanupExpired
    };
})();
