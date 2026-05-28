/**
 * Sistema de Auditoría
 * Registra todos los cambios: quién, qué, cuándo
 */

const Audit = (() => {
    const getAuditLog = () => {
        const log = localStorage.getItem('byr_auditlog');
        return log ? JSON.parse(log) : [];
    };

    const saveAuditLog = (log) => {
        localStorage.setItem('byr_auditlog', JSON.stringify(log));
    };

    // Registrar acción en auditoría
    const log = (user, action, details) => {
        const entry = {
            id: `aud_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
            usuarioId: user?.id || 'sistema',
            usuarioNombre: user?.nombre || 'Sistema',
            usuarioRol: user?.rol || 'sistema',
            accion: action, // 'CREATE_PRODUCT', 'UPDATE_PRODUCT', 'DELETE_PRODUCT', 'LOGIN', etc.
            entidad: details.entidad, // 'producto', 'usuario', 'pedido', 'categoria'
            entidadId: details.entidadId,
            cambios: details.cambios || {}, // {campo: {viejo: x, nuevo: y}}
            ip: 'local', // En producción: obtener IP real
            timestamp: new Date().toISOString(),
            nota: details.nota || ''
        };

        const currentLog = getAuditLog();
        currentLog.push(entry);

        // Mantener últimos 1000 registros
        if (currentLog.length > 1000) {
            currentLog.shift();
        }

        saveAuditLog(currentLog);
        return entry;
    };

    // Obtener auditoría de un usuario
    const getUserActions = (userId, limit = 50) => {
        return getAuditLog()
            .filter(entry => entry.usuarioId === userId)
            .slice(-limit)
            .reverse();
    };

    // Obtener auditoría de una entidad
    const getEntityHistory = (entidad, entidadId) => {
        return getAuditLog()
            .filter(entry => entry.entidad === entidad && entry.entidadId === entidadId)
            .reverse();
    };

    // Obtener todas las acciones entre fechas
    const getActionsBetweenDates = (startDate, endDate) => {
        const start = new Date(startDate).getTime();
        const end = new Date(endDate).getTime();
        return getAuditLog().filter(entry => {
            const entryTime = new Date(entry.timestamp).getTime();
            return entryTime >= start && entryTime <= end;
        });
    };

    // Exportar auditoría como CSV
    const exportToCSV = () => {
        const log = getAuditLog();
        if (!log.length) return '';

        const headers = ['ID', 'Usuario', 'Acción', 'Entidad', 'Fecha', 'Cambios'];
        const rows = log.map(entry => [
            entry.id,
            entry.usuarioNombre + ` (${entry.usuarioRol})`,
            entry.accion,
            `${entry.entidad}:${entry.entidadId}`,
            new Date(entry.timestamp).toLocaleString(),
            JSON.stringify(entry.cambios)
        ]);

        const csv = [headers, ...rows]
            .map(row => row.map(cell => `"${cell}"`).join(','))
            .join('\n');

        return csv;
    };

    // Descargar CSV
    const downloadCSV = () => {
        const csv = exportToCSV();
        if (!csv) {
            alert('Sin datos para exportar.');
            return;
        }

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `auditoria_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
    };

    // Estadísticas de auditoría
    const getStats = () => {
        const log = getAuditLog();
        const stats = {
            totalAcciones: log.length,
            usuariosActivos: [...new Set(log.map(e => e.usuarioId))].length,
            accionesPorTipo: {},
            accionesPorUsuario: {}
        };

        log.forEach(entry => {
            stats.accionesPorTipo[entry.accion] = (stats.accionesPorTipo[entry.accion] || 0) + 1;
            const key = entry.usuarioNombre;
            stats.accionesPorUsuario[key] = (stats.accionesPorUsuario[key] || 0) + 1;
        });

        return stats;
    };

    return {
        log,
        getUserActions,
        getEntityHistory,
        getActionsBetweenDates,
        exportToCSV,
        downloadCSV,
        getStats,
        getAuditLog
    };
})();
