# Sprint 2 - Control Financiero

**Duración:** Semana 2  
**Objetivo:** Implementar dashboard financiero y sistema de registro de gastos para que la clienta sepa exactamente cuánto dinero puede gastar.

---

## 📋 Checklist de Tareas

### Parte 1: Dashboard Financiero

- [ ] Crear componente `FinancialDashboard.jsx`
- [ ] Implementar tarjeta "Dinero Disponible"
- [ ] Implementar tarjeta "Ventas del Mes"
- [ ] Implementar tarjeta "Gastos del Mes"
- [ ] Implementar tarjeta "Rentabilidad"
- [ ] Crear indicadores visuales (verde/amarillo/rojo)
- [ ] Agregar gráfico de línea: Ingresos vs Gastos
- [ ] Agregar gráfico de torta: Distribución de gastos

### Parte 2: Gestor de Gastos

- [ ] Crear componente `ExpenseManager.jsx`
- [ ] Implementar formulario de registro de gastos
- [ ] Crear selector de categorías predefinidas
- [ ] Implementar subida de foto de comprobante
- [ ] Crear lista cronológica de gastos
- [ ] Implementar filtros por categoría y fecha
- [ ] Mostrar totales del día/mes
- [ ] Agregar comparativa con mes anterior

### Parte 3: Componentes Compartidos

- [ ] Crear `StatCard.jsx` (tarjeta de estadística reutilizable)
- [ ] Crear `AlertCard.jsx` (tarjeta de alerta reutilizable)
- [ ] Crear `SimpleChart.jsx` (wrapper para gráficos)

### Parte 4: Integración

- [ ] Conectar dashboard con datos reales de Supabase
- [ ] Implementar cálculo de "Dinero Disponible"
- [ ] Crear funciones helper para cálculos financieros
- [ ] Agregar ruta en panel admin

### Parte 5: Testing

- [ ] Registrar gastos de prueba
- [ ] Verificar cálculos de dinero disponible
- [ ] Probar indicadores visuales de rentabilidad
- [ ] Verificar gráficos con datos reales

---

## 💻 Componentes a Crear

### 1. FinancialDashboard.jsx

**Ubicación:** `src/components/admin/FinancialDashboard.jsx`

**Estructura Visual:**
```
┌─────────────────────────────────────────────────┐
│  💰 DINERO DISPONIBLE PARA GASTAR               │
│  $45,000                                        │
│  (Ventas del mes - Gastos del mes)             │
└─────────────────────────────────────────────────┘

┌──────────────────────┐  ┌──────────────────────┐
│  📈 Ventas del Mes   │  │  📉 Gastos del Mes   │
│  $120,000            │  │  $75,000             │
└──────────────────────┘  └──────────────────────┘

┌─────────────────────────────────────────────────┐
│  📊 RENTABILIDAD DEL MES                        │
│  37.5% de ganancia                              │
│  ✅ Estás ganando bien                          │
└─────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────┐
│  📈 Ingresos vs Gastos (últimos 6 meses)       │
│  [Gráfico de línea]                            │
└─────────────────────────────────────────────────┘

┌─────────────────────────────────────────────────┐
│  🥧 Distribución de Gastos                     │
│  [Gráfico de torta]                            │
└─────────────────────────────────────────────────┘
```

**Funciones principales:**
```javascript
// Calcular dinero disponible
const calcularDineroDisponible = (ventas, gastos) => {
  return ventas - gastos;
};

// Calcular rentabilidad
const calcularRentabilidad = (ventas, gastos) => {
  if (ventas === 0) return 0;
  return ((ventas - gastos) / ventas) * 100;
};

// Determinar color del indicador
const getColorRentabilidad = (rentabilidad) => {
  if (rentabilidad > 30) return 'green';
  if (rentabilidad > 15) return 'yellow';
  return 'red';
};
```

### 2. ExpenseManager.jsx

**Ubicación:** `src/components/admin/ExpenseManager.jsx`

**Categorías de Gastos:**
- 🌾 Insumos
- 💡 Servicios (luz, gas, agua)
- 🏠 Alquiler
- 📦 Packaging
- 🛵 Delivery
- 👥 Personal
- 🔧 Otros

**Formulario de Registro:**
```
┌─────────────────────────────────────────┐
│ Registrar Gasto                         │
├─────────────────────────────────────────┤
│ Categoría: [🌾 Insumos ▼]              │
│                                         │
│ Descripción:                            │
│ [Harina 000 - 25kg___________________] │
│                                         │
│ Monto: [$________10,000______________] │
│                                         │
│ Fecha: [15/01/2026]                    │
│                                         │
│ Proveedor (opcional):                   │
│ [Molino San José____________________]  │
│                                         │
│ Comprobante:                            │
│ [📷 Subir foto] [ticket.jpg]           │
│                                         │
│ [Cancelar] [Guardar Gasto]             │
└─────────────────────────────────────────┘
```

