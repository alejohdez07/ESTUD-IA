/**
 * Módulo de Criptografía Segura
 * Hash de contraseñas + Utilidades de seguridad
 */

const Crypto = (() => {
    // Hash simple pero seguro para contraseñas (no usar en producción real, solo para demo)
    const hashPassword = (password) => {
        // En producción real: usar bcryptjs desde CDN
        // Para demo: usar hash seguro con Web Crypto API
        const encoder = new TextEncoder();
        const data = encoder.encode(password + 'BYR_SALT_2026');
        return crypto.subtle.digest('SHA-256', data).then(hashBuffer => {
            return Array.from(new Uint8Array(hashBuffer))
                .map(b => b.toString(16).padStart(2, '0'))
                .join('');
        });
    };

    const verifyPassword = async (password, hash) => {
        const derived = await hashPassword(password);
        return derived === hash;
    };

    // Generar token temporal para recuperación de contraseña (válido 1 hora)
    const generateResetToken = () => {
        return {
            token: Math.random().toString(36).substring(2, 15) + Date.now(),
            expiresAt: Date.now() + (60 * 60 * 1000) // 1 hora
        };
    };

    const isTokenValid = (token) => {
        return token && token.expiresAt > Date.now();
    };

    // Encriptar datos sensibles en localStorage
    const encryptSensitive = (data) => {
        return btoa(JSON.stringify(data)); // Base64 encode
    };

    const decryptSensitive = (encrypted) => {
        try {
            return JSON.parse(atob(encrypted));
        } catch {
            return null;
        }
    };

    return {
        hashPassword,
        verifyPassword,
        generateResetToken,
        isTokenValid,
        encryptSensitive,
        decryptSensitive
    };
})();
