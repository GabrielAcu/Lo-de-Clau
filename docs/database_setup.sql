-- ============================================
-- SISTEMA DE GESTIÓN INTEGRAL PARA PIZZERÍA
-- Script de creación de base de datos
-- ============================================

-- ============================================
-- 1. TABLA: categorias
-- Gestión de categorías de productos con activación progresiva
-- ============================================
CREATE TABLE IF NOT EXISTS categorias (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nombre VARCHAR(100) NOT NULL UNIQUE,
  descripcion TEXT,
  icono VARCHAR(50),
  activa BOOLEAN DEFAULT false,
  orden INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Insertar categorías iniciales
INSERT INTO categorias (nombre, descripcion, icono, activa, orden) VALUES
  ('Pizzas', 'Pizzas artesanales', '🍕', true, 1),
  ('Empanadas', 'Empanadas caseras', '🥟', false, 2),
  ('Bebidas', 'Bebidas frías y calientes', '🥤', false, 3),
  ('Postres', 'Postres caseros', '🍰', false, 4)
ON CONFLICT (nombre) DO NOTHING;

-- ============================================
-- 2. TABLA: productos (modificación)
-- Agregar campos para sistema de precios inteligente
-- ============================================
ALTER TABLE productos 
  ADD COLUMN IF NOT EXISTS costo_produccion DECIMAL(10,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS margen_ganancia DECIMAL(5,2) DEFAULT 60,
  ADD COLUMN IF NOT EXISTS precio_sugerido DECIMAL(10,2) DEFAULT 0;

-- ============================================
-- 3. TABLA: insumos
-- Control de inventario de ingredientes
-- ============================================
CREATE TABLE IF NOT EXISTS insumos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nombre VARCHAR(100) NOT NULL,
  unidad VARCHAR(20) NOT NULL, -- kg, litros, unidades
  stock_actual DECIMAL(10,2) NOT NULL DEFAULT 0,
  stock_minimo DECIMAL(10,2) NOT NULL,
  costo_unitario DECIMAL(10,2),
  proveedor VARCHAR(100),
  notas TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Insertar insumos básicos para pizzas
INSERT INTO insumos (nombre, unidad, stock_actual, stock_minimo, costo_unitario) VALUES
  ('Harina 000', 'kg', 50, 25, 400),
  ('Muzzarella', 'kg', 20, 10, 3000),
  ('Salsa de tomate', 'kg', 10, 5, 800),
  ('Aceitunas', 'kg', 5, 2, 1500),
  ('Jamón', 'kg', 10, 5, 2500),
  ('Morrones', 'kg', 6, 3, 1200),
  ('Aceite', 'litros', 5, 2, 600),
  ('Sal', 'kg', 2, 1, 200),
  ('Levadura', 'kg', 1, 0.5, 1000),
  ('Orégano', 'kg', 0.5, 0.2, 800)
ON CONFLICT DO NOTHING;

-- ============================================
-- 4. TABLA: recetas
-- Relación producto-insumos con cantidades
-- ============================================
CREATE TABLE IF NOT EXISTS recetas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  producto_id UUID REFERENCES productos(id) ON DELETE CASCADE,
  insumo_id UUID REFERENCES insumos(id) ON DELETE CASCADE,
  cantidad DECIMAL(10,3) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(producto_id, insumo_id)
);

-- ============================================
-- 5. TABLA: gastos
-- Registro de gastos operativos
-- ============================================
CREATE TABLE IF NOT EXISTS gastos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  categoria VARCHAR(50) NOT NULL,
  descripcion TEXT NOT NULL,
  monto DECIMAL(10,2) NOT NULL,
  fecha DATE NOT NULL,
  proveedor VARCHAR(100),
  comprobante_url TEXT,
  notas TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Índice para búsquedas por fecha
CREATE INDEX IF NOT EXISTS idx_gastos_fecha ON gastos(fecha DESC);
CREATE INDEX IF NOT EXISTS idx_gastos_categoria ON gastos(categoria);

-- ============================================
-- 6. TABLA: compras
-- Registro de compras de insumos
-- ============================================
CREATE TABLE IF NOT EXISTS compras (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  insumo_id UUID REFERENCES insumos(id) ON DELETE SET NULL,
  cantidad DECIMAL(10,2) NOT NULL,
  costo_total DECIMAL(10,2) NOT NULL,
  costo_unitario DECIMAL(10,2) NOT NULL,
  proveedor VARCHAR(100),
  fecha DATE NOT NULL,
  ticket_url TEXT,
  notas TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Índice para búsquedas por fecha
CREATE INDEX IF NOT EXISTS idx_compras_fecha ON compras(fecha DESC);

-- ============================================
-- 7. TABLA: ventas
-- Registro de ventas realizadas
-- ============================================
CREATE TABLE IF NOT EXISTS ventas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  total DECIMAL(10,2) NOT NULL,
  fecha TIMESTAMP DEFAULT NOW(),
  cliente_nombre VARCHAR(100),
  cliente_telefono VARCHAR(20),
  metodo_pago VARCHAR(50),
  estado VARCHAR(50) DEFAULT 'completada',
  detalles JSONB,
  notas TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Índice para búsquedas por fecha
CREATE INDEX IF NOT EXISTS idx_ventas_fecha ON ventas(fecha DESC);

-- ============================================
-- 8. TABLA: detalle_ventas
-- Detalle de productos vendidos en cada venta
-- ============================================
CREATE TABLE IF NOT EXISTS detalle_ventas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  venta_id UUID REFERENCES ventas(id) ON DELETE CASCADE,
  producto_id UUID REFERENCES productos(id) ON DELETE SET NULL,
  cantidad INTEGER NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  subtotal DECIMAL(10,2) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- FUNCIONES Y TRIGGERS
-- ============================================

-- Función para actualizar updated_at automáticamente
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger para categorias
DROP TRIGGER IF EXISTS update_categorias_updated_at ON categorias;
CREATE TRIGGER update_categorias_updated_at 
  BEFORE UPDATE ON categorias 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- Trigger para insumos
DROP TRIGGER IF EXISTS update_insumos_updated_at ON insumos;
CREATE TRIGGER update_insumos_updated_at 
  BEFORE UPDATE ON insumos 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- FUNCIÓN: Calcular costo de producción
-- Calcula automáticamente el costo basado en receta
-- ============================================
CREATE OR REPLACE FUNCTION calcular_costo_produccion(p_producto_id UUID)
RETURNS DECIMAL AS $$
DECLARE
  v_costo DECIMAL(10,2);
BEGIN
  SELECT COALESCE(SUM(r.cantidad * i.costo_unitario), 0)
  INTO v_costo
  FROM recetas r
  JOIN insumos i ON r.insumo_id = i.id
  WHERE r.producto_id = p_producto_id;
  
  RETURN v_costo;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- FUNCIÓN: Calcular precio sugerido
-- Calcula precio con margen mínimo del 60%
-- ============================================
CREATE OR REPLACE FUNCTION calcular_precio_sugerido(p_costo DECIMAL, p_margen DECIMAL DEFAULT 60)
RETURNS DECIMAL AS $$
DECLARE
  v_precio DECIMAL(10,2);
BEGIN
  -- Precio = Costo / (1 - Margen/100)
  -- Ejemplo: $850 / (1 - 0.60) = $850 / 0.40 = $2,125
  v_precio := p_costo / (1 - (p_margen / 100));
  
  -- Redondear a múltiplo de 50 para "precio lindo"
  v_precio := CEIL(v_precio / 50) * 50;
  
  RETURN v_precio;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- FUNCIÓN: Descontar stock al vender
-- Descuenta automáticamente insumos según receta
-- ============================================
CREATE OR REPLACE FUNCTION descontar_stock_venta()
RETURNS TRIGGER AS $$
BEGIN
  -- Descontar stock de cada insumo según la receta
  UPDATE insumos i
  SET stock_actual = stock_actual - (r.cantidad * NEW.cantidad)
  FROM recetas r
  WHERE r.insumo_id = i.id
    AND r.producto_id = NEW.producto_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para descontar stock automáticamente
DROP TRIGGER IF EXISTS trigger_descontar_stock ON detalle_ventas;
CREATE TRIGGER trigger_descontar_stock
  AFTER INSERT ON detalle_ventas
  FOR EACH ROW
  EXECUTE FUNCTION descontar_stock_venta();

-- ============================================
-- FUNCIÓN: Actualizar stock al comprar
-- Suma stock automáticamente al registrar compra
-- ============================================
CREATE OR REPLACE FUNCTION actualizar_stock_compra()
RETURNS TRIGGER AS $$
BEGIN
  -- Sumar stock
  UPDATE insumos
  SET stock_actual = stock_actual + NEW.cantidad,
      costo_unitario = NEW.costo_unitario,
      updated_at = NOW()
  WHERE id = NEW.insumo_id;
  
  -- Registrar como gasto
  INSERT INTO gastos (categoria, descripcion, monto, fecha, proveedor)
  VALUES (
    'Insumos',
    'Compra de ' || (SELECT nombre FROM insumos WHERE id = NEW.insumo_id),
    NEW.costo_total,
    NEW.fecha,
    NEW.proveedor
  );
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger para actualizar stock y registrar gasto
DROP TRIGGER IF EXISTS trigger_actualizar_stock_compra ON compras;
CREATE TRIGGER trigger_actualizar_stock_compra
  AFTER INSERT ON compras
  FOR EACH ROW
  EXECUTE FUNCTION actualizar_stock_compra();

-- ============================================
-- POLÍTICAS DE SEGURIDAD (RLS)
-- ============================================

-- Habilitar RLS en todas las tablas
ALTER TABLE categorias ENABLE ROW LEVEL SECURITY;
ALTER TABLE insumos ENABLE ROW LEVEL SECURITY;
ALTER TABLE recetas ENABLE ROW LEVEL SECURITY;
ALTER TABLE gastos ENABLE ROW LEVEL SECURITY;
ALTER TABLE compras ENABLE ROW LEVEL SECURITY;
ALTER TABLE ventas ENABLE ROW LEVEL SECURITY;
ALTER TABLE detalle_ventas ENABLE ROW LEVEL SECURITY;

-- Políticas: Permitir lectura pública de categorías activas
CREATE POLICY "Categorías activas son públicas" ON categorias
  FOR SELECT USING (activa = true);

-- Políticas: Admin tiene acceso completo
CREATE POLICY "Admin acceso completo categorias" ON categorias
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admin acceso completo insumos" ON insumos
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admin acceso completo recetas" ON recetas
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admin acceso completo gastos" ON gastos
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admin acceso completo compras" ON compras
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admin acceso completo ventas" ON ventas
  FOR ALL USING (auth.role() = 'authenticated');

CREATE POLICY "Admin acceso completo detalle_ventas" ON detalle_ventas
  FOR ALL USING (auth.role() = 'authenticated');

-- ============================================
-- VISTAS ÚTILES
-- ============================================

-- Vista: Productos con costo calculado
CREATE OR REPLACE VIEW v_productos_con_costo AS
SELECT 
  p.*,
  calcular_costo_produccion(p.id) as costo_calculado,
  calcular_precio_sugerido(calcular_costo_produccion(p.id), p.margen_ganancia) as precio_calculado,
  CASE 
    WHEN p.precio > 0 THEN ((p.precio - calcular_costo_produccion(p.id)) / p.precio * 100)
    ELSE 0
  END as margen_real
FROM productos p;

-- Vista: Insumos con alertas de stock
CREATE OR REPLACE VIEW v_insumos_alertas AS
SELECT 
  i.*,
  CASE 
    WHEN stock_actual < (stock_minimo * 0.2) THEN 'CRÍTICO'
    WHEN stock_actual < (stock_minimo * 0.5) THEN 'BAJO'
    ELSE 'OK'
  END as estado_stock,
  (stock_minimo - stock_actual) as cantidad_a_comprar
FROM insumos i
WHERE stock_actual < stock_minimo;

-- Vista: Resumen financiero del mes
CREATE OR REPLACE VIEW v_resumen_financiero_mes AS
SELECT 
  DATE_TRUNC('month', CURRENT_DATE) as mes,
  COALESCE(SUM(v.total), 0) as ventas_totales,
  COALESCE((SELECT SUM(monto) FROM gastos WHERE DATE_TRUNC('month', fecha) = DATE_TRUNC('month', CURRENT_DATE)), 0) as gastos_totales,
  COALESCE(SUM(v.total), 0) - COALESCE((SELECT SUM(monto) FROM gastos WHERE DATE_TRUNC('month', fecha) = DATE_TRUNC('month', CURRENT_DATE)), 0) as dinero_disponible
FROM ventas v
WHERE DATE_TRUNC('month', v.fecha) = DATE_TRUNC('month', CURRENT_DATE);

-- ============================================
-- SCRIPT COMPLETADO
-- ============================================
-- Ejecutar este script en el SQL Editor de Supabase
-- ============================================
