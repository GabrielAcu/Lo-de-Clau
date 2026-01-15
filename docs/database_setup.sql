-- ============================================
-- SISTEMA DE GESTIÓN INTEGRAL PARA PIZZERÍA
-- Script adaptado para estructura existente (BIGINT IDs)
-- ============================================

-- ============================================
-- 1. AJUSTAR TABLA CATEGORIAS EXISTENTE
-- ============================================
ALTER TABLE categorias 
  ADD COLUMN IF NOT EXISTS activa BOOLEAN DEFAULT false,
  ADD COLUMN IF NOT EXISTS orden INTEGER DEFAULT 0;

-- Activar solo Pizzas
UPDATE categorias SET activa = true WHERE nombre = 'Pizzas';
UPDATE categorias SET activa = false WHERE nombre != 'Pizzas';

-- ============================================
-- 2. AJUSTAR TABLA PRODUCTOS EXISTENTE
-- ============================================
ALTER TABLE productos 
  ADD COLUMN IF NOT EXISTS costo_produccion DECIMAL(10,2) DEFAULT 0,
  ADD COLUMN IF NOT EXISTS margen_ganancia DECIMAL(5,2) DEFAULT 60,
  ADD COLUMN IF NOT EXISTS precio_sugerido DECIMAL(10,2) DEFAULT 0;

