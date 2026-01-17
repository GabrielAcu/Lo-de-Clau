# Sprint 3 - Inventario y Compras

**Duración:** Semana 3  
**Objetivo:** Implementar sistema de inventario de insumos con control automático de stock, alertas de reposición y módulo de compras integrado.

---

## 📋 Checklist de Tareas

### Parte 1: Sistema de Recetas

- [ ] Crear componente `RecipeManager.jsx`
- [ ] Implementar formulario para asociar insumos a productos
- [ ] Mostrar costo calculado por producto
- [ ] Validar que el margen sea mínimo 60%
- [ ] Actualizar precio sugerido automáticamente

### Parte 2: Inventario de Insumos

- [ ] Mejorar componente `InventoryManager.jsx` existente
- [ ] Implementar vista de alertas de stock bajo
- [ ] Crear indicadores visuales (CRÍTICO/BAJO/OK)
- [ ] Mostrar cantidad a comprar sugerida
- [ ] Implementar búsqueda y filtros

### Parte 3: Módulo de Compras

- [ ] Mejorar componente `PurchaseManager.jsx` existente
- [ ] Generar lista de compras automática
- [ ] Implementar registro de compras
- [ ] Actualizar stock automáticamente al comprar
- [ ] Registrar compra como gasto automáticamente
- [ ] Actualizar costo unitario de insumos

### Parte 4: Integración y Automatización

- [ ] Conectar recetas con inventario
- [ ] Implementar descuento automático de stock al vender
- [ ] Crear alertas automáticas de reposición
- [ ] Actualizar costos de productos cuando cambian precios de insumos

### Parte 5: Testing

- [ ] Crear recetas para productos existentes
- [ ] Registrar compras de prueba
- [ ] Realizar ventas y verificar descuento de stock
- [ ] Verificar alertas de stock bajo
- [ ] Validar actualización de costos

---

## 💻 Componentes a Crear/Mejorar

### 1. RecipeManager.jsx

**Ubicación:** `src/components/admin/RecipeManager.jsx`

**Funcionalidad Principal:**
```
┌─────────────────────────────────────────┐
│ Gestor de Recetas                       │
├─────────────────────────────────────────┤
│ Producto: [Pizza Muzzarella ▼]         │
│                                         │
│ Insumos de la Receta:                   │
│ ┌─────────────────────────────────────┐ │
│ │ 🌾 Harina 000    0.250 kg  $100    │ │
│ │ 🧀 Muzzarella    0.150 kg  $450    │ │
│ │ 🍅 Salsa         0.100 kg  $80     │ │
│ │ 🫒 Aceite        0.020 L   $12     │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ [+ Agregar Insumo]                      │
│                                         │
│ Costo Total: $642                       │
│ Precio Actual: $1,800                   │
│ Margen: 64.3% ✅                        │
│                                         │
│ [Guardar Receta]                        │
└─────────────────────────────────────────┘
```

### 2. InventoryManager.jsx (Mejorado)

**Alertas de Stock:**
```
┌─────────────────────────────────────────┐
│ 🚨 ALERTAS DE STOCK                     │
├─────────────────────────────────────────┤
│ ❌ CRÍTICO - Harina 000                 │
│    Stock: 5 kg | Mínimo: 25 kg         │
│    Comprar: 20 kg                       │
├─────────────────────────────────────────┤
│ ⚠️ BAJO - Muzzarella                   │
│    Stock: 8 kg | Mínimo: 10 kg         │
│    Comprar: 5 kg                        │
└─────────────────────────────────────────┘
```

### 3. PurchaseManager.jsx (Mejorado)

**Lista de Compras Sugerida:**
```
┌─────────────────────────────────────────┐
│ 📋 Lista de Compras Sugerida            │
├─────────────────────────────────────────┤
│ ☑️ Harina 000        20 kg   ~$8,000   │
│ ☑️ Muzzarella        5 kg    ~$15,000  │
│ ☐  Aceitunas         3 kg    ~$4,500   │
│                                         │
│ Total Estimado: $27,500                 │
│ [Generar Orden de Compra]               │
└─────────────────────────────────────────┘
```

