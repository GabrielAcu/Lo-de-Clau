-- ============================================
-- LO DE CLAU - REINICIO DE PRUEBAS A CERO (LISTO PARA ARRANCAR)
-- Ejecutar en Neon SQL Editor (https://console.neon.tech)
--
-- QUÉ BORRA:
--   • Todas las ventas y pedidos de prueba (reinicia numeración a Comanda #1)
--   • Todos los gastos de prueba
--   • Todas las compras de prueba
--   • Pone el stock actual de insumos en 0 para arrancar con tu compra real
--
-- QUÉ CONSERVA INTACTO:
--   • Tu usuario Admin (tabla usuarios)
--   • Todas las categorías y su estado Disponible / ¡Muy Pronto!
--   • Todos los productos, precios y fotos
-- ============================================

TRUNCATE TABLE detalle_ventas, ventas, gastos, compras RESTART IDENTITY CASCADE;

UPDATE insumos SET stock_actual = 0;

-- Verificación rápida (todo debe dar 0)
SELECT
  (SELECT COUNT(*) FROM ventas) AS ventas,
  (SELECT COUNT(*) FROM gastos) AS gastos,
  (SELECT COUNT(*) FROM compras) AS compras,
  (SELECT COUNT(*) FROM productos) AS productos_conservados,
  (SELECT COUNT(*) FROM categorias) AS categorias_conservadas,
  (SELECT COUNT(*) FROM usuarios) AS usuarios_conservados;
