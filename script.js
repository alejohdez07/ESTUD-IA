// Product Database
const products = [
    {
        id: 1,
        name: "Batas Quirúrgicas",
        category: "proteccion",
        price: 7000,
        description: "Batas quirúrgicas de alta calidad para uso médico, esterilizadas y resistentes",
        image: "imagenes/batasquirurgicas.jpg"
    },
    {
        id: 2,
        name: "Bolsas de Esterilización",
        category: "proteccion",
        price: 20000,
        description: "Bolsas de esterilización para autoclave caja x 100 bolsas, disponibles en diferentes tamaños",
        image: "imagenes/bolsasesterilizacion.jpg"
    },
    {
        id: 3,
        name: "Gorros Quirúrgicos",
        category: "proteccion",
        price: 15000,
        description: "Gorros quirúrgicos desechables de algodón paquete x 50 gorros, cómodos y seguros",
        image: "imagenes/gorrosquirurgicos.jpg"
    },
    {
        id: 4,
        name: "Guantes Quirúrgicos",
        category: "proteccion",
        price: 89,
        description: "Guantes de látex caja x 100, alta resistencia para procedimientos médicos",
        image: "imagenes/guantes.jpg"
    },
    {
        id: 5,
        name: "Scanner dental Runyes",
        category: "equipamiento",
        price: 20000000,
        description: "Scanner portátil de última tecnología para diagnóstico odontológico",
        image: "imagenes/scaner.jpg"
    },
    {
        id: 6,
        name: "Tapabocas Quirúrgicos",
        category: "proteccion",
        price: 20000,
        description: "Tapabocas de 3 capas, hipoalergénicos y con sujetadores ajustables",
        image: "imagenes/tapabocas.jpg"
    }
];

// Shopping Cart
let cart = [];

// Initialize on page load
document.addEventListener('DOMContentLoaded', function() {
    loadProducts();
    initializeEventListeners();
});

// Initialize event listeners
function initializeEventListeners() {
    // Close cart modal when clicking outside
    const cartModal = document.getElementById('cartModal');
    if (cartModal) {
        cartModal.addEventListener('click', (e) => {
            if (e.target.id === 'cartModal') {
                toggleCart();
            }
        });
    }

    // Smooth scroll for navigation links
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
}

// Load products into the grid
function loadProducts(filter = 'todos') {
    const grid = document.getElementById('productsGrid');
    if (!grid) return;

    const filteredProducts = filter === 'todos' 
        ? products 
        : products.filter(p => p.category === filter);


    grid.innerHTML = filteredProducts.map(product => `
        <div class="product-card">
            <div class="product-image">
                ${product.image ? `<img src="${product.image}" alt="${product.name}" class="product-img">` : `<span style="font-size: 5rem; z-index: 1;">${product.icon}</span>`}
            </div>
            <div class="product-info">
                <div class="product-category">${product.category}</div>
                <h3 class="product-name">${product.name}</h3>
                <p class="product-description">${product.description}</p>
                <div class="product-footer">
                    <div class="product-price">$${product.price.toLocaleString()}</div>
                    <button class="add-to-cart-btn" onclick="addToCart(${product.id})">
                        Agregar
                    </button>
                </div>
            </div>
        </div>
    `).join('');
}

// Filter products by category
function filterProducts(category) {
    // Update active filter button
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    loadProducts(category);
}

// Add product to cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    if (!product) return;

    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    updateCart();
    
    // Success feedback animation
    if (event && event.target) {
        event.target.classList.add('success-add');
        setTimeout(() => event.target.classList.remove('success-add'), 300);
    }

    // Show notification
    showNotification(`${product.name} agregado al carrito`, 'success');
}

// Remove product from cart
function removeFromCart(productId) {
    const product = cart.find(item => item.id === productId);
    cart = cart.filter(item => item.id !== productId);
    updateCart();
    
    if (product) {
        showNotification(`${product.name} eliminado del carrito`, 'info');
    }
}

