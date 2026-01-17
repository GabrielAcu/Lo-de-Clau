# Sprint 4 - Expansión Inteligente

**Duración:** Semana 4  
**Objetivo:** Implementar sistema de recomendaciones inteligentes para expansión del negocio, permitiendo a la clienta decidir cuándo activar nuevas categorías basándose en capital disponible y rentabilidad.

---

## 📋 Checklist de Tareas

### Parte 1: Gestor de Categorías Avanzado

- [ ] Mejorar componente `CategoryManager.jsx` existente
- [ ] Implementar activación/desactivación de categorías
- [ ] Mostrar estado de cada categoría (Activa/Inactiva/Próximamente)
- [ ] Calcular inversión inicial necesaria por categoría
- [ ] Mostrar productos incluidos en cada categoría

### Parte 2: Sistema de Recomendaciones

- [ ] Crear componente `ExpansionAdvisor.jsx`
- [ ] Calcular capital disponible para expansión
- [ ] Analizar rentabilidad actual
- [ ] Generar recomendaciones personalizadas
- [ ] Mostrar proyección de ingresos por categoría

### Parte 3: Calculadora de Inversión

- [ ] Crear componente `InvestmentCalculator.jsx`
- [ ] Calcular inversión inicial en insumos
- [ ] Estimar costos de producción
- [ ] Proyectar ventas mínimas para rentabilidad
- [ ] Mostrar punto de equilibrio

### Parte 4: Integración

- [ ] Conectar con sistema financiero
- [ ] Validar capital disponible antes de activar
- [ ] Actualizar catálogo público automáticamente
- [ ] Crear alertas de oportunidades de expansión

### Parte 5: Testing

- [ ] Simular activación de categoría Empanadas
- [ ] Verificar cálculo de inversión inicial
- [ ] Probar recomendaciones con diferentes escenarios
- [ ] Validar actualización del catálogo público

---

## 💻 Componentes a Crear/Mejorar

### 1. CategoryManager.jsx (Mejorado)

**Vista Principal:**
```
┌─────────────────────────────────────────┐
│ Gestión de Categorías                   │
├─────────────────────────────────────────┤
│ ✅ PIZZAS (Activa)                      │
│    8 productos | Rentabilidad: 64%     │
│    [Ver Productos] [Desactivar]         │
├─────────────────────────────────────────┤
│ 💡 EMPANADAS (Recomendada)              │
│    Inversión: $45,000                   │
│    Capital disponible: $52,000          │
│    [Ver Detalles] [Activar]             │
├─────────────────────────────────────────┤
│ ⏳ TARTAS (Próximamente)                │
│    Inversión: $78,000                   │
│    Capital disponible: $52,000          │
│    Faltan: $26,000                      │
│    [Ver Detalles]                       │
└─────────────────────────────────────────┘
```

### 2. ExpansionAdvisor.jsx (Nuevo)

**Recomendaciones Inteligentes:**
```
┌─────────────────────────────────────────┐
│ 🎯 Asesor de Expansión                  │
├─────────────────────────────────────────┤
│ Capital Disponible: $52,000             │
│ Rentabilidad Actual: 64%                │
│                                         │
│ 💡 RECOMENDACIÓN:                       │
│ ┌─────────────────────────────────────┐ │
│ │ ✅ Activar EMPANADAS ahora          │ │
│ │                                     │ │
│ │ Inversión: $45,000                  │ │
│ │ Te quedarían: $7,000 de respaldo    │ │
│ │                                     │ │
│ │ Proyección mensual:                 │ │
│ │ • Ventas estimadas: +$85,000        │ │
│ │ • Ganancia estimada: +$51,000       │ │
│ │ • ROI: 113% mensual                 │ │
│ │                                     │ │
│ │ [Ver Detalles] [Activar Empanadas]  │ │
│ └─────────────────────────────────────┘ │
└─────────────────────────────────────────┘
```

### 3. InvestmentCalculator.jsx (Nuevo)

**Calculadora Detallada:**
```
┌─────────────────────────────────────────┐
│ Calculadora de Inversión - EMPANADAS    │
├─────────────────────────────────────────┤
│ INVERSIÓN INICIAL EN INSUMOS:           │
│ ┌─────────────────────────────────────┐ │
│ │ Harina 000      25 kg    $10,000   │ │
│ │ Carne Picada    15 kg    $22,500   │ │
│ │ Cebolla         10 kg    $3,000    │ │
│ │ Aceitunas       5 kg     $7,500    │ │
│ │ Huevos          60 u     $2,000    │ │
│ │                                     │ │
│ │ TOTAL INSUMOS: $45,000              │ │
│ └─────────────────────────────────────┘ │
│                                         │
│ PROYECCIÓN DE VENTAS:                   │
│ • Capacidad producción: 200 empanadas   │
│ • Precio promedio: $500 c/u             │
│ • Ingresos potenciales: $100,000        │
│ • Costo producción: $49,000             │
│ • Ganancia estimada: $51,000            │
│                                         │
│ PUNTO DE EQUILIBRIO:                    │
│ Vender 98 empanadas para recuperar     │
│ inversión inicial                       │
│                                         │
│ [Volver] [Activar Categoría]            │
└─────────────────────────────────────────┘
```

---

## 🔧 Funciones Helper

### Archivo: `src/utils/expansionCalculations.js`

