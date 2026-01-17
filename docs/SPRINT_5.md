# Sprint 5 - Reportes y Refinamiento

**Duración:** Semana 5  
**Objetivo:** Implementar sistema de reportes completo, pulir la experiencia de usuario y preparar el sistema para producción con testing exhaustivo.

---

## 📋 Checklist de Tareas

### Parte 1: Sistema de Reportes

- [ ] Crear componente `ReportsManager.jsx`
- [ ] Implementar reporte de rentabilidad por producto
- [ ] Crear reporte mensual de gestión
- [ ] Implementar proyección de flujo de caja
- [ ] Agregar comparativas mes a mes
- [ ] Exportar reportes a PDF

### Parte 2: Dashboard Ejecutivo

- [ ] Crear vista `ExecutiveDashboard.jsx`
- [ ] Mostrar KPIs principales
- [ ] Implementar gráficos de tendencias
- [ ] Agregar alertas y recomendaciones
- [ ] Resumen de estado del negocio

### Parte 3: Mejoras de UX

- [ ] Agregar tooltips explicativos
- [ ] Implementar confirmaciones claras
- [ ] Mejorar mensajes de error
- [ ] Optimizar flujos de trabajo
- [ ] Agregar atajos de teclado

### Parte 4: Optimización y Performance

- [ ] Optimizar consultas a Supabase
- [ ] Implementar caché de datos
- [ ] Mejorar tiempos de carga
- [ ] Optimizar imágenes y assets
- [ ] Implementar lazy loading

### Parte 5: Testing y Documentación

- [ ] Testing exhaustivo con la clienta
- [ ] Crear manual de usuario
- [ ] Documentar flujos principales
- [ ] Preparar video tutoriales
- [ ] Configurar backup automático

---

## 💻 Componentes a Crear

### 1. ReportsManager.jsx

**Vista Principal:**
```
┌─────────────────────────────────────────┐
│ 📊 Centro de Reportes                   │
├─────────────────────────────────────────┤
│ [Rentabilidad] [Mensual] [Proyección]   │
│                                         │
│ REPORTE MENSUAL - Enero 2026            │
│ ┌─────────────────────────────────────┐ │
│ │ 💰 RESUMEN FINANCIERO               │ │
│ │ Ventas: $324,000                    │ │
│ │ Gastos: $187,500                    │ │
│ │ Ganancia: $136,500                  │ │
│ │ Rentabilidad: 42.1%                 │ │
│ │                                     │ │
│ │ 📈 TOP 3 PRODUCTOS                  │ │
│ │ 1. Pizza Muzzarella  $89,000        │ │
│ │ 2. Pizza Especial    $67,000        │ │
│ │ 3. Empanada Carne    $45,000        │ │
│ │                                     │ │
│ │ 💡 RECOMENDACIONES                  │ │
│ │ • Aumentar stock de muzzarella      │ │
│ │ • Considerar promoción en tartas    │ │
│ │ • Excelente mes, mantener ritmo     │ │
│ │                                     │ │
│ │ [Descargar PDF] [Compartir]         │ │
│ └─────────────────────────────────────┘ │
└─────────────────────────────────────────┘
```

### 2. ExecutiveDashboard.jsx

**Dashboard Ejecutivo:**
```
┌─────────────────────────────────────────┐
│ 🎯 Vista Ejecutiva                      │
├─────────────────────────────────────────┤
│ ┌──────────┐ ┌──────────┐ ┌──────────┐ │
│ │ Ventas   │ │ Ganancia │ │ Margen   │ │
│ │ $324K    │ │ $136K    │ │ 42.1%    │ │
│ │ +15% ↗   │ │ +18% ↗   │ │ +2.3% ↗  │ │
│ └──────────┘ └──────────┘ └──────────┘ │
│                                         │
│ 📊 TENDENCIA DE VENTAS (6 meses)        │
│ [Gráfico de línea]                      │
│                                         │
│ 🚨 ALERTAS ACTIVAS                      │
│ • ⚠️ Stock bajo: Harina 000             │
│ • 💡 Oportunidad: Activar Tartas        │
│                                         │
│ 🎯 OBJETIVOS DEL MES                    │
│ • Ventas: $350K (92% alcanzado)         │
│ • Rentabilidad: 40% (✅ superado)       │
└─────────────────────────────────────────┘
```

