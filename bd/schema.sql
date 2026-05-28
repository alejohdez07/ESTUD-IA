-- ============================================================
-- BYR Ecommerce - Base de datos MySQL
-- Ejecutar en phpMyAdmin o: mysql -u root < schema.sql
-- ============================================================

CREATE DATABASE IF NOT EXISTS byr_db
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE byr_db;

-- ------------------------------------------------------------
-- Roles del sistema
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS roles (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(30) NOT NULL UNIQUE,
  nombre VARCHAR(80) NOT NULL,
  descripcion VARCHAR(255) NULL
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Permisos granulares (RBAC)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS permisos (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(50) NOT NULL UNIQUE,
  nombre VARCHAR(120) NOT NULL,
  descripcion VARCHAR(255) NULL,
  modulo VARCHAR(40) NULL
) ENGINE=InnoDB;

-- Permisos por rol (asignación inicial en BD)
CREATE TABLE IF NOT EXISTS rol_permisos (
  rol_id BIGINT NOT NULL,
  permiso_id BIGINT NOT NULL,
  PRIMARY KEY (rol_id, permiso_id),
  CONSTRAINT fk_rp_rol FOREIGN KEY (rol_id) REFERENCES roles(id) ON DELETE CASCADE,
  CONSTRAINT fk_rp_permiso FOREIGN KEY (permiso_id) REFERENCES permisos(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Usuarios
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS usuarios (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(120) NOT NULL,
  email VARCHAR(150) NOT NULL UNIQUE,
  password VARCHAR(255) NOT NULL,
  telefono VARCHAR(30) NULL,
  direccion VARCHAR(255) NULL,
  rol_id BIGINT NOT NULL,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_usuario_rol FOREIGN KEY (rol_id) REFERENCES roles(id)
) ENGINE=InnoDB;

-- ------------------------------------------------------------
-- Categorías y productos (catálogo)
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS categorias (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(50) NOT NULL UNIQUE,
  nombre VARCHAR(120) NOT NULL,
  descripcion VARCHAR(255) NULL,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS productos (
  id BIGINT AUTO_INCREMENT PRIMARY KEY,
  codigo VARCHAR(50) NOT NULL UNIQUE,
  nombre VARCHAR(200) NOT NULL,
  categoria_id BIGINT NOT NULL,
  precio DECIMAL(12,2) NOT NULL,
  stock INT NOT NULL DEFAULT 0,
  stock_minimo INT NOT NULL DEFAULT 0,
  descripcion TEXT NULL,
  imagen VARCHAR(500) NULL,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_producto_categoria FOREIGN KEY (categoria_id) REFERENCES categorias(id)
) ENGINE=InnoDB;

-- Permisos adicionales otorgados por el administrador (más allá del rol)
CREATE TABLE IF NOT EXISTS usuario_permisos_extra (
  usuario_id BIGINT NOT NULL,
  permiso_id BIGINT NOT NULL,
  PRIMARY KEY (usuario_id, permiso_id),
  CONSTRAINT fk_upe_usuario FOREIGN KEY (usuario_id) REFERENCES usuarios(id) ON DELETE CASCADE,
  CONSTRAINT fk_upe_permiso FOREIGN KEY (permiso_id) REFERENCES permisos(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- ============================================================
-- DATOS INICIALES
-- ============================================================

INSERT INTO roles (codigo, nombre, descripcion) VALUES
  ('ADMINISTRADOR', 'Administrador', 'Gestión total: cuentas, permisos, catálogo e inventario'),
  ('EMPLEADO', 'Empleado', 'Operación de inventario y pedidos'),
  ('USUARIO', 'Usuario / Cliente', 'Compras y gestión de perfil propio')
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre);

INSERT INTO permisos (codigo, nombre, descripcion, modulo) VALUES
  ('USUARIOS_LISTAR', 'Listar usuarios', 'Ver listado de cuentas del sistema', 'usuarios'),
  ('USUARIOS_CREAR', 'Crear usuarios', 'Registrar nuevas cuentas', 'usuarios'),
  ('USUARIOS_EDITAR', 'Editar usuarios', 'Modificar datos de cuentas', 'usuarios'),
  ('USUARIOS_ELIMINAR', 'Eliminar usuarios', 'Eliminar cuentas del sistema', 'usuarios'),
  ('PERMISOS_VER', 'Ver permisos', 'Consultar permisos disponibles y asignados', 'permisos'),
  ('PERMISOS_OTORGAR', 'Otorgar permisos', 'Asignar permisos extra a un usuario', 'permisos'),
  ('PERMISOS_REVOCAR', 'Revocar permisos', 'Quitar permisos extra de un usuario', 'permisos'),
  ('PRODUCTOS_LISTAR', 'Listar productos', 'Ver catálogo de productos', 'productos'),
  ('PRODUCTOS_CREAR', 'Crear productos', 'Agregar productos al catálogo', 'productos'),
  ('PRODUCTOS_EDITAR', 'Editar productos', 'Modificar productos', 'productos'),
  ('PRODUCTOS_ELIMINAR', 'Eliminar productos', 'Eliminar productos del catálogo', 'productos'),
  ('CATEGORIAS_GESTIONAR', 'Gestionar categorías', 'Crear, editar y eliminar categorías', 'categorias'),
  ('INVENTARIO_VER', 'Ver inventario', 'Consultar stock y movimientos', 'inventario'),
  ('INVENTARIO_MOVIMIENTOS', 'Registrar movimientos', 'Entradas y salidas de inventario', 'inventario'),
  ('PEDIDOS_VER', 'Ver pedidos', 'Consultar pedidos del sistema', 'pedidos'),
  ('PEDIDOS_GESTIONAR', 'Gestionar pedidos', 'Cambiar estado de pedidos', 'pedidos'),
  ('PEDIDOS_CREAR', 'Crear pedidos', 'Finalizar compra / crear pedido', 'pedidos'),
  ('PERFIL_EDITAR', 'Editar perfil', 'Actualizar datos personales', 'perfil')
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre);

-- ADMINISTRADOR: todos los permisos
INSERT IGNORE INTO rol_permisos (rol_id, permiso_id)
SELECT r.id, p.id
FROM roles r
CROSS JOIN permisos p
WHERE r.codigo = 'ADMINISTRADOR';

-- EMPLEADO
INSERT IGNORE INTO rol_permisos (rol_id, permiso_id)
SELECT r.id, p.id
FROM roles r
JOIN permisos p ON p.codigo IN (
  'PRODUCTOS_LISTAR',
  'INVENTARIO_VER',
  'INVENTARIO_MOVIMIENTOS',
  'PEDIDOS_VER',
  'PEDIDOS_GESTIONAR',
  'PERFIL_EDITAR'
)
WHERE r.codigo = 'EMPLEADO';

-- USUARIO (cliente)
INSERT IGNORE INTO rol_permisos (rol_id, permiso_id)
SELECT r.id, p.id
FROM roles r
JOIN permisos p ON p.codigo IN (
  'PRODUCTOS_LISTAR',
  'PEDIDOS_CREAR',
  'PEDIDOS_VER',
  'PERFIL_EDITAR'
)
WHERE r.codigo = 'USUARIO';

-- ------------------------------------------------------------
-- Pedidos y sus líneas de detalle
-- ------------------------------------------------------------
CREATE TABLE IF NOT EXISTS pedidos (
  id               BIGINT AUTO_INCREMENT PRIMARY KEY,
  referencia       VARCHAR(60)   NOT NULL UNIQUE,
  cliente_email    VARCHAR(150)  NOT NULL,
  cliente_nombre   VARCHAR(120)  NOT NULL,
  total            DECIMAL(12,2) NOT NULL,
  estado           VARCHAR(40)   NOT NULL DEFAULT 'Pendiente',
  metodo_pago      VARCHAR(30)   NULL,
  pago_confirmado  TINYINT(1)    NOT NULL DEFAULT 0,
  stock_aplicado   TINYINT(1)    NOT NULL DEFAULT 0,
  wompi_link_id    VARCHAR(80)   NULL,
  creado_en        DATETIME      NOT NULL DEFAULT CURRENT_TIMESTAMP,
  fecha_confirmacion DATETIME    NULL
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS pedido_items (
  id           BIGINT AUTO_INCREMENT PRIMARY KEY,
  pedido_id    BIGINT         NOT NULL,
  producto_id  BIGINT         NULL,
  nombre       VARCHAR(200)   NOT NULL,
  precio       DECIMAL(12,2)  NOT NULL,
  cantidad     INT            NOT NULL,
  subtotal     DECIMAL(12,2)  NOT NULL,
  CONSTRAINT fk_pi_pedido FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Usuarios demo (contraseñas hasheadas con BCrypt)
-- admin@byr.com      -> Admin123*
-- empleado@byr.com   -> Empleado123*
-- cliente@byr.com    -> Cliente123*
-- demo@byr.com       -> demo
INSERT INTO usuarios (nombre, email, password, telefono, direccion, rol_id, activo) VALUES
  (
    'Administrador BYR',
    'admin@byr.com',
    '$2b$10$OEbCEXK3TlLQWO96Yt6a2.rW991fnqX7Kqvm3i/LUER02dhJskjeW',
    '+57 3001111111',
    'Sede Principal BYR',
    (SELECT id FROM roles WHERE codigo = 'ADMINISTRADOR'),
    1
  ),
  (
    'Empleado BYR',
    'empleado@byr.com',
    '$2b$10$xZSAKV47mHAdVsm.1.l2leMFGYedNSqKsPr0QGceNjgao9M5no0Y2',
    '+57 3002222222',
    'Bodega BYR',
    (SELECT id FROM roles WHERE codigo = 'EMPLEADO'),
    1
  ),
  (
    'Cliente Demo',
    'cliente@byr.com',
    '$2b$10$XwBe37cb06CZUulo0KlduuJmtkGsN4TRiFCKhrsznccaNRHSrQa2K',
    '+57 3003333333',
    'Clínica Demo',
    (SELECT id FROM roles WHERE codigo = 'USUARIO'),
    1
  ),
  (
    'Usuario Demo',
    'demo@byr.com',
    '$2b$10$dS8TO8fh5UYIkXmpR5d7VOxbtEw5inTRVImsC0dHnpJJR08.6iI6i',
    '+57 3004444444',
    'Cuenta de pruebas',
    (SELECT id FROM roles WHERE codigo = 'USUARIO'),
    1
  )
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre);

-- ------------------------------------------------------------
-- Categorías y productos iniciales
-- ------------------------------------------------------------
INSERT INTO categorias (codigo, nombre, descripcion) VALUES
  ('cat_odo', 'Odontología general', 'Materiales y consumibles para salud oral'),
  ('cat_med', 'Instrumental odontológico', 'Instrumental y equipos para práctica dental'),
  ('cat_bio', 'Bioseguridad', 'Protección y esterilización')
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre);

INSERT INTO productos (codigo, nombre, categoria_id, precio, stock, stock_minimo, descripcion, imagen, activo) VALUES
  ('prd_batas', 'Batas Quirúrgicas x50', (SELECT id FROM categorias WHERE codigo = 'cat_bio'), 85000, 40, 12, 'Batas desechables para control de bioseguridad en procedimientos odontológicos.', 'imagenes/batasquirurgicas.jpg', 1),
  ('prd_ester', 'Bolsas de Esterilización x100', (SELECT id FROM categorias WHERE codigo = 'cat_bio'), 62000, 58, 15, 'Bolsas para autoclave con sellado seguro para instrumental odontológico.', 'imagenes/bolsasesterilizacion.jpg', 1),
  ('prd_gorros', 'Gorros Quirúrgicos x50', (SELECT id FROM categorias WHERE codigo = 'cat_bio'), 28000, 75, 15, 'Gorros desechables para protección de personal clínico en consulta dental.', 'imagenes/gorrosquirurgicos.jpg', 1),
  ('prd_guantes', 'Guantes de Nitrilo Caja x100', (SELECT id FROM categorias WHERE codigo = 'cat_bio'), 45000, 120, 20, 'Guantes resistentes para procedimientos clínicos y limpieza de instrumental.', 'imagenes/guantes.jpg', 1),
  ('prd_scan', 'Scanner Intraoral Runyes', (SELECT id FROM categorias WHERE codigo = 'cat_med'), 20000000, 8, 3, 'Escáner intraoral portátil para diagnóstico y planificación digital.', 'imagenes/scaner.jpg', 1),
  ('prd_tapabocas', 'Tapabocas Quirúrgicos x50', (SELECT id FROM categorias WHERE codigo = 'cat_bio'), 22000, 110, 20, 'Tapabocas de 3 capas para protección respiratoria en procedimientos clínicos.', 'imagenes/tapabocas.jpg', 1),
  ('prd_resina', 'Resina Fotocurable Kit x4', (SELECT id FROM categorias WHERE codigo = 'cat_odo'), 186000, 36, 8, 'Kit de resinas para restauraciones estéticas con excelente pulido.', 'imagenes/bolsasesterilizacion.jpg', 1),
  ('prd_lampara', 'Lámpara de Fotocurado LED', (SELECT id FROM categorias WHERE codigo = 'cat_med'), 320000, 16, 4, 'Lámpara LED de alta intensidad para fotopolimerización en restauraciones odontológicas.', 'imagenes/ChatGPT Image 13 feb 2026, 01_00_37 a.m..png', 1),
  ('prd_espejos', 'Kit Espejos Dentales x12', (SELECT id FROM categorias WHERE codigo = 'cat_odo'), 98000, 28, 6, 'Set de espejos dentales con mango antideslizante para revisión y diagnóstico clínico.', 'imagenes/ChatGPT Image 13 feb 2026, 01_00_42 a.m..png', 1),
  ('prd_succion', 'Sistema de Succión Quirúrgica Dental', (SELECT id FROM categorias WHERE codigo = 'cat_med'), 780000, 9, 2, 'Equipo de succión para control eficiente de fluidos durante procedimientos odontológicos.', 'imagenes/ChatGPT Image 13 feb 2026, 01_00_45 a.m..png', 1),
  ('prd_kitprofilaxis', 'Kit de Profilaxis Completo', (SELECT id FROM categorias WHERE codigo = 'cat_odo'), 145000, 22, 5, 'Kit para profilaxis con accesorios de limpieza, pulido y mantenimiento preventivo.', 'imagenes/ChatGPT Image 13 feb 2026, 01_00_59 a.m..png', 1)
ON DUPLICATE KEY UPDATE nombre = VALUES(nombre);
