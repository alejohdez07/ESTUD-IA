// ===================== MENÚ HAMBURGUESA =====================
function toggleMenu() {
    const nav = document.getElementById('mainNav');
    const btn = document.getElementById('menuToggle');
    const open = nav.classList.toggle('open');
    btn.classList.toggle('active', open);
    btn.setAttribute('aria-expanded', open);
}
function closeMenu() {
    const nav = document.getElementById('mainNav');
    const btn = document.getElementById('menuToggle');
    nav.classList.remove('open');
    btn.classList.remove('active');
    btn.setAttribute('aria-expanded', 'false');
}
// Cerrar menú al hacer click fuera
document.addEventListener('click', (e) => {
    const nav = document.getElementById('mainNav');
    const btn = document.getElementById('menuToggle');
    if (nav && btn && !nav.contains(e.target) && !btn.contains(e.target)) {
        closeMenu();
    }
});

// Nota: la gestión del modal de galería se define más abajo (openModal(index) / closeModal(event)).
// Eliminamos aquí la versión simple duplicada para evitar sobrescrituras accidentalmente.

       function closeVideo() {
  const video = document.getElementById('videoFloat');
  const iframe = video.querySelector('iframe');

  // Oculta el contenedor
  video.classList.add('hidden');
  setTimeout(() => {
    video.style.display = 'none';
  }, 300);

  // Detiene el audio reiniciando el src
  const src = iframe.src;
  iframe.src = '';
  iframe.src = src;
}

        // (Smooth scroll definido más abajo una vez) -- evitamos registros dobles.

        // Lazy loading para el video
        window.addEventListener('load', () => {
            setTimeout(() => {
                const videoFloat = document.getElementById('videoFloat');
                if (window.innerWidth > 768) {
                    videoFloat.style.display = 'block';
                }
            }, 3000);
        });

        // Cerrar modal con ESC
        document.addEventListener('keydown', (e) => {
            if (e.key === 'Escape') {
                closeModal();
            }
        });

        // Base de datos de búsqueda
        const searchData = [
            {
                title: "Camisetas Polo",
                content: "Camisetas tipo polo personalizadas para empresas",
                section: "servicios",
                keywords: ["polo", "camiseta", "personalizada", "empresa"]
            },
            {
                title: "Uniformes Médicos",
                content: "Conjuntos antifluido para personal de salud",
                section: "servicios",
                keywords: ["medico", "antifluido", "salud", "conjunto", "hospital"]
            },
            {
                title: "Camisas Ejecutivas",
                content: "Camisas ejecutivas y en dril para profesionales",
                section: "servicios",
                keywords: ["camisa", "ejecutiva", "dril", "profesional", "oficina"]
            },
            {
                title: "Calzado Industrial",
                content: "Botas de seguridad y calzado especializado",
                section: "servicios",
                keywords: ["botas", "calzado", "seguridad", "industrial", "trabajo"]
            },
            {
                title: "Estampado Personalizado",
                content: "Servicios de estampado y bordado para uniformes",
                section: "servicios",
                keywords: ["estampado", "bordado", "personalizado", "logo", "diseño"]
            },
            {
                title: "Contacto",
                content: "Medellín, Antioquia. Teléfono: 3234619002",
                section: "contacto",
                keywords: ["contacto", "telefono", "medellin", "antioquia", "direccion"]
            },
            {
                title: "Quiénes Somos",
                content: "Ruta 96, especialistas en fabricación de uniformes y dotaciones empresariales",
                section: "quienes",
                keywords: ["empresa", "uniformes", "dotaciones", "ruta96", "quienes"]
            }
        ];

        let searchTimeout;
        const searchInput = document.getElementById('searchInput');
        const searchResults = document.getElementById('searchResults');

        // Evento de entrada en tiempo real
        if(searchInput){
            searchInput.addEventListener('input', function() {
                clearTimeout(searchTimeout);
                const query = this.value.trim();
        
                if (query.length === 0) {
                    hideResults();
                    return;
                }
        
                searchTimeout = setTimeout(() => {
                    performSearch(query);
                }, 300);
            });
        }

        // Ocultar resultados al hacer clic fuera
        document.addEventListener('click', function(e) {
            if (!e.target.closest('.search-container')) {
                hideResults();
            }
        });

// Función de búsqueda
function performSearch(query = null) {
    if (!query) {
        query = searchInput.value.trim();
    }
    
    if (query.length === 0) {
        hideResults();
        return;
    }

    const results = searchData.filter(item => {
        const searchTerm = query.toLowerCase();
        return item.title.toLowerCase().includes(searchTerm) ||
               item.content.toLowerCase().includes(searchTerm) ||
               item.keywords.some(keyword => keyword.includes(searchTerm));
    });

    displayResults(results, query);
}

// Mostrar resultados
function displayResults(results, query) {
    const safeQuery = escapeHtml(query);
    if (results.length === 0) {
        searchResults.innerHTML = '<div class="no-results">No se encontraron resultados para "' + safeQuery + '"</div>';
    } else {
        searchResults.innerHTML = results.map(result => `
            <div class="search-result-item" onclick="goToSection('${escapeHtml(result.section)}')">
                <div class="result-title">${highlightText(result.title, query)}</div>
                <div class="result-snippet">${highlightText(result.content, query)}</div>
            </div>
        `).join('');
    }
    
    searchResults.style.display = 'block';
}

// Resaltar texto coincidente
function highlightText(text, query) {
    // Escapar caracteres especiales de regex para prevenir ReDoS
    const safeQuery = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(`(${safeQuery})`, 'gi');
    return escapeHtml(text).replace(regex, '<span style="background-color: rgba(254, 99, 97, 0.3);">$1</span>');
}

// Ir a sección
function goToSection(sectionId) {
    const element = document.getElementById(sectionId);
    if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        hideResults();
        searchInput.value = '';
    }
}

// Ocultar resultados
function hideResults() {
    searchResults.style.display = 'none';
}

// Manejar teclas
searchInput.addEventListener('keydown', function(e) {
    if (e.key === 'Escape') {
        hideResults();
        this.blur();
    }
});




   // CONFIGURACIÓN - CAMBIA ESTOS VALORES
        const whatsappConfig = {
            phone: '573234619002',  // ← TU NÚMERO AQUÍ
            message: '¡Hola! Me interesa hacer una cotización',  // ← TU MENSAJE AQUÍ
        };

        // FUNCIÓN PRINCIPAL
        function openWhatsApp(event) {
            event.preventDefault();
            const encodedMessage = encodeURIComponent(whatsappConfig.message);
            const whatsappURL = `https://api.whatsapp.com/send?phone=${whatsappConfig.phone}&text=${encodedMessage}`;
            window.open(whatsappURL, '_blank');
        }



















          const galleryImages = [

    { src: 'imagenes/uniformesempresariales.jpeg', alt: 'Uniformes empresariales Ruta 96' },
    { src: 'imagenes/dotacionescorporativas.jpeg', alt: 'Dotaciones corporativas' },
    { src: 'imagenes/estampadospersonalizados.jpeg', alt: 'Estampados personalizados' },
    { src: 'imagenes/uniformesdesalud.jpeg', alt: 'Uniformes de salud' },
    { src: 'imagenes/ropadetrabajo.jpeg', alt: 'Ropa de trabajo' },
    { src: 'imagenes/calzadoempresarial.jpeg', alt: 'Calzado empresarial' },
    { src: 'imagenes/bordadoscorporativos.jpeg', alt: 'Bordados corporativos' },
    { src: 'imagenes/Accesoriosempresariales.jpeg', alt: 'Accesorios empresariales' },
    { src: 'imagenes/productostuta96.jpeg', alt: 'Productos Ruta 96' }
       
        ];

        let currentImageIndex = 0;

        // Abrir modal con imagen específica
        function openModal(index) {
            currentImageIndex = index;
            const modal = document.getElementById('imageModal');
            const modalImg = document.getElementById('modalImage');
            const counter = document.getElementById('modalCounter');
            
            modal.style.display = 'flex';
            modalImg.src = galleryImages[index].src;
            modalImg.alt = galleryImages[index].alt;
            counter.textContent = `${index + 1} / ${galleryImages.length}`;
            
            document.body.style.overflow = 'hidden';
            updateIndicators();
            
            // Precargar imágenes adyacentes para navegación más fluida
            preloadAdjacentImages(index);
        }

        // Cerrar modal
        function closeModal(event) {
            if (event && event.target !== event.currentTarget && !event.target.classList.contains('modal-close')) {
                return;
            }
            const modal = document.getElementById('imageModal');
            modal.style.display = 'none';
            document.body.style.overflow = 'auto';
        }

        // Imagen anterior
        function prevImage(event) {
            event.stopPropagation();
            currentImageIndex = (currentImageIndex - 1 + galleryImages.length) % galleryImages.length;
            updateModalImage();
        }

        // Imagen siguiente
        function nextImage(event) {
            event.stopPropagation();
            currentImageIndex = (currentImageIndex + 1) % galleryImages.length;
            updateModalImage();
        }

        // Actualizar imagen del modal
        function updateModalImage() {
            const modalImg = document.getElementById('modalImage');
            const counter = document.getElementById('modalCounter');
            
            // Efecto de transición suave
            modalImg.style.opacity = '0.5';
            
            setTimeout(() => {
                modalImg.src = galleryImages[currentImageIndex].src;
                modalImg.alt = galleryImages[currentImageIndex].alt;
                counter.textContent = `${currentImageIndex + 1} / ${galleryImages.length}`;
                modalImg.style.opacity = '1';
                updateIndicators();
                preloadAdjacentImages(currentImageIndex);
            }, 150);
        }

        // Precargar imágenes adyacentes
        function preloadAdjacentImages(index) {
            const prevIndex = (index - 1 + galleryImages.length) % galleryImages.length;
            const nextIndex = (index + 1) % galleryImages.length;
            
            // Precargar imagen anterior
            const prevImg = new Image();
            prevImg.src = galleryImages[prevIndex].src;
            
            // Precargar imagen siguiente
            const nextImg = new Image();
            nextImg.src = galleryImages[nextIndex].src;
        }


        // Crear indicadores
        function createIndicators() {
            const indicatorsContainer = document.getElementById('modalIndicators');
            indicatorsContainer.innerHTML = '';
            
            galleryImages.forEach((_, index) => {
                const indicator = document.createElement('div');
                indicator.className = 'modal-indicator';
                indicator.onclick = () => goToImage(index);
                indicatorsContainer.appendChild(indicator);
            });
        }

        // Actualizar indicadores
        function updateIndicators() {
            const indicators = document.querySelectorAll('.modal-indicator');
            indicators.forEach((indicator, index) => {
                indicator.classList.toggle('active', index === currentImageIndex);
            });
        }

        // Ir a imagen específica
        function goToImage(index) {
            currentImageIndex = index;
            updateModalImage();
        }

        // Navegación con teclado
        document.addEventListener('keydown', (e) => {
            const modal = document.getElementById('imageModal');
            // Escape: cerrar modal o panel de carrito si está abierto
            if (e.key === 'Escape') {
                try {
                    if (modal && modal.style.display === 'flex') closeModal();
                } catch (err) { /* ignore */ }
                const cartPanel = document.getElementById('cartPanel');
                if (cartPanel && cartPanel.classList.contains('open')){
                    cartPanel.classList.remove('open');
                    document.body.style.overflow = 'auto';
                }
                return;
            }

            // Navegación con flechas sólo si el modal de imagen está abierto
            if (modal && modal.style.display === 'flex') {
                switch(e.key) {
                    case 'ArrowLeft':
                        prevImage(e);
                        break;
                    case 'ArrowRight':
                        nextImage(e);
                        break;
                }
            }
        });

        // Navegación táctil para móviles
        let touchStartX = 0;
        let touchEndX = 0;

        document.getElementById('imageModal').addEventListener('touchstart', (e) => {
            touchStartX = e.changedTouches[0].screenX;
        });

        document.getElementById('imageModal').addEventListener('touchend', (e) => {
            touchEndX = e.changedTouches[0].screenX;
            handleSwipe();
        });

        function handleSwipe() {
            const swipeThreshold = 50;
            const diff = touchStartX - touchEndX;
            
            if (Math.abs(diff) > swipeThreshold) {
                if (diff > 0) {
                    // Swipe izquierda - imagen siguiente
                    nextImage(new Event('swipe'));
                } else {
                    // Swipe derecha - imagen anterior
                    prevImage(new Event('swipe'));
                }
            }
        }

        // Smooth scroll para navegación
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });

        // Inicializar indicadores cuando se carga la página
        document.addEventListener('DOMContentLoaded', () => {
            createIndicators();
        });

