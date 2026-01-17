-- Verificación Fase 1: Campo activa en categorías
-- Ejecuta esto en Supabase para verificar que todo está correcto

-- 1. Verificar estructura de la tabla
SELECT column_name, data_type, column_default
FROM information_schema.columns
WHERE table_name = 'categorias'
ORDER BY ordinal_position;

-- 2. Ver todas las categorías con su estado
SELECT id, nombre, activa, orden
FROM categorias
ORDER BY orden;

-- 3. Contar categorías activas vs inactivas
SELECT 
  activa,
  COUNT(*) as cantidad
FROM categorias
GROUP BY activa;
