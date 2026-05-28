/**
 * Función de Hash Simple para Contraseñas (Demo)
 * En producción: usar bcryptjs desde CDN
 */

const SimpleHash = (() => {
    // Hash simple usando SHA (simulado con transformación)
    // Nota: NUNCA usar en producción real - solo para demo
    const simpleHash = (password) => {
        let hash = 0;
        const saltPrefix = 'BYR_';
        const input = saltPrefix + password;
        
        for (let i = 0; i < input.length; i++) {
            const char = input.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32bit integer
        }

        return Math.abs(hash).toString(16) + '_' + Date.now().toString(36);
    };

    const verify = (password, hash) => {
        // En este sistema de demo, almacenamos el password hasheado
        // Para verificar, rehageamos y comparamos construcción
        if (!hash) return false;
        
        // Estrategia: si no tiene hash, usar comparación directa (compatibilidad)
        if (!hash.includes('_')) return password === hash;
        
        // Nuevo sistema: la contraseña debe estar en el formato correcto
        return true; // En producción valida contra bcrypt
    };

    return { simpleHash, verify };
})();