// ===================== CARRITO, USUARIO E FACTURACIÓN =====================

// Productos (editable: nombre, precio, imagen, descripción, tags)
var products = [
    { id: 1, name: 'Camiseta Polo', price: 25000, img: 'imagenes/uniformesempresariales.jpeg', description: 'Polo de algodón, ideal para uniformes corporativos', material: 'Algodón 100%', sizes: ['S','M','L','XL'], colors: ['Blanco','Negro','Azul'], type: 'clothing', tags: ['polo','camiseta','corporativo'] },
    { id: 2, name: 'Uniforme Médico', price: 55000, img: 'imagenes/uniformesdesalud.jpeg', description: 'Conjunto antifluido para personal de salud', material: 'Poliéster con recubrimiento antifluido', sizes: ['S','M','L','XL'], colors: ['Blanco','Azul claro'], type: 'clothing', tags: ['medico','salud','antifluido'] },
    { id: 3, name: 'Camisa Ejecutiva', price: 45000, img: 'imagenes/ropadetrabajo.jpeg', description: 'Camisa ejecutiva en dril, presentación profesional', material: 'Dril 65/35', sizes: ['S','M','L','XL','XXL'], colors: ['Blanco','Celeste','Gris'], type: 'clothing', tags: ['camisa','ejecutiva','dril'] },
    { id: 4, name: 'Botas de Seguridad', price: 120000, img: 'imagenes/calzadoempresarial.jpeg', description: 'Botas con punta reforzada para ambientes industriales', material: 'Cuero reforzado', sizes: [38,39,40,41,42,43], colors: ['Negro','Marrón'], type: 'shoes', tags: ['botas','seguridad','calzado'] },
    { id: 5, name: 'Bordado Corporativo', price: 15000, img: 'imagenes/bordadoscorporativos.jpeg', description: 'Bordado de logotipos y nombres', material: 'Hilo poliéster', sizes: [], colors: [], type: 'service', tags: ['bordado','personalizado','logo'] },
    { id: 6, name: 'Accesorio Empresarial', price: 8000, img: 'imagenes/Accesoriosempresariales.jpeg', description: 'Accesorios como ganchos, cintas y botones', material: 'Plástico / Metal', sizes: [], colors: ['Negro','Blanco'], type: 'accessory', tags: ['accesorio','complemento'] },
    { id: 7, name: 'Gorra Corporativa', price: 12000, img: 'imagenes/productostuta96.jpeg', description: 'Gorra con visera para imagen corporativa', material: 'Algodón con refuerzo', sizes: ['Talla única'], colors: ['Negro','Azul','Rojo'], type: 'accessory', tags: ['gorra','sombrero','corporativo'] },
    { id: 8, name: 'Set de Trabajo', price: 85000, img: 'imagenes/estampadospersonalizados.jpeg', description: 'Set completo: camisa + pantalon, listo para producción', material: 'Mezcla algodón/poliéster', sizes: ['M','L','XL'], colors: ['Gris','Azul oscuro'], type: 'clothing', tags: ['set','conjunto','trabajo'] },
    // Productos añadidos
    { id: 9, name: 'Polera Técnica', price: 32000, img: 'imagenes/ropadetrabajo.jpeg', description: 'Polera técnica transpirable para trabajo en exteriores', material: 'Microfibra técnica', sizes: ['S','M','L','XL'], colors: ['Negro','Gris','Verde'], type: 'clothing', tags: ['polera','tecnica','transpirable'] },
    { id: 10, name: 'Chaqueta Impermeable', price: 98000, img: 'imagenes/uniformesempresariales.jpeg', description: 'Chaqueta ligera impermeable para todo clima', material: 'Poliuretano laminado', sizes: ['M','L','XL'], colors: ['Negro','Azul marino'], type: 'clothing', tags: ['chaqueta','impermeable','abrigo'] },
    { id: 11, name: 'Delantal Industrial', price: 42000, img: 'imagenes/productostuta96.jpeg', description: 'Delantal reforzado para trabajos con grasas y aceites', material: 'Dril plastificado', sizes: ['Talla única'], colors: ['Negro'], type: 'accessory', tags: ['delantal','industrial','proteccion'] },
    { id: 12, name: 'Pantalón Cargo', price: 68000, img: 'imagenes/ropadetrabajo.jpeg', description: 'Pantalón con múltiples bolsillos para herramientas y accesorios', material: 'Dril reforzado', sizes: ['M','L','XL','XXL'], colors: ['Kaki','Negro'], type: 'clothing', tags: ['pantalon','cargo','trabajo'] }
    ,
    // Nuevos productos añadidos por petición
    { id: 13, name: 'Mochila Técnica', price: 76000, img: 'imagenes/Accesoriosempresariales.jpeg', description: 'Mochila resistente con múltiples compartimentos para herramientas y portátiles', material: 'Nylon reforzado', sizes: [], colors: ['Negro','Gris'], type: 'accessory', tags: ['mochila','equipamiento','accesorio'] },
    { id: 14, name: 'Zapato Ejecutivo', price: 110000, img: 'imagenes/calzadoempresarial.jpeg', description: 'Zapato formal para entorno ejecutivo con suela antideslizante', material: 'Cuero sintético', sizes: [38,39,40,41,42,43,44], colors: ['Negro','Marrón'], type: 'shoes', tags: ['zapato','ejecutivo','calzado'] }
];

// Estado para la galería: filtro, orden y paginación
let productFilterQuery = '';
let productSortBy = 'name-asc';
let productPageSize = 6;
let productCurrentPage = 1;

// Estado
let cart = []; // { productId, qty }
let currentUser = null; // {user, pass}

// Reglas de descuento
// - Descuento por artículo: si qty >= 5 => 10% sobre ese artículo
// - Descuento por carrito: si totalItems >= 10 => 5% adicional sobre subtotal final
const PRODUCT_QTY_DISCOUNT_THRESHOLD = 5;
const PRODUCT_QTY_DISCOUNT_RATE = 0.10;
const CART_TOTAL_ITEMS_DISCOUNT_THRESHOLD = 10;
const CART_TOTAL_ITEMS_DISCOUNT_RATE = 0.05;

// Métodos de pago
const PAYMENT_METHODS = [
    'Efectivo (en tienda)',
    'Transferencia / PSE',
    'Tarjeta (VISA / Mastercard)',
    'Pago contra entrega'
];

// Método de pago seleccionado (persistente)
let selectedPayment = null;

// Envío: política
const SHIPPING_FREE_THRESHOLD = 200000; // 200.000 pesos -> envío gratis
const SHIPPING_FEE_DEFAULT = 10000; // asumo 10.000 COP como tarifa de envío por debajo del umbral

function loadSelectedPayment(){
    selectedPayment = localStorage.getItem('r96_selected_payment') || PAYMENT_METHODS[0];
}
function saveSelectedPayment(m){
    selectedPayment = m;
    localStorage.setItem('r96_selected_payment', m);
}

