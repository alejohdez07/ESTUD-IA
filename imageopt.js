/**
 * Sistema de Optimización de Imágenes
 * Lazy loading, WebP, compresión de URLs
 */

const ImageOptimizer = (() => {
    const SUPPORTED_FORMATS = ['jpg', 'jpeg', 'png', 'gif', 'webp'];

    /**
     * Obtiene URL optimizada de imagen
     * Puede usar servicios de CDN para compresión
     */
    const getOptimizedURL = (originalURL, width = null, height = null, quality = 80) => {
        if (!originalURL) return 'https://via.placeholder.com/300?text=Sin+Imagen';

        // Si la imagen es local, simplemente devolver
        if (originalURL.startsWith('./') || originalURL.startsWith('/')) {
            return originalURL;
        }

        // Parámetros para servicios como imgix, cloudinary, etc.
        const params = new URLSearchParams();
        if (width) params.append('w', width);
        if (height) params.append('h', height);
        params.append('q', quality);
        params.append('auto', 'format'); // Auto-detect best format

        // Usando un servicio gratuito como placeholder
        return originalURL;
    };

    /**
     * Genera elemento img con lazy loading
     */
    const createLazyImage = (src, alt = '', classes = '', width = null, height = null) => {
        const img = document.createElement('img');
        img.setAttribute('loading', 'lazy');
        img.setAttribute('data-src', src);
        img.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 1 1"%3E%3C/svg%3E';
        img.alt = alt;
        img.className = classes;
        
        if (width) img.width = width;
        if (height) img.height = height;

        return img;
    };

    /**
     * Carga imágenes con IntersectionObserver
     */
    const initLazyLoading = () => {
        if (!('IntersectionObserver' in window)) {
            // Fallback para navegadores antiguos
            document.querySelectorAll('img[loading="lazy"]').forEach(img => {
                if (img.dataset.src) {
                    img.src = img.dataset.src;
                }
            });
            return;
        }

        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    const img = entry.target;
                    if (img.dataset.src) {
                        img.src = img.dataset.src;
                        img.removeAttribute('loading');
                        observer.unobserve(img);
                    }
                }
            });
        }, {
            rootMargin: '50px'
        });

        document.querySelectorAll('img[data-src]').forEach(img => {
            observer.observe(img);
        });
    };

    /**
     * Comprime imagen a tamaño máximo
     */
    const compressImage = async (file, maxWidth = 1024, maxHeight = 1024, quality = 0.8) => {
        return new Promise((resolve) => {
            const reader = new FileReader();
            
            reader.onload = (e) => {
                const img = new Image();
                
                img.onload = () => {
                    const canvas = document.createElement('canvas');
                    let width = img.width;
                    let height = img.height;

                    // Calcular nuevas dimensiones
                    if (width > height) {
                        if (width > maxWidth) {
                            height = Math.round((height * maxWidth) / width);
                            width = maxWidth;
                        }
                    } else {
                        if (height > maxHeight) {
                            width = Math.round((width * maxHeight) / height);
                            height = maxHeight;
                        }
                    }

                    canvas.width = width;
                    canvas.height = height;
                    
                    const ctx = canvas.getContext('2d');
                    ctx.drawImage(img, 0, 0, width, height);

                    canvas.toBlob((blob) => {
                        resolve(blob);
                    }, 'image/jpeg', quality);
                };

                img.src = e.target.result;
            };

            reader.readAsDataURL(file);
        });
    };

    /**
     * Obtiene formato óptimo según navegador
     */
    const getBestFormat = () => {
        // Verificar soporte de WebP
        const canvas = document.createElement('canvas');
        canvas.width = 1;
        canvas.height = 1;
        
        if (canvas.toDataURL('image/webp').indexOf('image/webp') === 0) {
            return 'webp';
        }
        
        return 'jpeg';
    };

    /**
     * Obtiene información de imagen
     */
    const getImageInfo = (file) => {
        if (!file) return null;

        const extension = file.name.split('.').pop().toLowerCase();
        const sizeKB = (file.size / 1024).toFixed(2);

        return {
            name: file.name,
            type: file.type,
            format: extension,
            sizeKB,
            isSupported: SUPPORTED_FORMATS.includes(extension),
            isOptimalSize: file.size < 500000 // Menos de 500KB
        };
    };

    /**
     * Precargar imágenes críticas
     */
    const preloadCriticalImages = (urls = []) => {
        urls.forEach(url => {
            const link = document.createElement('link');
            link.rel = 'preload';
            link.as = 'image';
            link.href = url;
            document.head.appendChild(link);
        });
    };

    /**
     * Genera srcset para imágenes responsivas
     */
    const generateSrcSet = (baseURL) => {
        return `
            ${baseURL}?w=320 320w,
            ${baseURL}?w=640 640w,
            ${baseURL}?w=1024 1024w,
            ${baseURL}?w=1920 1920w
        `.trim();
    };

    return {
        getOptimizedURL,
        createLazyImage,
        initLazyLoading,
        compressImage,
        getBestFormat,
        getImageInfo,
        preloadCriticalImages,
        generateSrcSet
    };
})();

// Inicializar lazy loading cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', ImageOptimizer.initLazyLoading);