**Registro de Compra:**
```
┌─────────────────────────────────────────┐
│ Registrar Compra                        │
├─────────────────────────────────────────┤
│ Insumo: [Harina 000 ▼]                 │
│ Cantidad: [25________] kg               │
│ Costo Total: [$10,000_____________]     │
│ Proveedor: [Molino San José________]    │
│ Fecha: [15/01/2026]                     │
│ Ticket: [📷 Subir foto]                │
│                                         │
│ Costo Unitario: $400/kg                 │
│ Stock Nuevo: 30 kg                      │
│                                         │
│ [Cancelar] [Registrar Compra]           │
└─────────────────────────────────────────┘
```

---

## 🔧 Funciones Helper

### Archivo: `src/utils/inventoryCalculations.js`

```javascript
// Calcular stock necesario para N ventas
export const calcularStockNecesario = async (supabase, productoId, cantidadVentas) => {
  const { data: receta } = await supabase
    .from('recetas')
    .select('insumo_id, cantidad')
    .eq('producto_id', productoId);
  
  return receta.map(item => ({
    insumo_id: item.insumo_id,
    cantidad_necesaria: item.cantidad * cantidadVentas
  }));
};

// Obtener insumos con stock bajo
export const getInsumosStockBajo = async (supabase) => {
  const { data } = await supabase
    .from('insumos')
    .select('*')
    .lt('stock_actual', 'stock_minimo');
  
  return data.map(insumo => ({
    ...insumo,
    estado: insumo.stock_actual < (insumo.stock_minimo * 0.2) ? 'CRÍTICO' : 'BAJO',
    cantidad_a_comprar: insumo.stock_minimo - insumo.stock_actual
  }));
};

// Generar lista de compras automática
export const generarListaCompras = async (supabase) => {
  const insumosB ajos = await getInsumosStockBajo(supabase);
  
  return insumosB ajos.map(insumo => ({
    insumo_id: insumo.id,
    nombre: insumo.nombre,
    cantidad_sugerida: Math.ceil(insumo.cantidad_a_comprar),
    costo_estimado: Math.ceil(insumo.cantidad_a_comprar) * insumo.costo_unitario,
    prioridad: insumo.estado === 'CRÍTICO' ? 1 : 2
  })).sort((a, b) => a.prioridad - b.prioridad);
};
```

---

## 🎨 Estilos y Colores

### Indicadores de Stock

```css
/* Crítico - Stock < 20% del mínimo */
.stock-critico {
  background: linear-gradient(135deg, #ff6b6b 0%, #c92a2a 100%);
  color: white;
  animation: pulse 2s infinite;
}

/* Bajo - Stock < mínimo */
.stock-bajo {
  background: linear-gradient(135deg, #ffd93d 0%, #f9a825 100%);
  color: #333;
}

/* OK - Stock >= mínimo */
.stock-ok {
  background: linear-gradient(135deg, #51cf66 0%, #2f9e44 100%);
  color: white;
}

@keyframes pulse {
  0%, 100% { opacity: 1; }
  50% { opacity: 0.7; }
}
```

---

## ✅ Criterios de Aceptación

Al finalizar Sprint 3, debe cumplirse:

1. ✅ Recetas creadas para todos los productos activos
2. ✅ Costos de productos calculados automáticamente
3. ✅ Stock se descuenta automáticamente al vender
4. ✅ Alertas de stock bajo funcionando
5. ✅ Lista de compras generada automáticamente
6. ✅ Registro de compras actualiza stock y gastos
7. ✅ Costos de productos se actualizan cuando cambian precios de insumos

---

## 📝 Notas Importantes

> [!IMPORTANT]
> El descuento automático de stock es CRÍTICO. Debe ejecutarse mediante un trigger en Supabase para garantizar consistencia.

> [!TIP]
> Usar colores y emojis para los estados de stock facilita la identificación rápida de problemas.

> [!WARNING]
> Al actualizar el costo de un insumo, debe recalcularse el precio sugerido de TODOS los productos que lo usan.

---

## 🚀 Próximo Sprint

Una vez completado Sprint 3, continuar con [Sprint 4 - Expansión Inteligente](./SPRINT_4.md)