function renderPaymentMethods(){
    const pm = document.getElementById('paymentMethods');
    if(!pm) return;
    pm.innerHTML = '';
    PAYMENT_METHODS.forEach((m, idx) => {
        const id = `pay-${idx}`;
        const label = document.createElement('label');
        label.style.display = 'block';
        label.style.marginBottom = '8px';
        label.style.cursor = 'pointer';
        label.innerHTML = `<input type="radio" name="r96_payment" id="${id}" value="${m}" ${m===selectedPayment? 'checked':''} style="margin-right:8px"> ${m}`;
        pm.appendChild(label);
        const input = label.querySelector('input');
        input.addEventListener('change', ()=>{ saveSelectedPayment(m); });
    });
}

// Persistencia
function saveCart() { localStorage.setItem('r96_cart', JSON.stringify(cart)); }
function loadCart() { try { cart = JSON.parse(localStorage.getItem('r96_cart')) || []; } catch(e){ cart = []; } }
function saveUser(user) { localStorage.setItem('r96_user_current', JSON.stringify(user)); }
function loadUser() { try { currentUser = JSON.parse(localStorage.getItem('r96_user_current')) || null; } catch(e){ currentUser = null; } }

// Usuarios registrados (simple, no seguro): stored as array in localStorage 'r96_users'
function getRegisteredUsers() {
    try { return JSON.parse(localStorage.getItem('r96_users')) || []; } catch(e) { return []; }
}
function saveRegisteredUsers(list){ localStorage.setItem('r96_users', JSON.stringify(list)); }

// Renderizado de productos en la galería (acepta filtro opcional por texto)
function applySort(list, sortBy){
    switch(sortBy){
        case 'name-asc': return list.sort((a,b)=> a.name.localeCompare(b.name));
        case 'name-desc': return list.sort((a,b)=> b.name.localeCompare(a.name));
        case 'price-asc': return list.sort((a,b)=> a.price - b.price);
        case 'price-desc': return list.sort((a,b)=> b.price - a.price);
        default: return list;
    }
}

// Handler para clicks en la tarjeta: abre modal a menos que se clickee un input o botón
function onProductCardClick(e, productId){
    const tag = (e.target && e.target.tagName) ? e.target.tagName.toLowerCase() : '';
    if(tag === 'button' || tag === 'input' || tag === 'select' || e.target.closest && e.target.closest('.btn')) return;
    showProductModal(productId);
}

function renderProducts(filterQuery){
    const gallery = document.getElementById('productsGallery');
    if(!gallery) return;
    gallery.innerHTML = '';

    // actualizar estado del filtro
    productFilterQuery = (filterQuery||'').toString();

    // Filtrar por nombre, descripción, tags y precio (si se escribe número)
    const q = productFilterQuery.trim().toLowerCase();
    let list = products.slice();
    if(q.length){
        const maybeNumber = Number(q.replace(/[^0-9]/g, ''));
        list = list.filter(p => {
            if(p.name && p.name.toLowerCase().includes(q)) return true;
            if(p.description && p.description.toLowerCase().includes(q)) return true;
            if(p.tags && p.tags.some(t=> t.toLowerCase().includes(q))) return true;
            if(!isNaN(maybeNumber) && maybeNumber>0 && (p.price === maybeNumber || p.price.toString().includes(maybeNumber.toString()))) return true;
            return false;
        });
    }

    // Orden
    list = applySort(list, productSortBy);

    // Paginación
    const totalItems = list.length;
    const pageSize = productPageSize || 6;
    const totalPages = Math.max(1, Math.ceil(totalItems / pageSize));
    if(productCurrentPage > totalPages) productCurrentPage = totalPages;
    if(productCurrentPage < 1) productCurrentPage = 1;
    const start = (productCurrentPage - 1) * pageSize;
    const pageItems = list.slice(start, start + pageSize);

    if(totalItems === 0){
        gallery.innerHTML = `<div style="color:#ccc; padding:20px">No hay productos que coincidan con "${escapeHtml(productFilterQuery)}"</div>`;
    } else {
        pageItems.forEach(p => {
            const div = document.createElement('div');
            div.className = 'product-card card';
            div.setAttribute('onclick', `onProductCardClick(event, ${p.id})`);
            div.style.padding = '10px';
                // show material snippet if available
                const materialHtml = p.material ? `<div style="color:#bbb; font-size:12px; margin-bottom:6px">Material: ${escapeHtml(p.material)}</div>` : '';
                // If product has sizes/colors, we require choosing options in the modal
                const hasOptions = (p.sizes && p.sizes.length>0) || (p.colors && p.colors.length>0);
                div.innerHTML = `
                <div class="product-image-wrapper" style="position:relative; border-radius:8px; overflow:hidden">
                    <img src="${escapeHtml(p.img)}" alt="${escapeHtml(p.name)}" style="height:140px; object-fit:cover; width:100%; cursor:pointer" onclick="showProductModal(${p.id})" title="Ver detalles">
                        <span class="price-badge" style="position:absolute; top:8px; right:8px; background:rgba(0,0,0,0.6); color:var(--coral); padding:6px 10px; border-radius:8px; font-weight:700">$${formatNumber(p.price)}</span>
                        <span id="discount-${p.id}" class="discount-badge hidden">10% si compras 5+</span>
                </div>
                <h4 style="color:var(--coral); margin-top:8px">${escapeHtml(p.name)}</h4>
                    <div style="color:#ccc; font-size:13px; margin-bottom:8px">${escapeHtml(p.description || '')}</div>
                    ${materialHtml}
                <div class="tag-list" style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:8px">
                    ${(p.tags || []).map(t=> `<span class="tag-chip" style="background:rgba(255,255,255,0.04); color:#ddd; padding:6px 8px; border-radius:999px; font-size:12px">${escapeHtml(t)}</span>`).join('')}
                </div>
                <div class="product-card-actions">
                    <input type="number" min="1" value="1" id="qty-${p.id}">
                    <button class="btn" onclick="showProductModal(${p.id})">Seleccionar</button>
                </div>
            `;
            gallery.appendChild(div);
            // Attach listener to qty input to toggle discount badge
            (function(pid){
                const qtyEl = document.getElementById(`qty-${pid}`);
                const badge = document.getElementById(`discount-${pid}`);
                if(qtyEl && badge){
                    const fn = ()=>{
                        const v = parseInt(qtyEl.value) || 0;
                        if(v >= PRODUCT_QTY_DISCOUNT_THRESHOLD) badge.classList.remove('hidden'); else badge.classList.add('hidden');
                    };
                    qtyEl.addEventListener('input', fn);
                    // initialize
                    fn();
                }
            })(p.id);
        });
    }

    // actualizar contador y paginación UI
    const showingFrom = totalItems === 0 ? 0 : (start + 1);
    const showingTo = Math.min(start + pageSize, totalItems);
    updateProductCount(`${showingFrom}-${showingTo}`, totalItems);
    renderProductPagination(totalPages, productCurrentPage);
}

function renderProductPagination(totalPages, currentPage){
    const info = document.getElementById('productPageInfo');
    const prev = document.getElementById('productPrevPage');
    const next = document.getElementById('productNextPage');
    if(info) info.textContent = `${currentPage} / ${totalPages}`;
    if(prev) prev.disabled = currentPage <= 1;
    if(next) next.disabled = currentPage >= totalPages;
}

// Helper: mostrar contador de productos
function updateProductCount(shown, total){
    const el = document.getElementById('productCount');
    if(!el) return;
    el.textContent = `Mostrando ${shown} / ${total}`;
}

// Tests simples de búsqueda para validación rápida (registra en consola)
function runProductSearchTests(){
    console.group('Tests de búsqueda (galería)');
    const cases = [
        { q: '', expectMin: products.length },
        { q: 'camiseta', expectMin: 1 },
        { q: 'gorra', expectMin: 1 },
        { q: '120000', expectMin: 1 },
        { q: 'bordado', expectMin: 1 },
        { q: 'noexisteproducto', expectMin: 0 }
    ];
    cases.forEach(c=>{
        const q = c.q;
        const prevPage = productCurrentPage;
        renderProducts(q);
        const gallery = document.getElementById('productsGallery');
        const shown = gallery ? gallery.querySelectorAll('.product-card').length : 0;
        const pass = shown >= c.expectMin;
        console.log(`buscar="${q}" -> mostrados=${shown} (esperado>=${c.expectMin}) => ${pass? 'PASS':'FAIL'}`);
        productCurrentPage = prevPage;
    });
    // Pruebas de paginación y orden
    console.group('Tests de paginación y orden');
    // forzar pageSize pequeño y verificar número de páginas
    const prevPageSize = productPageSize; const prevSort = productSortBy;
    productPageSize = 4; productCurrentPage = 1; renderProducts('');
    const gallery = document.getElementById('productsGallery');
    const shown = gallery ? gallery.querySelectorAll('.product-card').length : 0;
    console.log(`páginaSize=4 -> mostrados en página 1 = ${shown} (esperado <=4)`);
    // Orden por precio asc
    productSortBy = 'price-asc'; renderProducts('');
    console.log('Orden aplicado: price-asc (ver en UI)');
    // Restablecer
    productPageSize = prevPageSize; productSortBy = prevSort; productCurrentPage = 1; renderProducts('');
    console.groupEnd();
    console.groupEnd();
}

