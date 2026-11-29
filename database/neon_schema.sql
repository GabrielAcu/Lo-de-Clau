-- ============================================
-- LO DE CLAU - ESQUEMA POSTGRESQL PARA NEON
-- Versión limpia SIN módulo de recetas y SIN Supabase
-- Ejecutar en el SQL Editor de Neon (https://console.neon.tech)
-- ============================================

-- ============================================
-- 1. TABLA: usuarios (reemplaza Supabase Auth + profiles)
-- ============================================
CREATE TABLE IF NOT EXISTS usuarios (
  id BIGSERIAL PRIMARY KEY,
  email VARCHAR(150) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  telefono VARCHAR(30),
  rol VARCHAR(20) NOT NULL DEFAULT 'cliente', -- 'admin' | 'cliente'
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 2. TABLA: categorias
-- ============================================
CREATE TABLE IF NOT EXISTS categorias (
  id BIGSERIAL PRIMARY KEY,
  nombre VARCHAR(100) UNIQUE NOT NULL,
  descripcion TEXT,
  imagen_bg TEXT,
  icono TEXT,
  activa BOOLEAN NOT NULL DEFAULT false,
  orden INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 3. TABLA: productos
-- ============================================
CREATE TABLE IF NOT EXISTS productos (
  id BIGSERIAL PRIMARY KEY,
  categoria_id BIGINT REFERENCES categorias(id) ON DELETE SET NULL,
  nombre VARCHAR(150) NOT NULL,
  descripcion TEXT,
  precio DECIMAL(10,2) NOT NULL DEFAULT 0,
  costo_produccion DECIMAL(10,2) NOT NULL DEFAULT 0,
  margen_ganancia DECIMAL(5,2) NOT NULL DEFAULT 60,
  precio_sugerido DECIMAL(10,2) NOT NULL DEFAULT 0,
  imagen_url TEXT,
  disponible BOOLEAN NOT NULL DEFAULT true,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_productos_categoria ON productos(categoria_id);

-- ============================================
-- 4. TABLA: insumos (inventario simple por stock)
-- ============================================
CREATE TABLE IF NOT EXISTS insumos (
  id BIGSERIAL PRIMARY KEY,
  nombre VARCHAR(100) UNIQUE NOT NULL,
  unidad VARCHAR(20) NOT NULL DEFAULT 'kg',
  stock_actual DECIMAL(10,2) NOT NULL DEFAULT 0,
  stock_minimo DECIMAL(10,2) NOT NULL DEFAULT 0,
  costo_unitario DECIMAL(10,2) NOT NULL DEFAULT 0,
  proveedor VARCHAR(100),
  notas TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- 5. TABLA: gastos
-- ============================================
CREATE TABLE IF NOT EXISTS gastos (
  id BIGSERIAL PRIMARY KEY,
  categoria VARCHAR(60) NOT NULL,
  descripcion TEXT NOT NULL,
  monto DECIMAL(10,2) NOT NULL,
  fecha DATE NOT NULL DEFAULT CURRENT_DATE,
  proveedor VARCHAR(100),
  comprobante_url TEXT,
  notas TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_gastos_fecha ON gastos(fecha DESC);
CREATE INDEX IF NOT EXISTS idx_gastos_categoria ON gastos(categoria);

-- ============================================
-- 6. TABLA: compras
-- ============================================
CREATE TABLE IF NOT EXISTS compras (
  id BIGSERIAL PRIMARY KEY,
  insumo_id BIGINT REFERENCES insumos(id) ON DELETE SET NULL,
  cantidad DECIMAL(10,2) NOT NULL,
  costo_total DECIMAL(10,2) NOT NULL,
  costo_unitario DECIMAL(10,2) NOT NULL,
  proveedor VARCHAR(100),
  fecha DATE NOT NULL DEFAULT CURRENT_DATE,
  ticket_url TEXT,
  notas TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_compras_fecha ON compras(fecha DESC);

-- ============================================
-- 7. TABLA: ventas
-- ============================================
CREATE TABLE IF NOT EXISTS ventas (
  id BIGSERIAL PRIMARY KEY,
  total DECIMAL(10,2) NOT NULL,
  fecha TIMESTAMPTZ DEFAULT NOW(),
  cliente_nombre VARCHAR(100),
  cliente_telefono VARCHAR(30),
  metodo_pago VARCHAR(50) DEFAULT 'efectivo',
  estado VARCHAR(50) NOT NULL DEFAULT 'completada',
  detalles JSONB,
  notas TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_ventas_fecha ON ventas(fecha DESC);

-- ============================================
-- 8. TABLA: detalle_ventas
-- ============================================
CREATE TABLE IF NOT EXISTS detalle_ventas (
  id BIGSERIAL PRIMARY KEY,
  venta_id BIGINT REFERENCES ventas(id) ON DELETE CASCADE,
  producto_id BIGINT REFERENCES productos(id) ON DELETE SET NULL,
  cantidad INTEGER NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_detalle_ventas_venta ON detalle_ventas(venta_id);

-- ============================================
-- 9. TABLAS: menu_diario y platos_menu (opcional tienda)
-- ============================================
CREATE TABLE IF NOT EXISTS menu_diario (
  id BIGSERIAL PRIMARY KEY,
  dia_semana INTEGER NOT NULL,
  titulo VARCHAR(120) NOT NULL,
  mensaje_final TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS platos_menu (
  id BIGSERIAL PRIMARY KEY,
  menu_id BIGINT REFERENCES menu_diario(id) ON DELETE CASCADE,
  nombre VARCHAR(120) NOT NULL,
  descripcion TEXT,
  precio DECIMAL(10,2) NOT NULL DEFAULT 0,
  imagen_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- FUNCIONES Y TRIGGERS ÚTILES (SIN RECETAS)
-- ============================================
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_productos_updated_at ON productos;
CREATE TRIGGER update_productos_updated_at
  BEFORE UPDATE ON productos
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_insumos_updated_at ON insumos;
CREATE TRIGGER update_insumos_updated_at
  BEFORE UPDATE ON insumos
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE OR REPLACE FUNCTION calcular_precio_sugerido(p_costo DECIMAL, p_margen DECIMAL DEFAULT 60)
RETURNS DECIMAL AS $$
DECLARE
  v_precio DECIMAL(10,2);
BEGIN
  IF p_costo IS NULL OR p_costo <= 0 THEN
    RETURN 0;
  END IF;
  v_precio := p_costo / (1 - (p_margen / 100));
  RETURN CEIL(v_precio / 50) * 50;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- VISTAS ÚTILES (SIN RECETAS)
-- ============================================
CREATE OR REPLACE VIEW v_productos_con_costo AS
SELECT
  p.*,
  calcular_precio_sugerido(p.costo_produccion, p.margen_ganancia) AS precio_calculado,
  CASE
    WHEN p.precio > 0 THEN ((p.precio - p.costo_produccion) / p.precio * 100)
    ELSE 0
  END AS margen_real
FROM productos p;

CREATE OR REPLACE VIEW v_insumos_alertas AS
SELECT
  i.*,
  CASE
    WHEN stock_actual < (stock_minimo * 0.2) THEN 'CRÍTICO'
    WHEN stock_actual < stock_minimo THEN 'BAJO'
    ELSE 'OK'
  END AS estado_stock,
  GREATEST(0, stock_minimo - stock_actual) AS cantidad_a_comprar
FROM insumos i
WHERE stock_actual < stock_minimo;

CREATE OR REPLACE VIEW v_resumen_financiero_mes AS
SELECT
  DATE_TRUNC('month', CURRENT_DATE) AS mes,
  COALESCE(SUM(v.total), 0) AS ventas_totales,
  COALESCE((
    SELECT SUM(monto)
    FROM gastos
    WHERE DATE_TRUNC('month', fecha) = DATE_TRUNC('month', CURRENT_DATE)
  ), 0) AS gastos_totales,
  COALESCE(SUM(v.total), 0) - COALESCE((
    SELECT SUM(monto)
    FROM gastos
    WHERE DATE_TRUNC('month', fecha) = DATE_TRUNC('month', CURRENT_DATE)
  ), 0) AS dinero_disponible
FROM ventas v
WHERE DATE_TRUNC('month', v.fecha) = DATE_TRUNC('month', CURRENT_DATE);

-- ============================================
-- DATOS INICIALES (SEED SEGURO / IDEMPOTENTE)
-- ============================================

-- Categorías iniciales (solo Pizzas activa al arrancar)
INSERT INTO categorias (nombre, imagen_bg, icono, activa, orden)
VALUES
  ('Pizzas', '/2018/08/bg-cat-pizza.png', '/img/pizza.png', true, 1),
  ('Empanadas', '/2018/08/bg-cat-empanadas.png', NULL, false, 2),
  ('Sanguches', '/img/sandwich.jpg', NULL, false, 3),
  ('Guarniciones', '/2018/08/bg-cat-guarniciones.png', NULL, false, 4),
  ('Platos Caseros', '/img/plato-ñoqui.jpeg', NULL, false, 5),
  ('Postres', '/img/gelatina.jpg', NULL, false, 6)
ON CONFLICT (nombre) DO NOTHING;

-- Insumos iniciales básicos
INSERT INTO insumos (nombre, unidad, stock_actual, stock_minimo, costo_unitario)
VALUES
  ('Harina 000', 'kg', 50, 25, 900),
  ('Muzzarella', 'kg', 20, 10, 8500),
  ('Salsa de tomate', 'kg', 10, 5, 1800),
  ('Aceitunas', 'kg', 5, 2, 4500),
  ('Jamón', 'kg', 10, 5, 7500),
  ('Morrones', 'kg', 6, 3, 3000),
  ('Aceite', 'litros', 5, 2, 2200),
  ('Levadura', 'kg', 1, 0.5, 4000)
ON CONFLICT (nombre) DO NOTHING;

-- Productos iniciales de ejemplo (solo si productos está vacía)
INSERT INTO productos (categoria_id, nombre, descripcion, precio, costo_produccion, margen_ganancia, disponible)
SELECT c.id, v.nombre, v.descripcion, v.precio, v.costo, 60, true
FROM (VALUES
  ('Pizzas', 'Pizza Muzzarella', 'Salsa de tomate, muzzarella y orégano.', 8000, 3000),
  ('Pizzas', 'Pizza Especial', 'Salsa, muzzarella, jamón y morrones.', 9500, 3600),
  ('Empanadas', 'Empanada Carne', 'Carne cortada a cuchillo, suave.', 1200, 450),
  ('Empanadas', 'Empanada Jamón y Queso', 'Clásica de jamón y queso.', 1200, 450)
) AS v(cat_nombre, nombre, descripcion, precio, costo)
JOIN categorias c ON c.nombre = v.cat_nombre
WHERE NOT EXISTS (SELECT 1 FROM productos LIMIT 1);
