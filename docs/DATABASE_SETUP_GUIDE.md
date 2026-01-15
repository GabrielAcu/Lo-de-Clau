# Guía de Configuración de Base de Datos

## 📋 Pasos para Configurar Supabase

### 1. Acceder a Supabase
1. Ir a [https://supabase.com](https://supabase.com)
2. Iniciar sesión en tu proyecto
3. Ir a **SQL Editor** en el menú lateral

### 2. Ejecutar el Script
1. Abrir el archivo [`database_setup.sql`](./database_setup.sql)
2. Copiar TODO el contenido
3. Pegarlo en el SQL Editor de Supabase
4. Hacer clic en **Run** (o presionar Ctrl+Enter)

### 3. Verificar la Instalación

Ejecuta estas consultas para verificar que todo se creó correctamente:

```sql
-- Ver todas las tablas creadas
SELECT table_name 
FROM information_schema.tables 
WHERE table_schema = 'public'
ORDER BY table_name;

-- Ver categorías (debe mostrar Pizzas como activa)
SELECT * FROM categorias;

-- Ver insumos iniciales
SELECT nombre, stock_actual, stock_minimo, costo_unitario 
FROM insumos;

-- Probar función de cálculo de precio
SELECT calcular_precio_sugerido(850, 60) as precio_sugerido;
```

### 4. Resultado Esperado

Deberías ver:
- ✅ 8 tablas creadas: `categorias`, `productos`, `insumos`, `recetas`, `gastos`, `compras`, `ventas`, `detalle_ventas`
- ✅ 4 categorías insertadas (solo Pizzas activa)
- ✅ 10 insumos básicos insertados
- ✅ Funciones y triggers funcionando
- ✅ Políticas de seguridad (RLS) habilitadas

---

## 🔧 Funciones Automáticas Creadas

### 1. `calcular_costo_produccion(producto_id)`
Suma automáticamente el costo de todos los insumos de una receta.

**Ejemplo:**
```sql
SELECT calcular_costo_produccion('uuid-del-producto');
-- Retorna: 850.00
```

### 2. `calcular_precio_sugerido(costo, margen)`
Calcula el precio de venta con el margen especificado (default 60%).

**Ejemplo:**
```sql
SELECT calcular_precio_sugerido(850, 60);
-- Retorna: 2150.00 (redondeado a múltiplo de 50)
```

### 3. Trigger: Descuento Automático de Stock
Al registrar una venta, descuenta automáticamente los insumos del inventario.

### 4. Trigger: Actualización de Stock en Compras
Al registrar una compra:
- ✅ Suma stock al inventario
- ✅ Actualiza costo unitario
- ✅ Registra automáticamente el gasto

---

## 📊 Vistas Útiles Creadas

### `v_productos_con_costo`
Muestra productos con costo calculado y margen real.

```sql
SELECT nombre, precio, costo_calculado, precio_calculado, margen_real
FROM v_productos_con_costo;
```

### `v_insumos_alertas`
Muestra solo insumos con stock bajo.

```sql
SELECT nombre, stock_actual, stock_minimo, estado_stock, cantidad_a_comprar
FROM v_insumos_alertas;
```

### `v_resumen_financiero_mes`
Resumen financiero del mes actual.

```sql
SELECT * FROM v_resumen_financiero_mes;
-- Muestra: ventas_totales, gastos_totales, dinero_disponible
```

---

## ⚠️ Notas Importantes

> [!WARNING]
> Si ya tienes una tabla `productos` existente, el script solo agregará las columnas nuevas sin borrar datos.

> [!IMPORTANT]
> Las políticas de seguridad (RLS) están habilitadas. Solo usuarios autenticados pueden modificar datos.

> [!TIP]
> Puedes ejecutar el script múltiples veces sin problemas. Usa `IF NOT EXISTS` y `ON CONFLICT DO NOTHING`.

---

## 🚀 Próximos Pasos

Una vez que la base de datos esté configurada:
1. ✅ Verificar que las tablas se crearon
2. ✅ Verificar que los insumos se insertaron
3. ✅ Probar las funciones de cálculo
4. ➡️ Continuar con la creación de componentes React