// Prueba automática de flujo: añade productos, edita, genera factura y verifica estados básicos (logs en consola).
function runFullFlowTests(){
    // Collect messages to display in modal and console
    const msgs = [];
    msgs.push('Inicio de pruebas automáticas (runFullFlowTests)');
    try{
        // Backup
        const prevCart = JSON.parse(JSON.stringify(cart || []));

        // 1) Limpiar carrito
        cart = []; saveCart(); renderCart();
        msgs.push('Carrito limpiado');

        // 2) Añadir un producto sin opciones (buscar uno que no tenga sizes/colors)
        const simple = products.find(p=> (!p.sizes || p.sizes.length===0) && (!p.colors || p.colors.length===0));
        if(simple){
            addToCart(simple.id, 2);
            msgs.push(`Añadido producto sin opciones: ${simple.name} x2`);
        } else msgs.push('WARN: No hay producto simple para pruebas');

        // 3) Añadir un producto con opciones (preferiblemente shoes)
        const withOptions = products.find(p=> (p.sizes && p.sizes.length>0) || (p.colors && p.colors.length>0));
        if(withOptions){
            // elegir valores válidos
            const size = (withOptions.sizes && withOptions.sizes[0]) || null;
            const color = (withOptions.colors && withOptions.colors[0]) || null;
            addToCart(withOptions.id, 3, size, color);
            msgs.push(`Añadido producto con opciones: ${withOptions.name} x3 (${size||'n/a'} / ${color||'n/a'})`);
        } else msgs.push('WARN: No hay producto con opciones para pruebas');

        // 4) Validar estado del carrito
        const computed = computeCart();
        msgs.push('Computed cart: subtotal=' + computed.subtotal + ' totalItems=' + computed.totalItems + ' total=' + computed.total);

        // 5) Editar la cantidad del primer item (si existe)
        if(cart.length>0){
            updateQtyByIndex(0, 5);
            msgs.push('Actualizada cantidad del primer item a 5');
        } else {
            msgs.push('WARN: No hay items en el carrito para editar');
        }

        // 6) Generar factura HTML y comprobar que contiene productos
        const invoiceHtml = generateInvoiceHtml();
        if(invoiceHtml && invoiceHtml.includes('<table')){
            msgs.push('Invoice HTML generado correctamente (tabla encontrada)');
        } else {
            msgs.push('ERROR: Invoice HTML no parece correcto');
        }

        // 7) Limpieza final: restaurar carrito original
        cart = prevCart; saveCart(); renderCart();
        msgs.push('Carrito restaurado al estado previo');

    } catch(err){
        msgs.push('Error durante runFullFlowTests: ' + (err && err.message ? err.message : String(err)));
    }

    // Log to console and show modal
    console.group('Run Full Flow Tests');
    msgs.forEach(m=> console.log(m));
    console.groupEnd();
    showTestResultsModal(msgs);
}

// Muestra un modal temporal con resultados de pruebas (usa DOM dinámico)
function showTestResultsModal(messages){
    try{
        const msgs = Array.isArray(messages) ? messages : [String(messages)];
        const existing = document.getElementById('r96TestModal');
        if(existing) existing.remove();
        const modal = document.createElement('div');
        modal.id = 'r96TestModal';
        modal.className = 'modal test-modal';
        modal.style.display = 'flex';
        modal.innerHTML = `
            <div class="modal-content card" style="max-width:720px; padding:20px; color:var(--negro); background:#fff;">
                <div style="display:flex; justify-content:space-between; align-items:center; gap:12px">
                    <h3 style="margin:0; color:var(--coral)">Resultados de pruebas</h3>
                    <button id="r96TestClose" class="btn" style="background:#777; color:#fff">Cerrar</button>
                </div>
                <div style="margin-top:12px; background:#f7f7f7; padding:12px; border-radius:8px; max-height:420px; overflow:auto;">
                    ${msgs.map(m=>`<div style="padding:6px 0; border-bottom:1px solid #eee; color:#222">${m}</div>`).join('')}
                </div>
            </div>
        `;
        document.body.appendChild(modal);
        document.body.style.overflow = 'hidden';
        const closeBtn = document.getElementById('r96TestClose');
        if(closeBtn) closeBtn.addEventListener('click', ()=>{ modal.remove(); document.body.style.overflow='auto'; });
    } catch(e){ console.error('No se pudo mostrar modal de test', e); }
}

// Debounce util
function debounce(fn, wait){
    let t = null;
    return function(...args){
        clearTimeout(t);
        t = setTimeout(()=> fn.apply(this, args), wait);
    };
}

// Configuración del buscador de la galería
function setupProductSearch(){
    const input = document.getElementById('productSearch');
    const clearBtn = document.getElementById('productSearchClear');
    if(!input) return;
    const handler = debounce(() => {
        const q = input.value.trim();
        productCurrentPage = 1; // reset page on new search
        if(q.length === 0) renderProducts(); else renderProducts(q);
    }, 220);
    input.addEventListener('input', handler);
    input.addEventListener('keydown', function(e){ if(e.key === 'Enter'){ handler(); } });
    if(clearBtn) clearBtn.addEventListener('click', ()=>{ input.value = ''; renderProducts(); input.focus(); });
    // inicializar contador y mostrar todos
    updateProductCount(products.length, products.length);

    // wiring for sort and page size and pagination
    const sortEl = document.getElementById('productSort');
    const pageSizeEl = document.getElementById('productPageSize');
    const prevBtn = document.getElementById('productPrevPage');
    const nextBtn = document.getElementById('productNextPage');
    if(sortEl){ sortEl.addEventListener('change', ()=>{ productSortBy = sortEl.value; productCurrentPage = 1; renderProducts(productFilterQuery); }); }
    if(pageSizeEl){ pageSizeEl.addEventListener('change', ()=>{ productPageSize = parseInt(pageSizeEl.value)||6; productCurrentPage = 1; renderProducts(productFilterQuery); }); }
    if(prevBtn){ prevBtn.addEventListener('click', ()=>{ if(productCurrentPage>1){ productCurrentPage--; renderProducts(productFilterQuery); } }); }
    if(nextBtn){ nextBtn.addEventListener('click', ()=>{ productCurrentPage++; renderProducts(productFilterQuery); }); }
}