-- ============================================
-- 3. TABLA: insumos
-- ============================================
CREATE TABLE IF NOT EXISTS insumos (
  id BIGSERIAL PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL,
  unidad VARCHAR(20) NOT NULL,
  stock_actual DECIMAL(10,2) NOT NULL DEFAULT 0,
  stock_minimo DECIMAL(10,2) NOT NULL,
  costo_unitario DECIMAL(10,2),
  proveedor VARCHAR(100),
  notas TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- Insertar insumos básicos (solo si la tabla está vacía)
INSERT INTO insumos (nombre, unidad, stock_actual, stock_minimo, costo_unitario) 
SELECT * FROM (VALUES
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
) AS v(nombre, unidad, stock_actual, stock_minimo, costo_unitario)
WHERE NOT EXISTS (SELECT 1 FROM insumos LIMIT 1);

-- ============================================
-- 4. TABLA: recetas
-- ============================================
CREATE TABLE IF NOT EXISTS recetas (
  id BIGSERIAL PRIMARY KEY,
  producto_id BIGINT REFERENCES productos(id) ON DELETE CASCADE,
  insumo_id BIGINT REFERENCES insumos(id) ON DELETE CASCADE,
  cantidad DECIMAL(10,3) NOT NULL,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(producto_id, insumo_id)
);

-- ============================================
-- 5. TABLA: gastos
-- ============================================
CREATE TABLE IF NOT EXISTS gastos (
  id BIGSERIAL PRIMARY KEY,
  categoria VARCHAR(50) NOT NULL,
  descripcion TEXT NOT NULL,
  monto DECIMAL(10,2) NOT NULL,
  fecha DATE NOT NULL,
  proveedor VARCHAR(100),
  comprobante_url TEXT,
  notas TEXT,
  created_at TIMESTAMP DEFAULT NOW()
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
  fecha DATE NOT NULL,
  ticket_url TEXT,
  notas TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_compras_fecha ON compras(fecha DESC);

-- ============================================
-- 7. TABLA: ventas
-- ============================================
CREATE TABLE IF NOT EXISTS ventas (
  id BIGSERIAL PRIMARY KEY,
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
  created_at TIMESTAMP DEFAULT NOW()
);

-- ============================================
-- FUNCIONES Y TRIGGERS
-- ============================================

-- Función para actualizar updated_at
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Trigger para insumos
DROP TRIGGER IF EXISTS update_insumos_updated_at ON insumos;
CREATE TRIGGER update_insumos_updated_at 
  BEFORE UPDATE ON insumos 
  FOR EACH ROW 
  EXECUTE FUNCTION update_updated_at_column();

-- ============================================
-- FUNCIÓN: Calcular costo de producción
-- ============================================
CREATE OR REPLACE FUNCTION calcular_costo_produccion(p_producto_id BIGINT)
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
-- ============================================
CREATE OR REPLACE FUNCTION calcular_precio_sugerido(p_costo DECIMAL, p_margen DECIMAL DEFAULT 60)
RETURNS DECIMAL AS $$
DECLARE
  v_precio DECIMAL(10,2);
BEGIN
  IF p_costo = 0 THEN
    RETURN 0;
  END IF;
  
  -- Precio = Costo / (1 - Margen/100)
  v_precio := p_costo / (1 - (p_margen / 100));
  
  -- Redondear a múltiplo de 50
  v_precio := CEIL(v_precio / 50) * 50;
  
  RETURN v_precio;
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- FUNCIÓN: Descontar stock al vender
-- ============================================
CREATE OR REPLACE FUNCTION descontar_stock_venta()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE insumos i
  SET stock_actual = stock_actual - (r.cantidad * NEW.cantidad)
  FROM recetas r
  WHERE r.insumo_id = i.id
    AND r.producto_id = NEW.producto_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS trigger_descontar_stock ON detalle_ventas;
CREATE TRIGGER trigger_descontar_stock
  AFTER INSERT ON detalle_ventas
  FOR EACH ROW
  EXECUTE FUNCTION descontar_stock_venta();

-- ============================================
-- FUNCIÓN: Actualizar stock al comprar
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

DROP TRIGGER IF EXISTS trigger_actualizar_stock_compra ON compras;
CREATE TRIGGER trigger_actualizar_stock_compra
  AFTER INSERT ON compras
  FOR EACH ROW
  EXECUTE FUNCTION actualizar_stock_compra();

-- ============================================
-- POLÍTICAS DE SEGURIDAD (RLS)
-- ============================================

ALTER TABLE categorias ENABLE ROW LEVEL SECURITY;
ALTER TABLE insumos ENABLE ROW LEVEL SECURITY;
ALTER TABLE recetas ENABLE ROW LEVEL SECURITY;
ALTER TABLE gastos ENABLE ROW LEVEL SECURITY;
ALTER TABLE compras ENABLE ROW LEVEL SECURITY;
ALTER TABLE ventas ENABLE ROW LEVEL SECURITY;
ALTER TABLE detalle_ventas ENABLE ROW LEVEL SECURITY;

-- Políticas para categorías activas (lectura pública)
DROP POLICY IF EXISTS "Categorías activas son públicas" ON categorias;
CREATE POLICY "Categorías activas son públicas" ON categorias
  FOR SELECT USING (activa = true);

-- Políticas admin (requiere autenticación)
DROP POLICY IF EXISTS "Admin acceso completo categorias" ON categorias;
CREATE POLICY "Admin acceso completo categorias" ON categorias
  FOR ALL USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin acceso completo insumos" ON insumos;
CREATE POLICY "Admin acceso completo insumos" ON insumos
  FOR ALL USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin acceso completo recetas" ON recetas;
CREATE POLICY "Admin acceso completo recetas" ON recetas
  FOR ALL USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin acceso completo gastos" ON gastos;
CREATE POLICY "Admin acceso completo gastos" ON gastos
  FOR ALL USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin acceso completo compras" ON compras;
CREATE POLICY "Admin acceso completo compras" ON compras
  FOR ALL USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin acceso completo ventas" ON ventas;
CREATE POLICY "Admin acceso completo ventas" ON ventas
  FOR ALL USING (auth.role() = 'authenticated');

DROP POLICY IF EXISTS "Admin acceso completo detalle_ventas" ON detalle_ventas;
CREATE POLICY "Admin acceso completo detalle_ventas" ON detalle_ventas
  FOR ALL USING (auth.role() = 'authenticated');

-- ============================================
-- VISTAS ÚTILES
-- ============================================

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

CREATE OR REPLACE VIEW v_resumen_financiero_mes AS
SELECT 
  DATE_TRUNC('month', CURRENT_DATE) as mes,
  COALESCE(SUM(v.total), 0) as ventas_totales,
  COALESCE((SELECT SUM(monto) FROM gastos WHERE DATE_TRUNC('month', fecha) = DATE_TRUNC('month', CURRENT_DATE)), 0) as gastos_totales,
  COALESCE(SUM(v.total), 0) - COALESCE((SELECT SUM(monto) FROM gastos WHERE DATE_TRUNC('month', fecha) = DATE_TRUNC('month', CURRENT_DATE)), 0) as dinero_disponible
FROM ventas v
WHERE DATE_TRUNC('month', v.fecha) = DATE_TRUNC('month', CURRENT_DATE);

-- ============================================
-- ✅ SCRIPT COMPLETADO
-- Todas las tablas usan BIGINT para compatibilidad
-- ============================================