```javascript
// Calcular inversión inicial para una categoría
export const calcularInversionInicial = async (supabase, categoriaId) => {
  // Obtener productos de la categoría
  const { data: productos } = await supabase
    .from('productos')
    .select('id')
    .eq('categoria_id', categoriaId);
  
  // Obtener insumos necesarios para todos los productos
  const insumosNecesarios = new Map();
  
  for (const producto of productos) {
    const { data: receta } = await supabase
      .from('recetas')
      .select('insumo_id, cantidad, insumos(nombre, unidad, costo_unitario, stock_minimo)')
      .eq('producto_id', producto.id);
    
    receta.forEach(item => {
      const insumoId = item.insumo_id;
      const stockMinimo = item.insumos.stock_minimo;
      
      if (!insumosNecesarios.has(insumoId)) {
        insumosNecesarios.set(insumoId, {
          nombre: item.insumos.nombre,
          cantidad: stockMinimo,
          costo_unitario: item.insumos.costo_unitario,
          unidad: item.insumos.unidad
        });
      }
    });
  }
  
  // Calcular inversión total
  let inversionTotal = 0;
  const detalleInversion = [];
  
  insumosNecesarios.forEach(insumo => {
    const costo = insumo.cantidad * insumo.costo_unitario;
    inversionTotal += costo;
    detalleInversion.push({
      nombre: insumo.nombre,
      cantidad: insumo.cantidad,
      unidad: insumo.unidad,
      costo
    });
  });
  
  return {
    inversionTotal,
    detalleInversion
  };
};

// Generar recomendación de expansión
export const generarRecomendacion = async (supabase) => {
  // Obtener capital disponible
  const { data: finanzas } = await supabase
    .from('v_resumen_financiero_mes')
    .select('dinero_disponible')
    .single();
  
  const capitalDisponible = finanzas?.dinero_disponible || 0;
  
  // Obtener categorías inactivas
  const { data: categoriasInactivas } = await supabase
    .from('categorias')
    .select('*')
    .eq('activa', false)
    .order('orden');
  
  // Calcular inversión para cada categoría
  const recomendaciones = [];
  
  for (const categoria of categoriasInactivas) {
    const { inversionTotal } = await calcularInversionInicial(supabase, categoria.id);
    
    if (inversionTotal <= capitalDisponible * 0.85) { // Dejar 15% de respaldo
      recomendaciones.push({
        categoria: categoria.nombre,
        categoria_id: categoria.id,
        inversion: inversionTotal,
        respaldo: capitalDisponible - inversionTotal,
        recomendada: true,
        razon: 'Tienes capital suficiente y dejarías un buen respaldo'
      });
    } else {
      recomendaciones.push({
        categoria: categoria.nombre,
        categoria_id: categoria.id,
        inversion: inversionTotal,
        faltante: inversionTotal - capitalDisponible,
        recomendada: false,
        razon: `Te faltan $${(inversionTotal - capitalDisponible).toLocaleString()}`
      });
    }
  }
  
  return recomendaciones;
};

// Proyectar ventas de una categoría
export const proyectarVentas = async (supabase, categoriaId) => {
  const { data: productos } = await supabase
    .from('productos')
    .select('precio, costo_produccion')
    .eq('categoria_id', categoriaId);
  
  const precioPromedio = productos.reduce((sum, p) => sum + p.precio, 0) / productos.length;
  const costoPromedio = productos.reduce((sum, p) => sum + p.costo_produccion, 0) / productos.length;
  
  // Estimación conservadora: 100 unidades por mes
  const unidadesEstimadas = 100;
  
  return {
    unidadesEstimadas,
    precioPromedio,
    costoPromedio,
    ingresosEstimados: precioPromedio * unidadesEstimadas,
    costosEstimados: costoPromedio * unidadesEstimadas,
    gananciaEstimada: (precioPromedio - costoPromedio) * unidadesEstimadas
  };
};
```

---

## 🎨 Estilos y Colores

### Estados de Categorías

```css
/* Categoría Activa */
.categoria-activa {
  background: linear-gradient(135deg, #51cf66 0%, #2f9e44 100%);
  border-left: 4px solid #2f9e44;
}

/* Categoría Recomendada */
.categoria-recomendada {
  background: linear-gradient(135deg, #74c0fc 0%, #4c6ef5 100%);
  border-left: 4px solid #4c6ef5;
  animation: glow 2s ease-in-out infinite;
}

/* Categoría Próximamente */
.categoria-proximamente {
  background: linear-gradient(135deg, #ffd93d 0%, #f9a825 100%);
  border-left: 4px solid #f9a825;
  opacity: 0.7;
}

@keyframes glow {
  0%, 100% { box-shadow: 0 0 5px rgba(76, 110, 245, 0.5); }
  50% { box-shadow: 0 0 20px rgba(76, 110, 245, 0.8); }
}
```

---

## ✅ Criterios de Aceptación

Al finalizar Sprint 4, debe cumplirse:

1. ✅ Sistema muestra inversión necesaria por categoría
2. ✅ Recomendaciones se generan automáticamente
3. ✅ Validación de capital antes de activar
4. ✅ Catálogo público se actualiza al activar/desactivar
5. ✅ Proyecciones de ventas son realistas
6. ✅ Punto de equilibrio calculado correctamente
7. ✅ Alertas de oportunidades funcionando

---

## 📝 Notas Importantes

> [!IMPORTANT]
> La activación de una categoría debe ser un proceso guiado paso a paso, no un simple botón.

> [!TIP]
> Usar proyecciones conservadoras para no generar expectativas irreales.

> [!WARNING]
> Siempre dejar un respaldo mínimo del 15% del capital disponible al recomendar expansión.

---

## 🚀 Próximo Sprint

Una vez completado Sprint 4, continuar con [Sprint 5 - Reportes y Refinamiento](./SPRINT_5.md)
