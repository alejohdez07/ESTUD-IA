-- ==========================================
-- BASE DE DATOS RUTA 96
-- Crear este script en phpMyAdmin
-- ==========================================

-- Crear base de datos
CREATE DATABASE IF NOT EXISTS ruta96_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
USE ruta96_db;

-- ==========================================
-- TABLA: usuarios
-- ==========================================
CREATE TABLE IF NOT EXISTS usuarios (
    id INT PRIMARY KEY AUTO_INCREMENT,
    usuario VARCHAR(50) NOT NULL UNIQUE,
    contrasena VARCHAR(255) NOT NULL,
    correo VARCHAR(100),
    nombre_completo VARCHAR(100),
    telefono VARCHAR(20),
    empresa VARCHAR(100),
    rol ENUM('admin', 'usuario') DEFAULT 'usuario',
    fecha_registro TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    activo BOOLEAN DEFAULT TRUE,
    INDEX idx_usuario (usuario),
    INDEX idx_correo (correo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- TABLA: productos
-- ==========================================
CREATE TABLE IF NOT EXISTS productos (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(150) NOT NULL,
    descripcion TEXT,
    precio DECIMAL(10, 2) NOT NULL,
    material VARCHAR(100),
    tipo ENUM('clothing', 'shoes', 'accessory', 'service') DEFAULT 'clothing',
    imagen VARCHAR(255),
    stock INT DEFAULT 0,
    activo BOOLEAN DEFAULT TRUE,
    fecha_creacion TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    INDEX idx_nombre (nombre),
    INDEX idx_tipo (tipo)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- TABLA: producto_opciones
-- (Tallas, colores, etc.)
-- ==========================================
CREATE TABLE IF NOT EXISTS producto_opciones (
    id INT PRIMARY KEY AUTO_INCREMENT,
    producto_id INT NOT NULL,
    tipo_opcion ENUM('talla', 'color') NOT NULL,
    valor VARCHAR(50) NOT NULL,
    FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE,
    UNIQUE KEY unique_opcion (producto_id, tipo_opcion, valor)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- TABLA: facturas
-- ==========================================
CREATE TABLE IF NOT EXISTS facturas (
    id INT PRIMARY KEY AUTO_INCREMENT,
    usuario_id INT,
    numero_factura VARCHAR(20) UNIQUE NOT NULL,
    estado ENUM('pendiente', 'confirmada', 'enviada', 'entregada', 'cancelada') DEFAULT 'pendiente',
    subtotal DECIMAL(12, 2) NOT NULL,
    descuento_producto DECIMAL(12, 2) DEFAULT 0,
    descuento_carrito DECIMAL(12, 2) DEFAULT 0,
    envio DECIMAL(10, 2) DEFAULT 0,
    total DECIMAL(12, 2) NOT NULL,
    metodo_pago VARCHAR(100),
    -- Datos de envío
    nombre_destinatario VARCHAR(100),
    telefono_envio VARCHAR(20),
    direccion_envio TEXT,
    ciudad_envio VARCHAR(100),
    -- Otros
    notas TEXT,
    fecha_pedido TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_entrega DATETIME,
    FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE SET NULL,
    INDEX idx_usuario (usuario_id),
    INDEX idx_fecha (fecha_pedido),
    INDEX idx_numero_factura (numero_factura)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- TABLA: facturas_items
-- (Detalles de cada producto en la factura)
-- ==========================================
CREATE TABLE IF NOT EXISTS facturas_items (
    id INT PRIMARY KEY AUTO_INCREMENT,
    factura_id INT NOT NULL,
    producto_id INT,
    nombre_producto VARCHAR(150) NOT NULL,
    cantidad INT NOT NULL,
    precio_unitario DECIMAL(10, 2) NOT NULL,
    talla VARCHAR(50),
    color VARCHAR(50),
    material VARCHAR(100),
    subtotal DECIMAL(12, 2) NOT NULL,
    descuento DECIMAL(12, 2) DEFAULT 0,
    total DECIMAL(12, 2) NOT NULL,
    FOREIGN KEY (factura_id) REFERENCES facturas(id) ON DELETE CASCADE,
    FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- TABLA: cotizaciones
-- ==========================================
CREATE TABLE IF NOT EXISTS cotizaciones (
    id INT PRIMARY KEY AUTO_INCREMENT,
    nombre VARCHAR(100) NOT NULL,
    empresa VARCHAR(100),
    correo VARCHAR(100) NOT NULL,
    telefono VARCHAR(20),
    mensaje TEXT NOT NULL,
    estado ENUM('nueva', 'contactada', 'convertida', 'rechazada') DEFAULT 'nueva',
    fecha_solicitud TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    fecha_respuesta DATETIME,
    notas TEXT,
    INDEX idx_correo (correo),
    INDEX idx_fecha (fecha_solicitud)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ==========================================
-- DATOS DE EJEMPLO
-- ==========================================

-- Insertar usuario de prueba
-- Contraseña: "123456" hasheada con BCrypt de Java (compatible con Spring Security)
INSERT IGNORE INTO usuarios (usuario, contrasena, correo, nombre_completo, empresa, rol)
VALUES ('demo', '$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy', 'demo@ruta96.test', 'Usuario Demo', 'Empresa Test', 'usuario');

-- El usuario admin se crea ejecutando setup.php en el navegador (genera hash correcto)
-- Admin por defecto: usuario=admin, contraseña=Admin123!

-- Insertar productos de ejemplo
INSERT INTO productos (nombre, descripcion, precio, material, tipo, imagen) VALUES
('Camiseta Polo', 'Polo de algodón, ideal para uniformes corporativos', 25000, 'Algodón 100%', 'clothing', 'imagenes/uniformesempresariales.jpeg'),
('Uniforme Médico', 'Conjunto antifluido para personal de salud', 55000, 'Poliéster con recubrimiento antifluido', 'clothing', 'imagenes/uniformesdesalud.jpeg'),
('Camisa Ejecutiva', 'Camisa ejecutiva en dril, presentación profesional', 45000, 'Dril 65/35', 'clothing', 'imagenes/ropadetrabajo.jpeg'),
('Botas de Seguridad', 'Botas con punta reforzada para ambientes industriales', 120000, 'Cuero reforzado', 'shoes', 'imagenes/calzadoempresarial.jpeg'),
('Bordado Corporativo', 'Bordado de logotipos y nombres', 15000, 'Hilo poliéster', 'service', 'imagenes/bordadoscorporativos.jpeg');

-- Insertar opciones de producto (tallas y colores)
INSERT INTO producto_opciones (producto_id, tipo_opcion, valor) VALUES
(1, 'talla', 'S'), (1, 'talla', 'M'), (1, 'talla', 'L'), (1, 'talla', 'XL'),
(1, 'color', 'Blanco'), (1, 'color', 'Negro'), (1, 'color', 'Azul'),
(2, 'talla', 'S'), (2, 'talla', 'M'), (2, 'talla', 'L'), (2, 'talla', 'XL'),
(2, 'color', 'Blanco'), (2, 'color', 'Azul claro'),
(4, 'talla', '38'), (4, 'talla', '39'), (4, 'talla', '40'), (4, 'talla', '41'), (4, 'talla', '42'), (4, 'talla', '43'),
(4, 'color', 'Negro'), (4, 'color', 'Marrón');
