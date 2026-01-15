# Sprint 1 - Fundamentos Críticos

**Duración:** Semana 1  
**Objetivo:** Establecer las bases del sistema con precios inteligentes, gestión de categorías y base de datos completa.

---

## 📋 Checklist de Tareas

### Parte 1: Base de Datos en Supabase

- [ ] Crear tabla `categorias` con campo `activa`
- [ ] Crear tabla `productos` con campos de costos y márgenes
- [ ] Crear tabla `insumos`
- [ ] Crear tabla `recetas` (relación producto-insumos)
- [ ] Crear tabla `gastos`
- [ ] Crear tabla `compras`
- [ ] Crear tabla `ventas`
- [ ] Configurar políticas de seguridad (RLS)
- [ ] Insertar datos iniciales de categorías
- [ ] Activar solo categoría "Pizzas"

### Parte 2: Sistema de Precios Inteligente

- [ ] Crear componente `PricingCalculator.jsx`
- [ ] Implementar cálculo automático de costos (suma de insumos)
- [ ] Implementar validación de margen mínimo 60%
- [ ] Crear interfaz de sugerencia de precios
- [ ] Implementar bloqueo de precios bajos
- [ ] Agregar alertas cuando suben costos de insumos
- [ ] Crear función de redondeo "lindo" de precios

### Parte 3: Gestión de Categorías

- [ ] Crear componente `CategoryManager.jsx`
- [ ] Implementar vista de categorías con estado (activa/pausada)
- [ ] Modificar `ProductGrid.jsx` para filtrar por categorías activas
- [ ] Crear toggle para activar/desactivar categorías
- [ ] Implementar filtro en catálogo público

### Parte 4: Testing Inicial

- [ ] Verificar que solo se muestran pizzas en catálogo público
- [ ] Probar cálculo de costos con productos de ejemplo
- [ ] Verificar validación de margen 60%
- [ ] Confirmar que todas las tablas se crearon correctamente

---

## 🗄️ Estructura de Base de Datos

### Tabla: `categorias`
```sql
CREATE TABLE categorias (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nombre VARCHAR(100) NOT NULL,
  descripcion TEXT,
  icono VARCHAR(50),
  activa BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

-- Activar solo Pizzas inicialmente
UPDATE categorias SET activa = true WHERE nombre = 'Pizzas';
```

### Tabla: `productos`
```sql
ALTER TABLE productos ADD COLUMN IF NOT EXISTS costo_produccion DECIMAL(10,2);
ALTER TABLE productos ADD COLUMN IF NOT EXISTS margen_ganancia DECIMAL(5,2) DEFAULT 60;
ALTER TABLE productos ADD COLUMN IF NOT EXISTS precio_sugerido DECIMAL(10,2);
```

### Tabla: `insumos`
```sql
CREATE TABLE insumos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  nombre VARCHAR(100) NOT NULL,
  unidad VARCHAR(20) NOT NULL,
  stock_actual DECIMAL(10,2) NOT NULL DEFAULT 0,
  stock_minimo DECIMAL(10,2) NOT NULL,
  costo_unitario DECIMAL(10,2),
  updated_at TIMESTAMP DEFAULT NOW()
);
```

### Tabla: `recetas`
```sql
CREATE TABLE recetas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  producto_id UUID REFERENCES productos(id) ON DELETE CASCADE,
  insumo_id UUID REFERENCES insumos(id) ON DELETE CASCADE,
  cantidad DECIMAL(10,3) NOT NULL,
  UNIQUE(producto_id, insumo_id)
);
```

