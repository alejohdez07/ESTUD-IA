/**
 * Sistema de Wishlist/Favoritos
 * Clientes pueden guardar productos para después
 */

const Wishlist = (() => {
    const getWishlist = (userId) => {
        const data = localStorage.getItem(`byr_wishlist_${userId}`);
        return data ? JSON.parse(data) : [];
    };

    const saveWishlist = (userId, wishlist) => {
        localStorage.setItem(`byr_wishlist_${userId}`, JSON.stringify(wishlist));
    };

    const addToWishlist = (userId, productId) => {
        const wishlist = getWishlist(userId);
        if (!wishlist.includes(productId)) {
            wishlist.push({
                productId,
                agregadoEn: new Date().toISOString(),
                notificado: false
            });
        }
        saveWishlist(userId, wishlist);
    };

    const removeFromWishlist = (userId, productId) => {
        let wishlist = getWishlist(userId);
        wishlist = wishlist.filter(item => 
            typeof item === 'string' ? item !== productId : item.productId !== productId
        );
        saveWishlist(userId, wishlist);
    };

    const isInWishlist = (userId, productId) => {
        const wishlist = getWishlist(userId);
        return wishlist.some(item => 
            (typeof item === 'string' ? item : item.productId) === productId
        );
    };

    const getWishlistDetails = (userId) => {
        const wishlist = getWishlist(userId);
        const products = Storage.getProducts();
        
        return wishlist.map(item => {
            const productId = typeof item === 'string' ? item : item.productId;
            const product = products.find(p => p.id === productId);
            return product ? { ...product, agregadoEn: item.agregadoEn } : null;
        }).filter(p => !!p);
    };

    // Notificar cambio de precio
    const checkPriceDrops = (userId) => {
        const wishlist = getWishlist(userId);
        const products = Storage.getProducts();
        const drops = [];

        wishlist.forEach(item => {
            const productId = typeof item === 'string' ? item : item.productId;
            const product = products.find(p => p.id === productId);
            const savedPrice = localStorage.getItem(`byr_wishprice_${productId}`);
            
            if (product && savedPrice && parseInt(savedPrice) > product.precio) {
                drops.push({
                    productId,
                    nombre: product.nombre,
                    precioAnterior: parseInt(savedPrice),
                    precioActual: product.precio,
                    ahorro: parseInt(savedPrice) - product.precio
                });
            }
        });

        return drops;
    };

    return {
        addToWishlist,
        removeFromWishlist,
        isInWishlist,
        getWishlistDetails,
        checkPriceDrops
    };
})();