### 3. ProductProfitability.jsx

**Rentabilidad por Producto:**
```
┌─────────────────────────────────────────┐
│ Rentabilidad por Producto               │
├─────────────────────────────────────────┤
│ Pizza Muzzarella                        │
│ Ventas: 156 unidades | $89,000          │
│ Costo: $48,360 | Ganancia: $40,640      │
│ Margen: 45.6% ████████░░ 🟢            │
├─────────────────────────────────────────┤
│ Pizza Especial                          │
│ Ventas: 98 unidades | $67,000           │
│ Costo: $35,280 | Ganancia: $31,720      │
│ Margen: 47.3% █████████░ 🟢            │
├─────────────────────────────────────────┤
│ Empanada Carne                          │
│ Ventas: 234 unidades | $45,000          │
│ Costo: $28,080 | Ganancia: $16,920      │
│ Margen: 37.6% ███████░░░ 🟡            │
└─────────────────────────────────────────┘
```

---

## 🔧 Funciones Helper

### Archivo: `src/utils/reportCalculations.js`

```javascript
// Generar reporte mensual completo
export const generarReporteMensual = async (supabase, mes, año) => {
  const inicioMes = new Date(año, mes - 1, 1);
  const finMes = new Date(año, mes, 0);
  
  // Obtener ventas del mes
  const { data: ventas } = await supabase
    .from('ventas')
    .select('total, detalles')
    .gte('fecha', inicioMes.toISOString())
    .lte('fecha', finMes.toISOString());
  
  // Obtener gastos del mes
  const { data: gastos } = await supabase
    .from('gastos')
    .select('monto, categoria')
    .gte('fecha', inicioMes.toISOString().split('T')[0])
    .lte('fecha', finMes.toISOString().split('T')[0]);
  
  const totalVentas = ventas.reduce((sum, v) => sum + v.total, 0);
  const totalGastos = gastos.reduce((sum, g) => sum + g.monto, 0);
  const ganancia = totalVentas - totalGastos;
  const rentabilidad = (ganancia / totalVentas) * 100;
  
  // Calcular top productos
  const productosVendidos = {};
  ventas.forEach(venta => {
    venta.detalles?.items?.forEach(item => {
      if (!productosVendidos[item.nombre]) {
        productosVendidos[item.nombre] = { cantidad: 0, total: 0 };
      }
      productosVendidos[item.nombre].cantidad += item.cantidad;
      productosVendidos[item.nombre].total += item.precio * item.cantidad;
    });
  });
  
  const topProductos = Object.entries(productosVendidos)
    .map(([nombre, data]) => ({ nombre, ...data }))
    .sort((a, b) => b.total - a.total)
    .slice(0, 3);
  
  return {
    periodo: `${mes}/${año}`,
    totalVentas,
    totalGastos,
    ganancia,
    rentabilidad,
    topProductos,
    distribucionGastos: calcularDistribucionGastos(gastos)
  };
};

// Calcular rentabilidad por producto
export const calcularRentabilidadProductos = async (supabase, mes, año) => {
  const inicioMes = new Date(año, mes - 1, 1);
  const finMes = new Date(año, mes, 0);
  
  const { data: ventas } = await supabase
    .from('detalle_ventas')
    .select('producto_id, cantidad, precio_unitario, subtotal, productos(nombre, costo_produccion)')
    .gte('created_at', inicioMes.toISOString())
    .lte('created_at', finMes.toISOString());
  
  const rentabilidad = {};
  
  ventas.forEach(detalle => {
    const productoNombre = detalle.productos.nombre;
    const costoUnitario = detalle.productos.costo_produccion;
    const gananciaUnitaria = detalle.precio_unitario - costoUnitario;
    
    if (!rentabilidad[productoNombre]) {
      rentabilidad[productoNombre] = {
        unidadesVendidas: 0,
        totalVentas: 0,
        totalCostos: 0,
        ganancia: 0,
        margen: 0
      };
    }
    
    rentabilidad[productoNombre].unidadesVendidas += detalle.cantidad;
    rentabilidad[productoNombre].totalVentas += detalle.subtotal;
    rentabilidad[productoNombre].totalCostos += costoUnitario * detalle.cantidad;
    rentabilidad[productoNombre].ganancia += gananciaUnitaria * detalle.cantidad;
  });
  
  // Calcular margen
  Object.keys(rentabilidad).forEach(producto => {
    const data = rentabilidad[producto];
    data.margen = (data.ganancia / data.totalVentas) * 100;
  });
  
  return Object.entries(rentabilidad)
    .map(([nombre, data]) => ({ nombre, ...data }))
    .sort((a, b) => b.ganancia - a.ganancia);
};

// Proyectar flujo de caja
export const proyectarFlujoCaja = async (supabase, mesesAdelante = 3) => {
  // Obtener promedio de ventas y gastos de últimos 3 meses
  const { data: historico } = await supabase
    .from('ventas')
    .select('total, fecha')
    .gte('fecha', new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString());
  
  const promedioVentas = historico.reduce((sum, v) => sum + v.total, 0) / 3;
  
  const { data: gastosHistorico } = await supabase
    .from('gastos')
    .select('monto')
    .gte('fecha', new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]);
  
  const promedioGastos = gastosHistorico.reduce((sum, g) => sum + g.monto, 0) / 3;
  
  // Proyectar
  const proyeccion = [];
  let saldoAcumulado = await getDineroDisponible(supabase);
  
  for (let i = 1; i <= mesesAdelante; i++) {
    const fecha = new Date();
    fecha.setMonth(fecha.getMonth() + i);
    
    saldoAcumulado += (promedioVentas - promedioGastos);
    
    proyeccion.push({
      mes: fecha.toLocaleDateString('es-AR', { month: 'long', year: 'numeric' }),
      ventasEstimadas: promedioVentas,
      gastosEstimados: promedioGastos,
      saldoProyectado: saldoAcumulado
    });
  }
  
  return proyeccion;
};
```

