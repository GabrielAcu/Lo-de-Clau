-- ============================================
-- CARGAR RECETAS DE PIZZAS
-- 4 pizzas salen con 1 kg de harina
-- ============================================

-- Primero, necesitamos los IDs de los productos
-- Asumiendo que tienes productos "Pizza Muzzarella" y "Pizza Jamón y Morrones"

-- ============================================
-- RECETA: PIZZA MUZZARELLA
-- ============================================
-- Ingredientes por pizza (base: 1kg harina = 4 pizzas)

-- MASA (por pizza):
-- Harina: 1000g / 4 = 250g = 0.25 kg
-- Agua: 600cc / 4 = 150cc = 0.15 litros
-- Levadura: 10g / 4 = 2.5g = 0.0025 kg
-- Aceite: 1 cda / 4 = 0.25 cda ≈ 3.75ml = 0.00375 litros
-- Sal: 1 pizca / 4 ≈ 0.5g = 0.0005 kg

-- COBERTURA Pizza Muzzarella:
-- Muzzarella: 300g = 0.3 kg
-- Salsa de tomate: 250g = 0.25 kg
-- Aceitunas: c/n ≈ 30g = 0.03 kg
-- Orégano: c/n ≈ 2g = 0.002 kg

INSERT INTO recetas (producto_id, insumo_id, cantidad)
SELECT 
    p.id,
    i.id,
    CASE i.nombre
        -- MASA
        WHEN 'Harina 000' THEN 0.25
        WHEN 'Levadura' THEN 0.0025
        WHEN 'Aceite' THEN 0.00375
        WHEN 'Sal' THEN 0.0005
        -- COBERTURA
        WHEN 'Muzzarella' THEN 0.3
        WHEN 'Salsa de tomate' THEN 0.25
        WHEN 'Aceitunas' THEN 0.03
        WHEN 'Orégano' THEN 0.002
    END as cantidad
FROM productos p
CROSS JOIN insumos i
WHERE p.nombre = 'Pizza Muzzarella'
  AND i.nombre IN (
    'Harina 000',
    'Levadura', 
    'Aceite',
    'Sal',
    'Muzzarella',
    'Salsa de tomate',
    'Aceitunas',
    'Orégano'
  )
ON CONFLICT (producto_id, insumo_id) DO UPDATE
SET cantidad = EXCLUDED.cantidad;

-- ============================================
-- RECETA: PIZZA JAMÓN Y MORRONES
-- ============================================
-- MASA (igual que muzzarella)
-- COBERTURA Pizza Jamón y Morrones:
-- Muzzarella: 300g = 0.3 kg
-- Salsa de tomate: 250g = 0.25 kg
-- Jamón cocido: 200g = 0.2 kg
-- Morrones: 1 unidad ≈ 150g = 0.15 kg
-- Aceitunas con morrones: c/n ≈ 30g = 0.03 kg
-- Tomate: 1 unidad ≈ 100g = 0.1 kg
-- Queso Reggianito: 50g = 0.05 kg
-- Ajo picado: c/n ≈ 5g = 0.005 kg
-- Albahaca: c/n ≈ 3g = 0.003 kg
-- Orégano: c/n ≈ 2g = 0.002 kg

INSERT INTO recetas (producto_id, insumo_id, cantidad)
SELECT 
    p.id,
    i.id,
    CASE i.nombre
        -- MASA
        WHEN 'Harina 000' THEN 0.25
        WHEN 'Levadura' THEN 0.0025
        WHEN 'Aceite' THEN 0.00375
        WHEN 'Sal' THEN 0.0005
        -- COBERTURA
        WHEN 'Muzzarella' THEN 0.3
        WHEN 'Salsa de tomate' THEN 0.25
        WHEN 'Jamón' THEN 0.2
        WHEN 'Morrones' THEN 0.15
        WHEN 'Aceitunas' THEN 0.03
        WHEN 'Orégano' THEN 0.002
    END as cantidad
FROM productos p
CROSS JOIN insumos i
WHERE p.nombre = 'Pizza Jamón y Morrones'
  AND i.nombre IN (
    'Harina 000',
    'Levadura', 
    'Aceite',
    'Sal',
    'Muzzarella',
    'Salsa de tomate',
    'Jamón',
    'Morrones',
    'Aceitunas',
    'Orégano'
  )
ON CONFLICT (producto_id, insumo_id) DO UPDATE
SET cantidad = EXCLUDED.cantidad;

-- ============================================
-- VERIFICAR RECETAS CARGADAS
-- ============================================
SELECT 
    p.nombre as pizza,
    i.nombre as ingrediente,
    r.cantidad,
    i.unidad,
    i.costo_unitario,
    (r.cantidad * i.costo_unitario) as costo_ingrediente
FROM recetas r
JOIN productos p ON r.producto_id = p.id
JOIN insumos i ON r.insumo_id = i.id
ORDER BY p.nombre, i.nombre;

-- ============================================
-- CALCULAR COSTO TOTAL POR PIZZA
-- ============================================
SELECT 
    p.nombre as pizza,
    SUM(r.cantidad * i.costo_unitario) as costo_total_produccion,
    p.precio as precio_venta,
    (p.precio - SUM(r.cantidad * i.costo_unitario)) as ganancia,
    ROUND(((p.precio - SUM(r.cantidad * i.costo_unitario)) / p.precio * 100), 2) as margen_porcentaje
FROM recetas r
JOIN productos p ON r.producto_id = p.id
JOIN insumos i ON r.insumo_id = i.id
GROUP BY p.id, p.nombre, p.precio
ORDER BY p.nombre;

-- ============================================
-- ✅ RECETAS CARGADAS
-- ============================================