// Update cart display
function updateCart() {
    const cartCount = document.querySelector('.cart-count');
    const cartItems = document.getElementById('cartItems');
    const cartTotal = document.getElementById('cartTotal');

    if (!cartCount || !cartItems || !cartTotal) return;

    // Update cart count
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    cartCount.textContent = totalItems;

    // Update cart items display
    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <p style="font-size: 3rem; margin-bottom: 1rem;">🛒</p>
                <p>Tu carrito está vacío</p>
            </div>
        `;
    } else {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>Cantidad: ${item.quantity}</p>
                </div>
                <div style="display: flex; align-items: center; gap: 1rem;">
                    <div class="cart-item-price">$${(item.price * item.quantity).toLocaleString()}</div>
                    <button class="remove-item" onclick="removeFromCart(${item.id})">Eliminar</button>
                </div>
            </div>
        `).join('');
    }

    // Update total price
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    cartTotal.textContent = `$${total.toLocaleString()}`;
}

// Toggle cart modal visibility
function toggleCart() {
    const modal = document.getElementById('cartModal');
    if (!modal) return;
    
    modal.classList.toggle('active');
}

// Checkout function
function checkout() {
    if (cart.length === 0) {
        alert('Tu carrito está vacío');
        return;
    }

    // Prepare order data
    const orderData = {
        items: cart.map(item => ({
            productId: item.id,
            name: item.name,
            price: item.price,
            quantity: item.quantity,
            subtotal: item.price * item.quantity
        })),
        total: cart.reduce((sum, item) => sum + (item.price * item.quantity), 0),
        timestamp: new Date().toISOString(),
        currency: 'USD'
    };

    console.log('Solicitud de cotización:', orderData);
    
    // Show success message
    alert(`¡Solicitud de cotización enviada! 📋\n\nTotal: $${orderData.total.toLocaleString()}\nProductos: ${orderData.items.length}\n\nNos pondremos en contacto contigo pronto.`);
    
    // Clear cart after successful checkout
    cart = [];
    updateCart();
    toggleCart();
}

// Handle contact form submission
function handleContactSubmit(event) {
    event.preventDefault();
    
    const formData = {
        name: document.getElementById('name').value,
        email: document.getElementById('email').value,
        phone: document.getElementById('phone').value,
        subject: document.getElementById('subject').value,
        message: document.getElementById('message').value,
        timestamp: new Date().toISOString()
    };

    console.log('Formulario de contacto enviado:', formData);
    
    // Show success message
    alert(`¡Gracias ${formData.name}! 🎉\n\nTu mensaje ha sido enviado exitosamente.\nNos pondremos en contacto contigo pronto a través de ${formData.email}.`);
    
    // Reset form
    event.target.reset();
}

// Handle newsletter subscription
function handleNewsletter(event) {
    event.preventDefault();
    
    const email = event.target.querySelector('input[type="email"]').value;
    
    console.log('Nueva suscripción al newsletter:', email);
    
    // Show success message
    alert(`¡Gracias por suscribirte! 📧\n\nEnviaremos nuestras noticias y promociones a ${email}`);
    
    // Reset form
    event.target.reset();
}

// Show notification (simple version - can be enhanced with a toast library)
function showNotification(message, type = 'success') {
    console.log(`[${type.toUpperCase()}] ${message}`);
    // You can integrate a toast library here for better UX
    // Example: toast.success(message);
}

// Validate email format
function validateEmail(email) {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('es-US', {
        style: 'currency',
        currency: 'USD'
    }).format(amount);
}

// Scroll to top function (can be called from a button)
function scrollToTop() {
    window.scrollTo({
        top: 0,
        behavior: 'smooth'
    });
}

// Add scroll-to-top button when scrolling down
window.addEventListener('scroll', function() {
    // You can add a scroll-to-top button here if needed
    const scrolled = window.pageYOffset;
    
    if (scrolled > 300) {
        // Show scroll-to-top button
    } else {
        // Hide scroll-to-top button
    }
});

// Intersection Observer for animations on scroll (optional enhancement)
const observerOptions = {
    threshold: 0.1,
    rootMargin: '0px 0px -50px 0px'
};

const observer = new IntersectionObserver(function(entries) {
    entries.forEach(entry => {
        if (entry.isIntersecting) {
            entry.target.style.opacity = '1';
            entry.target.style.transform = 'translateY(0)';
        }
    });
}, observerOptions);

// Observe elements for scroll animations
document.addEventListener('DOMContentLoaded', function() {
    const animatedElements = document.querySelectorAll('.product-card, .value-card, .stat-card, .gallery-item');
    animatedElements.forEach(el => {
        // observer.observe(el); // Uncomment to enable scroll animations
    });
});
