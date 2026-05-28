-- Migración: agregar tablas de productos a byr_db existente
USE byr_db;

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
