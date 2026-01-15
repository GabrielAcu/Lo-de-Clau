-- ============================================
-- VERIFICACIÓN DE INSTALACIÓN
-- Ejecuta estas consultas para confirmar que todo está correcto
-- ============================================

-- 1. Ver todas las tablas creadas
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
  AND table_type = 'BASE TABLE'
ORDER BY table_name;

-- 2. Verificar categorías (debe mostrar Pizzas como activa)
SELECT id, nombre, activa, orden 
FROM categorias 
ORDER BY orden;

-- 3. Verificar insumos iniciales
SELECT nombre, stock_actual, stock_minimo, costo_unitario 
FROM insumos
ORDER BY nombre;

-- 4. Verificar columnas nuevas en productos
SELECT column_name, data_type 
FROM information_schema.columns 
WHERE table_name = 'productos'
  AND column_name IN ('costo_produccion', 'margen_ganancia', 'precio_sugerido');

-- 5. Probar función de cálculo de precio
SELECT calcular_precio_sugerido(850, 60) as precio_sugerido;
-- Debería retornar: 2150

-- 6. Ver funciones creadas
SELECT routine_name 
FROM information_schema.routines 
WHERE routine_schema = 'public'
  AND routine_type = 'FUNCTION'
  AND routine_name LIKE 'calcular%'
ORDER BY routine_name;

-- 7. Ver triggers creados
SELECT trigger_name, event_object_table 
FROM information_schema.triggers 
WHERE trigger_schema = 'public'
ORDER BY event_object_table, trigger_name;

-- ============================================
-- RESULTADO ESPERADO:
-- ============================================
-- ✅ Tablas: categorias, productos, insumos, recetas, gastos, compras, ventas, detalle_ventas
-- ✅ Categoría "Pizzas" con activa = true
-- ✅ 10 insumos insertados
-- ✅ 3 columnas nuevas en productos
-- ✅ Función calcular_precio_sugerido retorna 2150
-- ✅ 3 funciones: calcular_costo_produccion, calcular_precio_sugerido, update_updated_at_column
-- ✅ 3 triggers: trigger_descontar_stock, trigger_actualizar_stock_compra, update_insumos_updated_at