**Lista de Gastos:**
```
┌─────────────────────────────────────────┐
│ Gastos del Mes                          │
│ Total: $75,000                          │
├─────────────────────────────────────────┤
│ Filtros: [Categoría ▼] [Fecha ▼]       │
├─────────────────────────────────────────┤
│ 15/01 - 🌾 Harina 000 - 25kg           │
│         $10,000                         │
│         Molino San José                 │
├─────────────────────────────────────────┤
│ 14/01 - 💡 Luz                         │
│         $8,500                          │
│         Edenor                          │
├─────────────────────────────────────────┤
│ 13/01 - 🌾 Muzzarella - 10kg           │
│         $15,000                         │
│         La Serenísima                   │
└─────────────────────────────────────────┘
```

### 3. StatCard.jsx (Componente Reutilizable)

**Ubicación:** `src/components/admin/shared/StatCard.jsx`

**Props:**
```javascript
{
  icon: '💰',
  title: 'Dinero Disponible',
  value: '$45,000',
  subtitle: '(Ventas - Gastos)',
  color: 'green', // green, yellow, red, blue
  size: 'large' // small, medium, large
}
```

### 4. SimpleChart.jsx

**Ubicación:** `src/components/admin/shared/SimpleChart.jsx`

**Tipos de gráficos:**
- `line`: Gráfico de línea (ingresos vs gastos)
- `pie`: Gráfico de torta (distribución de gastos)
- `bar`: Gráfico de barras (comparativas)

**Librería sugerida:** Recharts (simple y liviana)

---

## 🔧 Funciones Helper

### Archivo: `src/utils/financialCalculations.js`

```javascript
// Obtener ventas del mes actual
export const getVentasMesActual = async (supabase) => {
  const inicioMes = new Date();
  inicioMes.setDate(1);
  inicioMes.setHours(0, 0, 0, 0);
  
  const { data, error } = await supabase
    .from('ventas')
    .select('total')
    .gte('fecha', inicioMes.toISOString());
  
  if (error) return 0;
  return data.reduce((sum, venta) => sum + parseFloat(venta.total), 0);
};

// Obtener gastos del mes actual
export const getGastosMesActual = async (supabase) => {
  const inicioMes = new Date();
  inicioMes.setDate(1);
  
  const { data, error } = await supabase
    .from('gastos')
    .select('monto')
    .gte('fecha', inicioMes.toISOString().split('T')[0]);
  
  if (error) return 0;
  return data.reduce((sum, gasto) => sum + parseFloat(gasto.monto), 0);
};

// Calcular dinero disponible
export const getDineroDisponible = async (supabase) => {
  const ventas = await getVentasMesActual(supabase);
  const gastos = await getGastosMesActual(supabase);
  return ventas - gastos;
};

// Calcular rentabilidad
export const getRentabilidad = async (supabase) => {
  const ventas = await getVentasMesActual(supabase);
  const gastos = await getGastosMesActual(supabase);
  
  if (ventas === 0) return 0;
  return ((ventas - gastos) / ventas) * 100;
};

// Obtener distribución de gastos por categoría
export const getDistribucionGastos = async (supabase) => {
  const inicioMes = new Date();
  inicioMes.setDate(1);
  
  const { data, error } = await supabase
    .from('gastos')
    .select('categoria, monto')
    .gte('fecha', inicioMes.toISOString().split('T')[0]);
  
  if (error) return [];
  
  const distribucion = {};
  data.forEach(gasto => {
    if (!distribucion[gasto.categoria]) {
      distribucion[gasto.categoria] = 0;
    }
    distribucion[gasto.categoria] += parseFloat(gasto.monto);
  });
  
  return Object.entries(distribucion).map(([categoria, monto]) => ({
    categoria,
    monto
  }));
};
```

---

## 🎨 Estilos y Colores

### Indicadores de Rentabilidad

```css
/* Verde - Rentabilidad > 30% */
.rentabilidad-excelente {
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

/* Amarillo - Rentabilidad 15-30% */
.rentabilidad-aceptable {
  background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
  color: white;
}

/* Rojo - Rentabilidad < 15% */
.rentabilidad-baja {
  background: linear-gradient(135deg, #fa709a 0%, #fee140 100%);
  color: white;
}
```

---

## ✅ Criterios de Aceptación

Al finalizar Sprint 2, debe cumplirse:

1. ✅ Dashboard muestra "Dinero Disponible" calculado correctamente
2. ✅ Se pueden registrar gastos con todas las categorías
3. ✅ Indicadores visuales funcionan (verde/amarillo/rojo)
4. ✅ Gráficos muestran datos reales de últimos 6 meses
5. ✅ Filtros de gastos funcionan correctamente
6. ✅ Subida de comprobantes funcional
7. ✅ Comparativa con mes anterior visible

---

## 📝 Notas Importantes

> [!IMPORTANT]
> La tarjeta "Dinero Disponible" debe ser la MÁS GRANDE y VISIBLE. Es la información más crítica para la clienta.

> [!TIP]
> Usar emojis en las categorías de gastos para facilitar identificación visual rápida.

> [!WARNING]
> Los cálculos deben ser en tiempo real. Cada vez que se registra un gasto, el dashboard debe actualizarse automáticamente.

---

## 🚀 Próximo Sprint

Una vez completado Sprint 2, continuar con [Sprint 3 - Inventario y Compras](./SPRINT_3.md)