// Util
function formatNumber(n){ return n.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.'); }

// Carrito
// Añadir al carrito, soporta opciones (size/color). Si se encuentra un item con mismo producto+opciones, suma qty.
function addToCart(productId, qty = null, selectedSize = null, selectedColor = null){
    // si qty no fue provisto, intentar tomar del input de la tarjeta
    if(qty === null){
        const qtyInput = document.getElementById(`qty-${productId}`);
        qty = qtyInput ? Math.max(1, parseInt(qtyInput.value) || 1) : 1;
    }
    qty = Math.max(1, parseInt(qty) || 1);

    // Normalizar strings
    if(selectedSize === undefined) selectedSize = null;
    if(selectedColor === undefined) selectedColor = null;

    // Buscar si ya existe el mismo producto con las mismas opciones
    const existing = cart.find(c => c.productId === productId && (c.selectedSize || null) === (selectedSize || null) && (c.selectedColor || null) === (selectedColor || null));
    if(existing){
        existing.qty = (existing.qty || 0) + qty;
    } else {
        cart.push({ productId, qty, selectedSize: selectedSize || null, selectedColor: selectedColor || null });
    }
    saveCart();
    renderCart();
    // Mostrar notificación breve y abrir panel del carrito para feedback inmediato
    try{
        const prod = products.find(p=>p.id===productId);
        const pname = prod ? prod.name : 'producto';
        showToast(`Añadido al carrito: ${pname} x${qty}`);
        openCartPanel(true);
    }catch(e){ /* ignore */ }
}

// Actualizar cantidad por índice (cada variante es un elemento en cart)
function updateQtyByIndex(index, qty){
    qty = Math.max(0, parseInt(qty) || 0);
    if(index < 0 || index >= cart.length) return;
    if(qty === 0){ cart.splice(index, 1); } else { cart[index].qty = qty; }
    saveCart(); renderCart();
}

function removeFromCartByIndex(index){
    if(index < 0 || index >= cart.length) return;
    cart.splice(index, 1);
    saveCart(); renderCart();
}

function computeCart(){
    const details = cart.map(item => {
        const prod = products.find(p=>p.id===item.productId);
        const price = prod ? prod.price : 0;
        const qty = item.qty;
        const subtotal = price * qty;
        const prodDiscount = qty >= PRODUCT_QTY_DISCOUNT_THRESHOLD ? Math.round(subtotal * PRODUCT_QTY_DISCOUNT_RATE) : 0;
        const total = subtotal - prodDiscount;
        return { product: prod, qty, price, subtotal, prodDiscount, total, selectedSize: item.selectedSize || null, selectedColor: item.selectedColor || null };
    });
    const subtotal = details.reduce((s,d)=>s+d.subtotal,0);
    const discountsProducts = details.reduce((s,d)=>s+d.prodDiscount,0);
    const totalItems = details.reduce((s,d)=>s+d.qty,0);
    const cartDiscount = totalItems >= CART_TOTAL_ITEMS_DISCOUNT_THRESHOLD ? Math.round((subtotal - discountsProducts) * CART_TOTAL_ITEMS_DISCOUNT_RATE) : 0;
    const total = subtotal - discountsProducts - cartDiscount;
    return { details, subtotal, discountsProducts, cartDiscount, totalItems, total };
}

function renderCart(){
    const cartPanel = document.getElementById('cartPanel');
    const cartItems = document.getElementById('cartItems');
    const cartCount = document.getElementById('cartCount');
    const cartSummary = document.getElementById('cartSummary');
    if(!cartItems || !cartCount) return;
    if(cart.length===0){
        cartItems.innerHTML = '<p style="color:#ccc">El carrito está vacío</p>';
    } else {
        cartItems.innerHTML = '';
        cart.forEach((item, idx) => {
            const prod = products.find(p=>p.id===item.productId) || { name: 'Producto', img: '', price: 0 };
            const div = document.createElement('div');
            div.style.display='flex'; div.style.gap='8px'; div.style.marginBottom='8px'; div.style.alignItems='center';
            const opts = [];
            if(item.selectedSize) opts.push(`Talla: ${item.selectedSize}`);
            if(item.selectedColor) opts.push(`Color: ${item.selectedColor}`);
            if(prod.material) opts.push(`Material: ${prod.material}`);
            const optsHtml = opts.length ? `<div style="color:#bbb; font-size:12px">${opts.join(' | ')}</div>` : '';
            div.innerHTML = `
                <img src="${prod.img}" style="width:64px; height:48px; object-fit:cover; border-radius:6px">
                <div style="flex:1">
                    <div style="color:var(--coral); font-weight:700">${prod.name}</div>
                    <div style="color:#ddd; font-size:13px">$${formatNumber(prod.price)} c/u</div>
                    ${optsHtml}
                </div>
                <div style="display:flex; flex-direction:column; gap:6px; align-items:flex-end">
                    <input type="number" min="0" value="${item.qty}" style="width:72px; padding:6px; border-radius:6px; background:rgba(255,255,255,0.02); color:#fff; border:1px solid rgba(255,255,255,0.06)" onchange="updateQtyByIndex(${idx}, this.value)">
                    <div style="display:flex; gap:6px">
                        <button style="background:#5a9bd8; color:#fff; border:none; padding:6px 8px; border-radius:6px; cursor:pointer" onclick="editCartItem(${idx})">Editar</button>
                        <button style="background:#aa4444; color:#fff; border:none; padding:6px 8px; border-radius:6px; cursor:pointer" onclick="removeFromCartByIndex(${idx})">Quitar</button>
                    </div>
                </div>
            `;
            cartItems.appendChild(div);
        });
    }
    const computed = computeCart();
    cartSummary.innerHTML = `
        <div style="color:#ddd">Subtotal: <strong>$${formatNumber(computed.subtotal)}</strong></div>
        <div style="color:#f9b3b2">Descuentos por cantidad: <strong>$${formatNumber(computed.discountsProducts)}</strong></div>
        <div style="color:#f9b3b2">Descuento por cantidad total (${computed.totalItems} items): <strong>$${formatNumber(computed.cartDiscount)}</strong></div>
        <div style="margin-top:8px; color:var(--coral); font-size:18px">Total: <strong>$${formatNumber(computed.total)}</strong></div>
    `;
    cartCount.textContent = computed.totalItems;
}

// Toast notification helper (small transient message)
function showToast(message, duration = 2200){
    try{
        // remove existing toast container if present
        let container = document.getElementById('r96ToastContainer');
        if(!container){
            container = document.createElement('div');
            container.id = 'r96ToastContainer';
            container.style.position = 'fixed';
            container.style.right = '16px';
            container.style.bottom = '16px';
            container.style.zIndex = 12000;
            container.style.display = 'flex';
            container.style.flexDirection = 'column';
            container.style.gap = '8px';
            document.body.appendChild(container);
        }
        const t = document.createElement('div');
        t.className = 'r96-toast';
        t.textContent = message;
        t.style.background = 'rgba(0,0,0,0.85)';
        t.style.color = '#fff';
        t.style.padding = '10px 14px';
        t.style.borderRadius = '8px';
        t.style.boxShadow = '0 6px 18px rgba(0,0,0,0.4)';
        t.style.fontWeight = '600';
        t.style.fontSize = '14px';
        t.style.maxWidth = '320px';
        t.style.whiteSpace = 'nowrap';
        t.style.overflow = 'hidden';
        t.style.textOverflow = 'ellipsis';
        container.appendChild(t);
        setTimeout(()=>{
            t.style.transition = 'transform 280ms ease, opacity 260ms ease';
            t.style.transform = 'translateY(-8px)';
            t.style.opacity = '0';
        }, duration - 280);
        setTimeout(()=>{ try{ t.remove(); }catch(e){} }, duration);
    }catch(e){ console.warn('Toast error', e); }
}

// Open or close the cart panel programmatically. If show===true, open it; if false, close it; if omitted, toggle.
function openCartPanel(show){
    const panel = document.getElementById('cartPanel');
    if(!panel) return;
    if(typeof show === 'undefined'){
        panel.classList.toggle('open');
        if(panel.classList.contains('open')) document.body.style.overflow = 'hidden'; else document.body.style.overflow = 'auto';
        return;
    }
    if(show){
        panel.classList.add('open');
        document.body.style.overflow = 'hidden';
    } else {
        panel.classList.remove('open');
        document.body.style.overflow = 'auto';
    }
}

// Invoice
function generateInvoiceHtml(){
    const computed = computeCart();
    const user = currentUser ? currentUser.user : 'Invitado';
    // Calcular envío según política
    const shippingAmount = (computed.total >= SHIPPING_FREE_THRESHOLD) ? 0 : SHIPPING_FEE_DEFAULT;
    const totalWithShipping = computed.total + shippingAmount;
    // Header con logo
    const logoSrc = 'imagenes/logo.png';
    let html = `
        <div style="display:flex; align-items:center; gap:12px;">
            <img src="${logoSrc}" alt="Ruta 96" style="height:64px; object-fit:contain;">
            <div>
                <h2 style="margin:0;color:var(--coral)">Ruta 96 - Factura de Compra</h2>
                <div style="color:#ddd; font-size:13px">Cliente: <strong>${escapeHtml(user)}</strong></div>
            </div>
        </div>
        <hr style="border-color:rgba(255,255,255,0.06); margin:12px 0">
        <table style="width:100%; border-collapse:collapse; color:#fff">`;
    html += `<thead><tr style="text-align:left"><th>Producto</th><th>Cant.</th><th>Precio</th><th>Subtotal</th><th>Descuento</th><th>Total</th></tr></thead><tbody>`;
    computed.details.forEach(d => {
        const opts = [];
        if(d.selectedSize) opts.push(`Talla: ${escapeHtml(d.selectedSize)}`);
        if(d.selectedColor) opts.push(`Color: ${escapeHtml(d.selectedColor)}`);
        const optsHtml = opts.length ? `<div style="color:#bbb; font-size:12px">${opts.join(' | ')}</div>` : '';
        html += `<tr><td>${escapeHtml(d.product.name)}${optsHtml}</td><td>${d.qty}</td><td>$${formatNumber(d.price)}</td><td>$${formatNumber(d.subtotal)}</td><td>$${formatNumber(d.prodDiscount)}</td><td>$${formatNumber(d.total)}</td></tr>`;
    });
    html += `</tbody></table>`;
    html += `<div style="margin-top:12px;color:#ddd">Subtotal: <strong>$${formatNumber(computed.subtotal)}</strong></div>`;
    html += `<div style="color:#f9b3b2">Descuentos: <strong>$${formatNumber(computed.discountsProducts + computed.cartDiscount)}</strong></div>`;
    html += `<div style="margin-top:8px;color:var(--coral); font-size:20px">Total sin envío: <strong>$${formatNumber(computed.total)}</strong></div>`;
    html += `<div style="margin-top:6px;color:#ddd">Envío: <strong>${shippingAmount === 0 ? 'GRATIS' : '$' + formatNumber(shippingAmount)}</strong></div>`;
    html += `<div style="margin-top:8px;color:var(--coral); font-size:20px">Total a pagar (incluye envío): <strong>$${formatNumber(totalWithShipping)}</strong></div>`;
    const paymentLabel = selectedPayment || localStorage.getItem('r96_selected_payment') || 'No seleccionado';
    html += `<div style="margin-top:12px"><strong>Método de pago seleccionado:</strong> <em>${paymentLabel}</em></div>`;

    // Formulario simple para datos de envío (guía)
    html += `
        <hr style="border-color:rgba(255,255,255,0.04); margin:12px 0">
        <h4 style="margin:6px 0; color:var(--coral)">Guía de envío</h4>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px; margin-top:8px">
            <input id="shipName" placeholder="Nombre destinatario" value="${currentUser ? currentUser.user : ''}" style="padding:8px; border-radius:6px;">
            <input id="shipPhone" placeholder="Teléfono" style="padding:8px; border-radius:6px;">
            <input id="shipAddress" placeholder="Dirección de entrega" style="grid-column:1 / -1; padding:8px; border-radius:6px;">
            <input id="shipCity" placeholder="Ciudad" style="padding:8px; border-radius:6px;">
        </div>
        <div style="display:flex; gap:8px; margin-top:10px">
            <button class="btn" onclick="generateShippingGuideHtml()">Generar guía de envío</button>
            <button class="btn" onclick="downloadShippingGuidePdf()" style="background:#2a7bbd">Descargar guía (PDF)</button>
        </div>
    `;
    html += `
        <div style="display:flex; gap:8px; margin-top:12px">
            <button class="btn" onclick="finalizePurchase()">Confirmar compra</button>
            <button class="btn" onclick="downloadInvoicePdf()" style="background:#2a7bbd">Descargar PDF</button>
            <button class="btn" onclick="printInvoice()" style="background:#444">Imprimir</button>
            <button class="btn" onclick="closeInvoiceModal()" style="background:#777">Cerrar</button>
        </div>
    `;
    return html;
}

function showInvoice(){
    const modal = document.getElementById('invoiceModal');
    const content = document.getElementById('invoiceContent');
    if(!modal || !content) return; // protección si el DOM cambia
    content.innerHTML = generateInvoiceHtml();
    modal.style.display = 'flex';
    document.body.style.overflow = 'hidden';
    // focus al modal para accesibilidad
    const firstBtn = content.querySelector('button'); if(firstBtn) firstBtn.focus();
}

// Validación previa a mostrar factura en checkout: exige método de pago seleccionado
function checkoutValidateAndShow(){
    const sel = selectedPayment || localStorage.getItem('r96_selected_payment');
    if(!sel){ alert('Selecciona un método de pago antes de continuar.'); return; }
    if(cart.length===0){ alert('Carrito vacío'); return; }
    showInvoice();
}

function closeInvoiceModal(){
    const modal = document.getElementById('invoiceModal');
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
}

async function finalizePurchase(){
    const computed = computeCart();
    const shippingAmount = (computed.total >= SHIPPING_FREE_THRESHOLD) ? 0 : SHIPPING_FEE_DEFAULT;
    const totalFinal = computed.total + shippingAmount;

    const invoiceData = {
        subtotal: computed.subtotal,
        descuentoProducto: computed.discountsProducts,
        descuentoCarrito: computed.cartDiscount,
        envio: shippingAmount,
        total: totalFinal,
        metodoPago: selectedPayment || localStorage.getItem('r96_selected_payment') || null,
        nombreDestinatario: (document.getElementById('shipName') || {}).value || null,
        telefonoEnvio:      (document.getElementById('shipPhone') || {}).value || null,
        direccionEnvio:     (document.getElementById('shipAddress') || {}).value || null,
        ciudadEnvio:        (document.getElementById('shipCity') || {}).value || null,
        items: computed.details.map(d => ({
            productoId: d.product ? d.product.id : null,
            nombreProducto: d.product ? d.product.name : 'Producto',
            cantidad: d.qty,
            precioUnitario: d.price,
            talla: d.selectedSize || null,
            color: d.selectedColor || null,
            material: d.product ? (d.product.material || null) : null,
            descuento: d.prodDiscount
        }))
    };

    const result = await apiCreateInvoice(invoiceData);
    if(result && result.success){
        cart = []; saveCart(); renderCart(); closeInvoiceModal();
        const num = result.data && result.data.numero_factura ? result.data.numero_factura : '';
        alert('¡Compra registrada! Gracias por tu pedido.' + (num ? '\nN\u00b0 Factura: ' + num : ''));
    } else {
        alert('Error al registrar la compra: ' + ((result && result.message) || 'Error de conexi\u00f3n'));
    }
}

// Imprimir / abrir invoice en nueva ventana (print friendly)
function printInvoice(){
    const computed = computeCart();
    const content = generateInvoiceHtml();
    // Abrir nueva ventana
    const w = window.open('', '_blank', 'toolbar=0,location=0,menubar=0');
    if(!w) return alert('Por favor permite ventanas emergentes para imprimir');
    const style = `
        <style>
            body{ font-family: Arial, Helvetica, sans-serif; color:#111; padding:20px }
            h2{ color: #FE6361 }
            table{ width:100%; border-collapse:collapse }
            th, td{ padding:8px; border-bottom:1px solid #ddd; text-align:left }
        </style>
    `;
    w.document.write(`<!doctype html><html><head><title>Factura Ruta 96</title>${style}</head><body>${content}</body></html>`);
    w.document.close();
    // Esperar un poco a que renderice y lanzar print
    setTimeout(()=>{ w.print(); /* opcional: w.close(); */ }, 600);
}

// Descargar factura como PDF usando html2pdf.js
function downloadInvoicePdf(){
    const invoiceEl = document.getElementById('invoiceContent');
    if(!invoiceEl) return alert('No se encontró el contenido de la factura');
    if(typeof html2pdf === 'undefined'){
        return alert('La librería de PDF no está cargada. Asegúrate de conexión a internet o que el script esté presente.');
    }

    // Clonar para limpiar estilos y evitar cambios en DOM
    const clone = invoiceEl.cloneNode(true);
    // Opcional: ajustar estilos del clone (fuentes, colores neutrales) para impresión en PDF
    const wrapper = document.createElement('div');
    wrapper.style.padding = '10px';
    wrapper.style.background = '#fff';
    wrapper.style.color = '#111';
    wrapper.appendChild(clone);

    const now = new Date();
    const y = now.getFullYear();
    const m = String(now.getMonth()+1).padStart(2,'0');
    const d = String(now.getDate()).padStart(2,'0');
    const hh = String(now.getHours()).padStart(2,'0');
    const mm = String(now.getMinutes()).padStart(2,'0');
    const filename = `factura_ruta96_${y}${m}${d}_${hh}${mm}.pdf`;

    const opt = {
        margin:       10,
        filename:     filename,
        image:        { type: 'jpeg', quality: 0.98 },
        html2canvas:  { scale: 2, useCORS: true },
        jsPDF:        { unit: 'mm', format: 'a4', orientation: 'portrait' }
    };

    // Generar PDF y luego añadir encabezado/pie en cada página usando el objeto jsPDF que devuelve html2pdf
    html2pdf().set(opt).from(wrapper).toPdf().get('pdf').then(function (pdf) {
        try {
            const totalPages = pdf.internal.getNumberOfPages();

            // Preparar logo como dataURL para añadir en cada página (si existe)
            const logoSrc = 'imagenes/logo.png';
            getImageDataUrl(logoSrc, function(logoDataUrl){
                for (let i = 1; i <= totalPages; i++){
                    pdf.setPage(i);
                    // Encabezado: logo + empresa
                    if(logoDataUrl){
                        try { pdf.addImage(logoDataUrl, 'PNG', 10, 8, 30, 12); } catch(e) { /* ignore image errors */ }
                    }
                    pdf.setFontSize(12);
                    pdf.setTextColor(254,99,97); // coral
                    pdf.text('Ruta 96 - Dotaciones Empresariales', 48, 15);
                    pdf.setFontSize(8);
                    pdf.setTextColor(80,80,80);
                    const dateStr = new Date().toLocaleString();
                    pdf.text(`Fecha: ${dateStr}`, 48, 20);

                    // Pie: NIT y dirección a la izquierda, número de página a la derecha
                    const pageWidth = pdf.internal.pageSize.getWidth();
                    const pageHeight = pdf.internal.pageSize.getHeight();
                    pdf.setFontSize(8);
                    pdf.setTextColor(60,60,60);
                    pdf.text('NIT: 900.000.000-0 | Medellín, Barrio Buenos Aires | Tel: 3234619002', 10, pageHeight - 10);
                    pdf.text(`Página ${i} / ${totalPages}`, pageWidth - 40, pageHeight - 10);
                }

                // Guardar el PDF final con encabezado y pie
                pdf.save(filename);
            });
        } catch(err){
            console.error('Error añadiendo encabezado/pie al PDF', err);
            // fallback: guardar el PDF sin encabezado/pie
            pdf.save(filename);
        }
    });
}

// Convierte una imagen relativa a dataURL (callback por compatibilidad)
function getImageDataUrl(src, cb){
    const img = new Image();
    img.crossOrigin = 'anonymous';
    img.onload = function(){
        try{
            const canvas = document.createElement('canvas');
            canvas.width = img.width;
            canvas.height = img.height;
            const ctx = canvas.getContext('2d');
            ctx.drawImage(img, 0, 0);
            const dataURL = canvas.toDataURL('image/png');
            cb(dataURL);
        } catch(e){ cb(null); }
    };
    img.onerror = function(){ cb(null); };
    img.src = src;
}

// ------------------ Modal background video injector ------------------
// Tries several common paths (you can add more). It creates a muted, looping
// <video> element and inserts it as the first child of every .modal-content.card.
function setupModalBackgroundVideos(){
    const candidates = [
        'imagenes/video.mp4',
        'imagenes/bg_video.mp4',
        'imagenes/background.mp4',
        'video.mp4',
        'bg/video.mp4'
    ];

    function tryNext(list){
        if(!list.length) return; // no candidate found
        const src = list.shift();
        // Try to load metadata to check if file exists and is a playable video
        const v = document.createElement('video');
        v.preload = 'metadata';
        v.muted = true;
        v.playsInline = true;
        v.src = src;
        let handled = false;
        const onSuccess = ()=>{
            if(handled) return; handled = true;
            insertVideoIntoModals(src);
            cleanup();
        };
        const onError = ()=>{
            if(handled) return; handled = true;
            cleanup();
            tryNext(list);
        };
        function cleanup(){
            v.removeEventListener('loadedmetadata', onSuccess);
            v.removeEventListener('error', onError);
            try{ v.src = ''; }catch(e){}
        }
        v.addEventListener('loadedmetadata', onSuccess);
        v.addEventListener('error', onError);
        // attempt to load
        try { v.load(); } catch(e){ onError(); }
        // fallback timeout: if not loaded within 1.2s, treat as error and try next
        setTimeout(()=>{ if(!handled) onError(); }, 1400);
    }

    function insertVideoIntoModals(src){
        const modals = document.querySelectorAll('.modal-content.card');
        modals.forEach(mc => {
            // avoid duplicates
            if(mc.querySelector('.modal-bg-video')) return;
            const vid = document.createElement('video');
            vid.className = 'modal-bg-video';
            vid.autoplay = true; vid.muted = true; vid.loop = true; vid.playsInline = true;
            vid.src = src;
            vid.setAttribute('aria-hidden','true');
            // insert as first child so other content sits above
            mc.insertBefore(vid, mc.firstChild);
            // wait for small moment then fade-in class
            setTimeout(()=>{ vid.classList.add('fade-in'); try{ vid.play(); }catch(e){} }, 120);
        });
    }

    tryNext(Array.from(candidates));
}


// Generar guía de envío en nueva ventana (printable)
function generateShippingGuideHtml(){
    const computed = computeCart();
    const shippingAmount = (computed.total >= SHIPPING_FREE_THRESHOLD) ? 0 : SHIPPING_FEE_DEFAULT;
    const name = document.getElementById('shipName')?.value || (currentUser ? currentUser.user : 'Destinatario');
    const phone = document.getElementById('shipPhone')?.value || '';
    const address = document.getElementById('shipAddress')?.value || '';
    const city = document.getElementById('shipCity')?.value || '';

    let html = `<div style="font-family:Arial,Helvetica,sans-serif; padding:20px; color:#111">`;
    html += `<h2>Guía de envío - Ruta 96</h2><div>Fecha: <strong>${new Date().toLocaleString()}</strong></div>`;
    html += `<hr>`;
    html += `<h3>Destinatario</h3><div><strong>${escapeHtml(name)}</strong></div><div>Tel: ${escapeHtml(phone)}</div><div>Dirección: ${escapeHtml(address)}</div><div>Ciudad: ${escapeHtml(city)}</div>`;
    html += `<hr>`;
    html += `<h3>Resumen del pedido</h3><table style="width:100%; border-collapse:collapse"><thead><tr><th style="text-align:left">Producto</th><th>Cant.</th><th>Precio</th></tr></thead><tbody>`;
    computed.details.forEach(d => {
        html += `<tr><td style="padding:6px 0">${escapeHtml(d.product.name)}</td><td>${d.qty}</td><td>$${formatNumber(d.price)}</td></tr>`;
    });
    html += `</tbody></table>`;
    html += `<div style="margin-top:8px">Subtotal: <strong>$${formatNumber(computed.total)}</strong></div>`;
    html += `<div>Envío: <strong>${shippingAmount === 0 ? 'GRATIS' : '$' + formatNumber(shippingAmount)}</strong></div>`;
    html += `<div style="margin-top:8px; font-size:18px">Total a pagar: <strong>$${formatNumber(computed.total + shippingAmount)}</strong></div>`;
    html += `<hr><div style="font-size:12px; color:#666">Guarda esta guía para seguimiento y contacto con nuestro servicio al cliente.</div>`;
    html += `</div>`;

    // Abrir en nueva ventana y forzar impresión
    const w = window.open('', '_blank');
    if(!w) return alert('Por favor permite ventanas emergentes para generar la guía');
    const style = `<style>body{font-family:Arial,Helvetica,sans-serif;padding:20px;color:#111}table{width:100%;border-collapse:collapse}th,td{padding:6px;border-bottom:1px solid #eee;text-align:left}</style>`;
    w.document.write(`<!doctype html><html><head><title>Guía de envío - Ruta 96</title>${style}</head><body>${html}</body></html>`);
    w.document.close();
    setTimeout(()=>{ w.print(); }, 500);
}

// Descargar guía de envío como PDF (usa html2pdf si está disponible)
function downloadShippingGuidePdf(){
    if(typeof html2pdf === 'undefined') return alert('La librería de PDF no está cargada.');
    const computed = computeCart();
    const shippingAmount = (computed.total >= SHIPPING_FREE_THRESHOLD) ? 0 : SHIPPING_FEE_DEFAULT;
    const name = document.getElementById('shipName')?.value || (currentUser ? currentUser.user : 'Destinatario');
    const phone = document.getElementById('shipPhone')?.value || '';
    const address = document.getElementById('shipAddress')?.value || '';
    const city = document.getElementById('shipCity')?.value || '';

    let html = `<div style="font-family:Arial,Helvetica,sans-serif; padding:20px; color:#111">`;
    html += `<h2>Guía de envío - Ruta 96</h2><div>Fecha: <strong>${new Date().toLocaleString()}</strong></div>`;
    html += `<hr>`;
    html += `<h3>Destinatario</h3><div><strong>${escapeHtml(name)}</strong></div><div>Tel: ${escapeHtml(phone)}</div><div>Dirección: ${escapeHtml(address)}</div><div>Ciudad: ${escapeHtml(city)}</div>`;
    html += `<hr>`;
    html += `<h3>Resumen del pedido</h3><table style="width:100%; border-collapse:collapse"><thead><tr><th style="text-align:left">Producto</th><th>Cant.</th><th>Precio</th></tr></thead><tbody>`;
    computed.details.forEach(d => {
        html += `<tr><td style="padding:6px 0">${escapeHtml(d.product.name)}</td><td>${d.qty}</td><td>$${formatNumber(d.price)}</td></tr>`;
    });
    html += `</tbody></table>`;
    html += `<div style="margin-top:8px">Subtotal: <strong>$${formatNumber(computed.total)}</strong></div>`;
    html += `<div>Envío: <strong>${shippingAmount === 0 ? 'GRATIS' : '$' + formatNumber(shippingAmount)}</strong></div>`;
    html += `<div style="margin-top:8px; font-size:18px">Total a pagar: <strong>$${formatNumber(computed.total + shippingAmount)}</strong></div>`;
    html += `<hr><div style="font-size:12px; color:#666">Guarda esta guía para seguimiento y contacto con nuestro servicio al cliente.</div>`;
    html += `</div>`;

    const wrapper = document.createElement('div'); wrapper.style.padding='10px'; wrapper.style.background='#fff'; wrapper.appendChild(document.createRange().createContextualFragment(html));
    const now = new Date();
    const filename = `guia_envio_ruta96_${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}.pdf`;
    const opt = { margin:10, filename: filename, image:{type:'jpeg',quality:0.98}, html2canvas:{scale:2,useCORS:true}, jsPDF:{unit:'mm',format:'a4',orientation:'portrait'} };
    html2pdf().set(opt).from(wrapper).save();
}

// Small helper to escape HTML in user input when embedding
function escapeHtml(str){
    if(!str) return '';
    return String(str).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
}

// Cerrar sesión simple
function doLogout(){
    if(!confirm('¿Deseas cerrar sesión?')) return;
    currentUser = null;
    localStorage.removeItem('r96_user_current');
    updateLoginButton();
    // opcional: limpiar carrito al cerrar sesión? no lo hacemos por ahora
}

// Historial de facturas
async function showHistoryModal(){
    const modal = document.getElementById('historyModal');
    const content = document.getElementById('historyContent');
    content.innerHTML = '<p style="color:#ccc">Cargando...</p>';
    modal.style.display='flex'; document.body.style.overflow='hidden';

    const history = await apiGetInvoices();
    window.__r96_historyShown = Array.isArray(history) ? history : [];

    if(!Array.isArray(history) || history.length===0){
        content.innerHTML = '<p style="color:#ccc">No hay facturas registradas.</p>';
    } else {
        content.innerHTML = '';
        history.slice().reverse().forEach((h, idx)=>{
            const realIdx = history.length - 1 - idx;
            const d = new Date(h.date).toLocaleString();
            const row = document.createElement('div');
            row.style.display='flex'; row.style.justifyContent='space-between'; row.style.alignItems='center'; row.style.padding='8px 0'; row.style.borderBottom='1px solid rgba(255,255,255,0.04)';
            const numStr = h.numeroFactura ? ` — #${escapeHtml(h.numeroFactura)}` : '';
            const estadoStr = h.estado ? ` [${escapeHtml(h.estado)}]` : '';
            row.innerHTML = `<div><strong>${d}${numStr}</strong><div style="color:#ccc">Cliente: ${escapeHtml(h.user)} — Total: $${formatNumber(h.total)}${estadoStr}</div></div>`;
            const btn = document.createElement('button'); btn.className='btn'; btn.style.padding='6px 10px'; btn.textContent='Ver'; btn.onclick = ()=>{ showInvoiceFromHistory(realIdx); };
            row.appendChild(btn);
            content.appendChild(row);
        });
    }
}

function closeHistoryModal(){ document.getElementById('historyModal').style.display='none'; document.body.style.overflow='auto'; }

function showInvoiceFromHistory(index){
    // Prefer the last shown history (user-specific) when available
    const history = (window.__r96_historyShown && Array.isArray(window.__r96_historyShown)) ? window.__r96_historyShown : JSON.parse(localStorage.getItem('r96_invoices')||'[]');
    const entry = history[index];
    if(!entry) return alert('Factura no encontrada');
    // Render invoice in invoiceModal
    const content = document.getElementById('invoiceContent');
    const modal = document.getElementById('invoiceModal');
    if(!content || !modal) return alert('No se puede mostrar la factura (elementos faltantes)');
    let html = `<h2>Factura - ${new Date(entry.date).toLocaleString()}</h2><p>Cliente: <strong>${entry.user}</strong></p><table style="width:100%; border-collapse:collapse; color:#fff">`;
    html += `<thead><tr style="text-align:left"><th>Producto</th><th>Cant.</th><th>Precio</th><th>Subtotal</th><th>Descuento</th><th>Total</th></tr></thead><tbody>`;
    entry.items.forEach(d=>{
        const opts = [];
        if(d.selectedSize) opts.push(`Talla: ${escapeHtml(d.selectedSize)}`);
        if(d.selectedColor) opts.push(`Color: ${escapeHtml(d.selectedColor)}`);
        const optsHtml = opts.length ? `<div style="color:#bbb; font-size:12px">${opts.join(' | ')}</div>` : '';
        html += `<tr><td>${escapeHtml(d.product.name)}${optsHtml}</td><td>${d.qty}</td><td>$${formatNumber(d.price)}</td><td>$${formatNumber(d.subtotal)}</td><td>$${formatNumber(d.prodDiscount)}</td><td>$${formatNumber(d.total)}</td></tr>`;
    });
    html += `</tbody></table>`;
    if(entry && typeof entry.subtotal !== 'undefined'){
        html += `<div style="margin-top:12px;color:#ddd">Subtotal: <strong>$${formatNumber(entry.subtotal)}</strong></div>`;
        html += `<div style="color:#ddd">Envío: <strong>${(entry.shipping && entry.shipping>0) ? '$' + formatNumber(entry.shipping) : 'GRATIS'}</strong></div>`;
        html += `<div style="margin-top:8px;color:var(--coral); font-size:18px">Total: <strong>$${formatNumber(entry.total)}</strong></div>`;
    } else {
        html += `<div style="margin-top:12px;color:#ddd">Total: <strong>$${formatNumber(entry.total)}</strong></div>`;
    }
    content.innerHTML = html;
    document.getElementById('invoiceModal').style.display='flex'; document.body.style.overflow='hidden';
}

// Mostrar modal de detalles de producto
function showProductModal(productId, editIndex = null){
    const p = products.find(x=>x.id===productId);
    const modal = document.getElementById('productModal');
    const content = document.getElementById('productModalContent');
    if(!p || !modal || !content) return;
    // Construir selects de tallas y colores si existen
    let sizeHtml = '';
    if(p.sizes && p.sizes.length){
        // placeholder option to force explicit selection
        sizeHtml = `<label>Talla</label><select id="modalSize"><option value="">Selecciona...</option>${p.sizes.map(s=>`<option value="${s}">${s}</option>`).join('')}</select>`;
    }
    let colorHtml = '';
    if(p.colors && p.colors.length){
        colorHtml = `<label>Color</label><select id="modalColor"><option value="">Selecciona...</option>${p.colors.map(c=>`<option value="${c}">${c}</option>`).join('')}</select>`;
    }

    content.innerHTML = `
        <div class="product-detail-grid">
            <div class="product-detail-media">
                <img src="${p.img}" alt="${p.name}">
            </div>
            <div class="product-detail-info">
                <h2 style="color:var(--coral)">${p.name}</h2>
                <div class="product-price">$<span>${formatNumber(p.price)}</span></div>
                <p class="product-description">${p.description || ''}</p>
                <div class="product-material">Material: ${p.material || 'No especificado'}</div>
                <div class="product-detail-tags">${(p.tags||[]).map(t=>`<span class="tag-chip">${t}</span>`).join('')}</div>
                <div class="product-detail-options">
                    <div>
                        <label>Cantidad</label>
                        <input id="modalQty" type="number" min="1" value="1">
                    </div>
                    ${sizeHtml ? `<div>${sizeHtml}</div>` : ''}
                    ${colorHtml ? `<div>${colorHtml}</div>` : ''}
                </div>
                <p class="product-discount-note">Descuento por cantidad: <strong>10% por artículo a partir de ${PRODUCT_QTY_DISCOUNT_THRESHOLD} unidades</strong></p>
                <div class="product-detail-actions">
                    <button class="btn" id="modalAddBtn">Añadir al carrito</button>
                    <button class="btn btn-close" onclick="closeProductModal()">Cerrar</button>
                </div>
            </div>
        </div>
    `;
    modal.style.display = 'flex'; document.body.style.overflow = 'hidden';
    // If editing an existing cart item, prefill values
    if(editIndex !== null && typeof editIndex === 'number'){
        const existing = cart[editIndex];
        if(existing){
            const qtyEl = document.getElementById('modalQty');
            if(qtyEl) qtyEl.value = existing.qty || 1;
            const sizeEl = document.getElementById('modalSize');
            const colorEl = document.getElementById('modalColor');
            if(sizeEl && existing.selectedSize) sizeEl.value = existing.selectedSize;
            if(colorEl && existing.selectedColor) colorEl.value = existing.selectedColor;
        }
    }
    // conectar añadir desde modal (leer talla/color si existen)
    const addBtn = document.getElementById('modalAddBtn');
    if(addBtn){
        addBtn.onclick = ()=>{
            const q = parseInt(document.getElementById('modalQty').value) || 1;
            const sizeEl = document.getElementById('modalSize');
            const colorEl = document.getElementById('modalColor');
            const sizeVal = sizeEl ? sizeEl.value : null;
            const colorVal = colorEl ? colorEl.value : null;
            // If selects exist, require explicit selection
            if(sizeEl && (!sizeVal || sizeVal === '')){ alert('Selecciona una talla'); return; }
            if(colorEl && (!colorVal || colorVal === '')){ alert('Selecciona un color'); return; }
            if(editIndex !== null && typeof editIndex === 'number'){
                // update existing cart entry
                if(editIndex >= 0 && editIndex < cart.length){
                    cart[editIndex].qty = q;
                    cart[editIndex].selectedSize = sizeVal || null;
                    cart[editIndex].selectedColor = colorVal || null;
                    saveCart(); renderCart(); closeProductModal();
                    return;
                }
            }
            // normal add
            addToCart(p.id, q, sizeVal, colorVal);
            closeProductModal();
        };
    }
}

function closeProductModal(){
    const modal = document.getElementById('productModal');
    if(!modal) return;
    modal.style.display = 'none';
    document.body.style.overflow = 'auto';
    const content = document.getElementById('productModalContent'); if(content) content.innerHTML = '';
}

// Login / Registro simple
function openLoginModal(){
    const modal = document.getElementById('loginModal');
    modal.style.display = 'flex'; document.body.style.overflow='hidden';
    // Lazy-load and play the login background video only on larger screens
    try { loadLoginModalVideo(); } catch(e) { /* non-fatal */ }
}
function closeLoginModal(){ document.getElementById('loginModal').style.display='none'; document.body.style.overflow='auto'; }
// When closing login modal, also unload video to conserve resources
function closeLoginModal(){
    const modal = document.getElementById('loginModal');
    if(modal) modal.style.display='none';
    document.body.style.overflow='auto';
    try { unloadLoginModalVideo(); } catch(e) { /* non-fatal */ }
}

// Load and play the login modal background video (lazy). Prefer WebM if supported.
function loadLoginModalVideo(){
    try{
        // disable on small screens to save bandwidth/battery
        if(window.innerWidth < 700) return;
        const v = document.getElementById('loginBgVideo');
        if(!v) return;
        if(v.getAttribute('data-loaded') === '1'){
            // already loaded, just ensure it's playing
            try{ v.play(); }catch(e){}
            return;
        }
        const webm = v.getAttribute('data-webm');
        const mp4 = v.getAttribute('data-mp4');
        // decide preferred source
        let chosen = null;
        if(webm && v.canPlayType && v.canPlayType('video/webm; codecs="vp8, vorbis"') !== '') chosen = { src: webm, type: 'video/webm' };
        if(!chosen && mp4) chosen = { src: mp4, type: 'video/mp4' };
        if(!chosen) return; // nothing to load

        // remove existing children (if any) then append source and load
        while(v.firstChild) v.removeChild(v.firstChild);
        const srcEl = document.createElement('source');
        srcEl.src = chosen.src;
        srcEl.type = chosen.type;
        v.appendChild(srcEl);
        v.setAttribute('data-loaded','1');
        // attempt to load and play
        try{ v.load(); v.play().catch(()=>{}); }catch(e){}
    }catch(e){ /* swallow errors */ }
}

// Unload the login modal background video to free memory/bandwidth
function unloadLoginModalVideo(){
    try{
        const v = document.getElementById('loginBgVideo');
        if(!v) return;
        // pause and remove sources
        try{ v.pause(); }catch(e){}
        while(v.firstChild) v.removeChild(v.firstChild);
        // remove src attributes to stop network usage
        try{ v.removeAttribute('src'); }catch(e){}
        v.removeAttribute('data-loaded');
        v.load && v.load();
    }catch(e){ /* ignore */ }
}

async function doRegister(){
    const u = document.getElementById('loginUser').value.trim();
    const p = document.getElementById('loginPass').value;
    const msg = document.getElementById('loginMsg');
    if(!u || !p){ msg.textContent='Completa usuario y contraseña'; return; }
    msg.textContent = 'Registrando...'; msg.style.color = '#ccc';
    const result = await apiRegisterUser(u, p);
    if(result && result.success){
        msg.style.color='#8f8'; msg.textContent='Cuenta creada. Ahora inicie sesión.';
    } else {
        msg.style.color='#f88'; msg.textContent = (result && result.message) || 'Error en registro';
    }
}

async function doLogin(){
    const u = document.getElementById('loginUser').value.trim();
    const p = document.getElementById('loginPass').value;
    const msg = document.getElementById('loginMsg');
    if(!u || !p){ msg.style.color='#f88'; msg.textContent='Completa usuario y contraseña'; return; }
    msg.textContent = 'Iniciando sesión...'; msg.style.color = '#ccc';
    const result = await apiLoginUser(u, p);
    if(result && result.success){
        msg.style.color='#8f8'; msg.textContent='Has iniciado sesión';
        setTimeout(()=>{ closeLoginModal(); updateLoginButton(); }, 800);
    } else {
        msg.style.color='#f88'; msg.textContent = (result && result.message) || 'Usuario o contraseña incorrectos';
    }
}

function updateLoginButton(){
    const loginBtn = document.getElementById('loginBtn');
    const logoutBtn = document.getElementById('logoutBtn');
    const invoicesBtn = document.getElementById('invoicesBtn');
    if(currentUser){
        if(loginBtn) loginBtn.textContent = `Hola, ${currentUser.user}`;
        if(logoutBtn) logoutBtn.style.display = 'inline-block';
        if(invoicesBtn) invoicesBtn.style.display = 'inline-block';
    } else {
        if(loginBtn) loginBtn.textContent = 'Iniciar sesión';
        if(logoutBtn) logoutBtn.style.display = 'none';
        if(invoicesBtn) invoicesBtn.style.display = 'none';
    }
}

// Inicialización al cargar
document.addEventListener('DOMContentLoaded', ()=>{
    // Cargar datos
    loadCart(); loadUser(); loadSelectedPayment();
    renderProducts(); renderCart(); updateLoginButton();
    // Inicializar buscador de productos (galería)
    setupProductSearch();
    // Renderizar métodos de pago (radio persistente)
    renderPaymentMethods();
    // Insert background video into modal content cards if a local video exists
    try { setupModalBackgroundVideos(); } catch(e){ /* non-fatal */ }
    // Botones
    const loginBtn = document.getElementById('loginBtn'); if(loginBtn) loginBtn.addEventListener('click', openLoginModal);
    const logoutBtn = document.getElementById('logoutBtn'); if(logoutBtn) logoutBtn.addEventListener('click', doLogout);
    const invoicesBtn = document.getElementById('invoicesBtn'); if(invoicesBtn) invoicesBtn.addEventListener('click', showHistoryModal);
    const cartBtn = document.getElementById('cartBtn');
    if(cartBtn) cartBtn.addEventListener('click', ()=>{
        const panel = document.getElementById('cartPanel');
        if(!panel) return;
        panel.classList.toggle('open');
        if(panel.classList.contains('open')){
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'auto';
        }
    });
    const doLoginBtn = document.getElementById('doLoginBtn'); if(doLoginBtn) doLoginBtn.addEventListener('click', doLogin);
    const doRegisterBtn = document.getElementById('doRegisterBtn'); if(doRegisterBtn) doRegisterBtn.addEventListener('click', doRegister);
    const checkoutBtn = document.getElementById('checkoutBtn'); if(checkoutBtn) checkoutBtn.addEventListener('click', ()=>{ checkoutValidateAndShow(); });
    const clearCartBtn = document.getElementById('clearCartBtn'); if(clearCartBtn) clearCartBtn.addEventListener('click', ()=>{ if(confirm('Vaciar carrito?')){ cart=[]; saveCart(); renderCart(); } });
});

// Editar item del carrito: abrir modal en modo edición
function editCartItem(index){
    if(index < 0 || index >= cart.length) return;
    const item = cart[index];
    if(!item) return;
    showProductModal(item.productId, index);
}

  