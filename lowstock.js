/**
 * Sistema de Alertas por Stock Bajo
 * Monitorea productos con inventario bajo
 */

const LowStockAlerts = (() => {
    const MIN_STOCK_THRESHOLD = 5; // Umbral por defecto
    const ALERT_KEY = 'byr_lowstock_alerts';

    /**
     * Obtiene productos con stock bajo
     */
    const getLowStockProducts = (threshold = MIN_STOCK_THRESHOLD) => {
        const products = Storage.getProducts();
        return products.filter(p => {
            const stock = parseInt(p.stock) || 0;
            const minStock = parseInt(p.minStock) || 0;
            return stock <= Math.max(threshold, minStock);
        });
    };

    /**
     * Obtiene todos los productos con stock crítico (stock = 0)
     */
    const getCriticalStockProducts = () => {
        const products = Storage.getProducts();
        return products.filter(p => parseInt(p.stock) === 0);
    };

    /**
     * Registra una alerta de stock bajo
     */
    const logAlert = (productId, productName, currentStock, minStock) => {
        const alerts = JSON.parse(localStorage.getItem(ALERT_KEY) || '[]');
        alerts.push({
            id: Date.now(),
            productId,
            productName,
            currentStock,
            minStock,
            timestamp: new Date().toISOString(),
            acknowledged: false
        });
        // Mantener solo las últimas 100 alertas
        if (alerts.length > 100) alerts.shift();
        localStorage.setItem(ALERT_KEY, JSON.stringify(alerts));
    };

    /**
     * Obtiene todas las alertas pendientes
     */
    const getPendingAlerts = () => {
        const alerts = JSON.parse(localStorage.getItem(ALERT_KEY) || '[]');
        return alerts.filter(a => !a.acknowledged);
    };

    /**
     * Marca una alerta como reconocida
     */
    const acknowledgeAlert = (alertId) => {
        const alerts = JSON.parse(localStorage.getItem(ALERT_KEY) || '[]');
        const alert = alerts.find(a => a.id === alertId);
        if (alert) alert.acknowledged = true;
        localStorage.setItem(ALERT_KEY, JSON.stringify(alerts));
    };

    /**
     * Obtiene estadísticas de stock
     */
    const getStockStats = () => {
        const products = Storage.getProducts();
        let total = 0;
        let low = 0;
        let critical = 0;
        let highValue = 0; // Items de alto valor con bajo stock

        products.forEach(p => {
            const stock = parseInt(p.stock) || 0;
            const minStock = parseInt(p.minStock) || 0;
            const price = parseFloat(p.precio) || 0;
            
            total += stock;
            
            if (stock <= Math.max(MIN_STOCK_THRESHOLD, minStock)) {
                low++;
                if (price > 1000 && stock < 3) {
                    highValue++; // Alto costo + muy bajo stock = riesgo alto
                }
            }
            
            if (stock === 0) {
                critical++;
            }
        });

        return {
            totalStock: total,
            lowStockCount: low,
            criticalCount: critical,
            highValueLow: highValue,
            productCount: products.length
        };
    };

    /**
     * Obtiene recomendaciones de reorden
     */
    const getReorderRecommendations = () => {
        const lowStockProducts = getLowStockProducts();
        return lowStockProducts
            .map(p => {
                const reorderQty = Math.max(10, parseInt(p.minStock) * 2);
                return {
                    productId: p.id,
                    productName: p.nombre,
                    currentStock: parseInt(p.stock),
                    recommendedQty: reorderQty,
                    estimatedCost: reorderQty * parseFloat(p.precio)
                };
            })
            .sort((a, b) => a.currentStock - b.currentStock);
    };

    /**
     * Exporta reporte de stock bajo
     */
    const exportLowStockReport = () => {
        const products = getLowStockProducts();
        const stats = getStockStats();
        
        let csv = 'Stock Bajo - Reporte\n';
        csv += `Generado: ${new Date().toLocaleString()}\n`;
        csv += `\nEstadísticas\n`;
        csv += `Stock Total,${stats.totalStock}\n`;
        csv += `Productos con Stock Bajo,${stats.lowStockCount}\n`;
        csv += `Productos Críticos (0),${stats.criticalCount}\n`;
        csv += `Alto Valor + Bajo Stock,${stats.highValueLow}\n`;
        csv += `\nProductos\n`;
        csv += 'ID,Nombre,Precio,Stock,Stock Mínimo,Estado\n';
        
        products.forEach(p => {
            const status = parseInt(p.stock) === 0 ? 'CRÍTICO' : 'BAJO';
            csv += `${p.id},"${p.nombre}",${p.precio},${p.stock},${p.minStock},${status}\n`;
        });

        return csv;
    };

    return {
        getLowStockProducts,
        getCriticalStockProducts,
        logAlert,
        getPendingAlerts,
        acknowledgeAlert,
        getStockStats,
        getReorderRecommendations,
        exportLowStockReport
    };
})();