---

## 🎨 Mejoras de UX

### Tooltips Explicativos

```jsx
<Tooltip content="Este es el dinero que puedes gastar sin afectar tu operación">
  <span>Dinero Disponible</span>
</Tooltip>
```

### Confirmaciones Claras

```jsx
const confirmarActivacion = () => {
  return confirm(
    `¿Activar categoría EMPANADAS?\n\n` +
    `Inversión necesaria: $45,000\n` +
    `Te quedarán: $7,000 de respaldo\n\n` +
    `¿Estás segura?`
  );
};
```

### Mensajes de Éxito

```jsx
toast.success('✅ Gasto registrado correctamente. Tu dinero disponible se actualizó.');
```

---

## ✅ Criterios de Aceptación

Al finalizar Sprint 5, debe cumplirse:

1. ✅ Reportes mensuales generados automáticamente
2. ✅ Rentabilidad por producto calculada correctamente
3. ✅ Proyecciones de flujo de caja realistas
4. ✅ Dashboard ejecutivo muestra KPIs principales
5. ✅ Exportación a PDF funcionando
6. ✅ UX pulida y tooltips implementados
7. ✅ Manual de usuario completo
8. ✅ Testing con la clienta exitoso

---

## 📝 Notas Importantes

> [!IMPORTANT]
> Los reportes deben ser comprensibles sin conocimientos contables. Usar lenguaje simple y visual.

> [!TIP]
> Incluir recomendaciones accionables en cada reporte, no solo números.

> [!WARNING]
> Las proyecciones deben ser conservadoras para no generar expectativas irreales.

---

## 🎉 Finalización del Proyecto

Una vez completado Sprint 5, el sistema estará listo para producción. Realizar:
- Backup completo de la base de datos
- Capacitación final con la clienta
- Configurar monitoreo y alertas
- Planificar mantenimiento mensual
