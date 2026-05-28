/**
 * Sistema de Búsqueda Avanzada
 * Filtros de precio, categoría, stock y búsqueda por texto
 */

const AdvancedSearch = (() => {
    const FILTERS_KEY = 'byr_search_filters';

    /**
     * Búsqueda y filtrado completo
     */
    const search = (query = '', filters = {}) => {
        let products = Storage.getProducts();

        // Filtro de texto (nombre, descripción, categoría)
        if (query.trim()) {
            const q = query.toLowerCase();
            products = products.filter(p => 
                p.nombre.toLowerCase().includes(q) ||
                (p.descripcion && p.descripcion.toLowerCase().includes(q)) ||
                (p.categoria && p.categoria.toLowerCase().includes(q))
            );
        }

        // Filtro de categoría (puede ser array para múltiples)
        if (filters.categories && filters.categories.length > 0) {
            products = products.filter(p => 
                filters.categories.includes(p.categoria)
            );
        }

        // Filtro de precio
        if (filters.minPrice !== undefined) {
            products = products.filter(p => parseFloat(p.precio) >= filters.minPrice);
        }
        if (filters.maxPrice !== undefined) {
            products = products.filter(p => parseFloat(p.precio) <= filters.maxPrice);
        }

        // Filtro de stock disponible
        if (filters.inStock === true) {
            products = products.filter(p => parseInt(p.stock) > 0);
        }

        // Ordenamiento
        if (filters.sort) {
            products = sortProducts(products, filters.sort);
        }

        return products;
    };

    /**
     * Ordena productos según criterio
     */
    const sortProducts = (products, sortBy) => {
        const sorted = [...products];
        
        switch(sortBy) {
            case 'price-asc':
                return sorted.sort((a, b) => parseFloat(a.precio) - parseFloat(b.precio));
            case 'price-desc':
                return sorted.sort((a, b) => parseFloat(b.precio) - parseFloat(a.precio));
            case 'name-asc':
                return sorted.sort((a, b) => a.nombre.localeCompare(b.nombre));
            case 'name-desc':
                return sorted.sort((a, b) => b.nombre.localeCompare(a.nombre));
            case 'newest':
                return sorted.sort((a, b) => (b.id || 0) - (a.id || 0));
            case 'stock-asc':
                return sorted.sort((a, b) => parseInt(a.stock) - parseInt(b.stock));
            default:
                return sorted;
        }
    };

    /**
     * Obtiene todas las categorías disponibles
     */
    const getCategories = () => {
        const products = Storage.getProducts();
        const categories = new Set();
        
        products.forEach(p => {
            if (p.categoria) categories.add(p.categoria);
        });
        
        return Array.from(categories).sort();
    };

    /**
     * Obtiene rango de precios (mín/máx)
     */
    const getPriceRange = () => {
        const products = Storage.getProducts();
        
        if (products.length === 0) return { min: 0, max: 0 };
        
        const prices = products.map(p => parseFloat(p.precio) || 0);
        return {
            min: Math.min(...prices),
            max: Math.max(...prices)
        };
    };

    /**
     * Obtiene estadísticas de búsqueda
     */
    const getSearchStats = () => {
        const products = Storage.getProducts();
        const categories = getCategories();
        const priceRange = getPriceRange();
        
        let inStockCount = 0;
        let avgPrice = 0;
        
        products.forEach(p => {
            if (parseInt(p.stock) > 0) inStockCount++;
            avgPrice += parseFloat(p.precio) || 0;
        });
        
        return {
            totalProducts: products.length,
            categoriesCount: categories.length,
            inStockCount,
            avgPrice: products.length > 0 ? (avgPrice / products.length) : 0,
            priceRange
        };
    };

    /**
     * Sugiere búsquedas basadas en historial
     */
    const getSuggestions = (partial = '') => {
        const products = Storage.getProducts();
        const suggestions = new Set();
        const q = partial.toLowerCase();

        products.forEach(p => {
            if (p.nombre.toLowerCase().includes(q)) {
                suggestions.add(p.nombre);
            }
            if (p.categoria && p.categoria.toLowerCase().includes(q)) {
                suggestions.add(p.categoria);
            }
        });

        return Array.from(suggestions).slice(0, 5);
    };

    /**
     * Guarda filtros para búsqueda rápida
     */
    const saveFilters = (name, filters) => {
        const saved = JSON.parse(localStorage.getItem(FILTERS_KEY) || '{}');
        saved[name] = {
            filters,
            timestamp: new Date().toISOString()
        };
        localStorage.setItem(FILTERS_KEY, JSON.stringify(saved));
    };

    /**
     * Obtiene filtros guardados
     */
    const getSavedFilters = () => {
        return JSON.parse(localStorage.getItem(FILTERS_KEY) || '{}');
    };

    /**
     * Carga filtro guardado
     */
    const loadFilters = (name) => {
        const saved = getSavedFilters();
        return saved[name]?.filters || null;
    };

    return {
        search,
        sortProducts,
        getCategories,
        getPriceRange,
        getSearchStats,
        getSuggestions,
        saveFilters,
        getSavedFilters,
        loadFilters
    };
})();
