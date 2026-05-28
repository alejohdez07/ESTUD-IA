/**
 * Sistema de Reportes y Exportación
 * CSV, PDF simulado, análisis de datos
 */

const Reports = (() => {
    // Reporte de ventas mejorado
    const getSalesReport = (startDate, endDate) => {
        const start = new Date(startDate).getTime();
        const end = new Date(endDate).getTime();
        
        const orders = Storage.getOrders().filter(order => {
            const time = new Date(order.fecha).getTime();
            return time >= start && time <= end && order.estado === 'Entregado';
        });

        const report = {
            periodo: `${new Date(startDate).toLocaleDateString()} - ${new Date(endDate).toLocaleDateString()}`,
            totalOrders: orders.length,
            totalRevenue: 0,
            averageOrderValue: 0,
            topProducts: {},
            byCategoriaId: {},
            byDay: {}
        };

        const products = Storage.getProducts();

        orders.forEach(order => {
            report.totalRevenue += order.total;
            
            // Agrupar por día
            const dayKey = new Date(order.fecha).toLocaleDateString();
            report.byDay[dayKey] = (report.byDay[dayKey] || 0) + order.total;
            
            order.items?.forEach(item => {
                report.topProducts[item.nombre] = (report.topProducts[item.nombre] || 0) + item.quantity;
                const producto = products.find(p => p.id === item.productId);
                const catId = producto?.categoriaId || 'unknown';
                report.byCategoriaId[catId] = (report.byCategoriaId[catId] || 0) + item.quantity;
            });
        });

        report.averageOrderValue = orders.length > 0 ? report.totalRevenue / orders.length : 0;

        return report;
    };

    // Reporte de inventario
    const getInventoryReport = () => {
        const products = Storage.getProducts();
        const movements = Storage.getMovements?.() || [];
        
        const lowStockProducts = products.filter(p => p.stock <= p.stockMinimo);
        const highValueItems = products
            .map(p => ({ ...p, totalValue: p.stock * p.precio }))
            .sort((a, b) => b.totalValue - a.totalValue)
            .slice(0, 10);
        
        const totalInventoryValue = products.reduce((sum, p) => sum + (p.stock * p.precio), 0);
        
        return {
            totalProducts: products.length,
            totalInventoryValue,
            lowStockCount: lowStockProducts.length,
            lowStock: lowStockProducts,
            highValueItems,
            criticalStock: products.filter(p => p.stock === 0),
            recentMovements: movements.slice(-50)
        };
    };

    // Exportar a CSV con mejor manejo de datos
    const exportToCSV = (data, filename) => {
        if (!Array.isArray(data) || data.length === 0) {
            console.warn('No data to export');
            return;
        }

        const headers = Object.keys(data[0]);
        const rows = data.map(item => 
            headers.map(h => {
                const val = item[h];
                if (val === null || val === undefined) return '';
                
                // Escapar comillas y manejar valores complejos
                const str = String(val).replace(/"/g, '""');
                return `"${str}"`;
            }).join(',')
        );

        const csv = [headers.join(','), ...rows].join('\n');
        const blob = new Blob(['\uFEFF' + csv], { type: 'text/csv;charset=utf-8;' }); // BOM para Excel
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        URL.revokeObjectURL(link.href);
    };

    // Exportar pedidos mejorado
    const exportOrders = (estado = 'Entregado') => {
        const orders = Storage.getOrders()
            .filter(o => o.estado === estado)
            .map(o => ({
                'ID Pedido': o.id,
                'Cliente': o.clienteId,
                'Total': `$${o.total.toLocaleString()}`,
                'Estado': o.estado,
                'Fecha': new Date(o.fecha).toLocaleDateString(),
                'Método Pago': o.metodoPago || 'N/A'
            }));

        exportToCSV(orders, `pedidos_${estado}`);
    };

    // Reportes por período
    const getDailySalesReport = () => {
        const today = new Date();
        today.setHours(0, 0, 0, 0);
        const tomorrow = new Date(today);
        tomorrow.setDate(tomorrow.getDate() + 1);
        
        return getSalesReport(today.toISOString(), tomorrow.toISOString());
    };

    const getMonthlySalesReport = () => {
        const today = new Date();
        const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
        const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        
        return getSalesReport(firstDay.toISOString(), lastDay.toISOString());
    };

    const getYearlySalesReport = () => {
        const today = new Date();
        const firstDay = new Date(today.getFullYear(), 0, 1);
        const lastDay = new Date(today.getFullYear(), 11, 31);
        
        return getSalesReport(firstDay.toISOString(), lastDay.toISOString());
    };

    // Estadísticas generales mejoradas
    const getDashboardStats = () => {
        const orders = Storage.getOrders();
        const products = Storage.getProducts();
        const users = Storage.getUsers();
        
        const completedOrders = orders.filter(o => o.estado === 'Entregado');
        const canceledOrders = orders.filter(o => o.estado === 'Cancelado');
        const pendingOrders = orders.filter(o => o.estado === 'Pendiente');
        
        const totalRevenue = completedOrders.reduce((sum, o) => sum + o.total, 0);
        const lowStockProducts = products.filter(p => p.stock <= p.stockMinimo);

        return {
            // Usuarios
            totalUsers: users.length,
            totalClients: users.filter(u => u.rol === 'client').length,
            totalEmployees: users.filter(u => u.rol === 'employee').length,
            totalAdmins: users.filter(u => u.rol === 'administrator').length,
            
            // Órdenes
            totalOrders: orders.length,
            completedOrders: completedOrders.length,
            canceledOrders: canceledOrders.length,
            pendingOrders: pendingOrders.length,
            completionRate: orders.length ? ((completedOrders.length / orders.length) * 100).toFixed(2) + '%' : '0%',
            
            // Finanzas
            totalRevenue,
            averageOrderValue: orders.length ? (totalRevenue / orders.length).toFixed(2) : 0,
            
            // Inventario
            totalProducts: products.length,
            lowStockProducts: lowStockProducts.length,
            outOfStockProducts: products.filter(p => p.stock === 0).length
        };
    };

    return {
        getSalesReport,
        getDailySalesReport,
        getMonthlySalesReport,
        getYearlySalesReport,
        getInventoryReport,
        exportToCSV,
        exportOrders,
        getDashboardStats
    };
})();