### Tabla: `gastos`
```sql
CREATE TABLE gastos (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  categoria VARCHAR(50) NOT NULL,
  descripcion TEXT NOT NULL,
  monto DECIMAL(10,2) NOT NULL,
  fecha DATE NOT NULL,
  proveedor VARCHAR(100),
  comprobante_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Tabla: `compras`
```sql
CREATE TABLE compras (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  insumo_id UUID REFERENCES insumos(id),
  cantidad DECIMAL(10,2) NOT NULL,
  costo_total DECIMAL(10,2) NOT NULL,
  proveedor VARCHAR(100),
  fecha DATE NOT NULL,
  ticket_url TEXT,
  created_at TIMESTAMP DEFAULT NOW()
);
```

### Tabla: `ventas`
```sql
CREATE TABLE ventas (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  total DECIMAL(10,2) NOT NULL,
  fecha TIMESTAMP DEFAULT NOW(),
  cliente_nombre VARCHAR(100),
  cliente_telefono VARCHAR(20),
  detalles JSONB
);
```

---

## 💻 Componentes a Crear

### 1. PricingCalculator.jsx

**Ubicación:** `src/components/admin/PricingCalculator.jsx`

**Props:**
- `productId`: ID del producto
- `onPriceUpdate`: Callback cuando se actualiza el precio

**Funcionalidades:**
1. Calcular costo sumando todos los insumos de la receta
2. Sugerir precio con 60% de margen
3. Validar que el precio ingresado tenga mínimo 60% de margen
4. Mostrar alertas visuales (verde/amarillo/rojo)
5. Bloquear guardado si margen < 60%

**Ejemplo de UI:**
```
┌─────────────────────────────────────────┐
│ Pizza Muzzarella                        │
├─────────────────────────────────────────┤
│ Costo de producción: $850               │
│ Precio sugerido (60%): $2,150          │
│                                         │
│ Precio de venta: [____2,500____]       │
│                                         │
│ ✅ Margen: 66% - ¡Excelente!           │
└─────────────────────────────────────────┘
```

### 2. CategoryManager.jsx

**Ubicación:** `src/components/admin/CategoryManager.jsx`

**Funcionalidades:**
1. Listar todas las categorías con su estado
2. Mostrar cantidad de productos por categoría
3. Toggle para activar/desactivar
4. Indicador visual de estado (activa/pausada)

**Ejemplo de UI:**
```
┌─────────────────────────────────────────┐
│ 🍕 Pizzas                               │
│ Estado: ✅ ACTIVA                       │
│ Productos: 8                            │
│ [Desactivar]                            │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│ 🥟 Empanadas                            │
│ Estado: ⏸️ PAUSADA                      │
│ Productos: 6                            │
│ [Activar Categoría]                    │
└─────────────────────────────────────────┘
```

---

## 🔧 Modificaciones a Componentes Existentes

### ProductGrid.jsx

**Cambios:**
1. Agregar filtro por `categoria.activa === true`
2. En vista admin, mostrar todas las categorías
3. En vista pública, mostrar solo activas

```javascript
// Ejemplo de filtro
const activeProducts = productos.filter(p => 
  p.categoria.activa === true
);
```

---

## ✅ Criterios de Aceptación

Al finalizar Sprint 1, debe cumplirse:

1. ✅ Solo categoría "Pizzas" visible en catálogo público
2. ✅ Todas las tablas creadas en Supabase
3. ✅ PricingCalculator funcional con validación de 60%
4. ✅ CategoryManager permite activar/desactivar categorías
5. ✅ No se puede guardar producto con margen < 60%
6. ✅ Cálculo de costos automático basado en recetas

---

## 📝 Notas Importantes

> [!WARNING]
> No borrar código existente de categorías. Solo ocultar visualmente en el frontend.

> [!TIP]
> Usar colores para feedback visual:
> - 🟢 Verde: Margen > 60%
> - 🟡 Amarillo: Margen 50-60% (advertencia)
> - 🔴 Rojo: Margen < 50% (bloqueado)

> [!IMPORTANT]
> El sistema debe calcular costos automáticamente. La clienta NO debe hacer cálculos manuales.

---

## 🚀 Próximo Sprint

Una vez completado Sprint 1, continuar con [Sprint 2 - Control Financiero](./SPRINT_2.md)
