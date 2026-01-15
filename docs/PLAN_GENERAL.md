# Plan de Implementación: Sistema de Gestión Integral para Pizzería

## Contexto del Proyecto

La clienta tuvo un local de pizzas exitoso que cerró tras el fallecimiento de su esposo, quien manejaba toda la administración financiera y operativa del negocio. El objetivo es crear un sistema que **reemplace las funciones administrativas** que él realizaba, permitiéndole a ella:

- Saber exactamente cuánto dinero puede gastar de las ventas
- Controlar gastos operativos (compra de insumos)
- Recibir alertas cuando necesite comprar ingredientes
- Entender su rentabilidad de forma simple y clara
- Tomar decisiones informadas sobre el negocio

> [!IMPORTANT]
> Este no es solo un sistema de ventas, es un **asistente de gestión empresarial** que debe ser extremadamente simple, visual y guiar a la clienta paso a paso en la administración de su negocio.

---

## Resumen de Fases

### 🎯 Fase 1: Sistema de Precios Inteligente
- Calculadora automática de costos basada en recetas
- Validación de margen mínimo 60%
- Alertas cuando suben costos de insumos

### 📊 Fase 2: Gestión de Categorías Progresiva
- Activar/desactivar categorías según capital disponible
- Comenzar solo con Pizzas
- Recomendaciones inteligentes de expansión

### 🏪 Fase 3: Simplificación del Catálogo Público
- Mostrar solo categorías activas
- Mantener código para futuras categorías

### 💰 Fase 4: Sistema de Gestión Financiera
- Dashboard con "Dinero Disponible"
- Registro de gastos operativos
- Indicadores visuales de rentabilidad

### 📦 Fase 5: Sistema de Inventario de Insumos
- Control de stock automático
- Alertas de reposición
- Descuento automático al vender

### 🛒 Fase 6: Módulo de Compras y Reposición
- Lista de compras sugerida
- Registro de compras vinculado a inventario y gastos
- Actualización automática de costos

### 📈 Fase 7: Reportes y Análisis
- Rentabilidad por producto
- Reporte mensual de gestión
- Proyección de flujo de caja

---

## Cronograma de Implementación

### Sprint 1 (Semana 1) - FUNDAMENTOS CRÍTICOS
- Sistema de Precios Inteligente
- Gestión de Categorías
- Base de Datos completa

### Sprint 2 (Semana 2) - CONTROL FINANCIERO
- ExpenseManager
- FinancialDashboard
- Gráficos básicos

### Sprint 3 (Semana 3) - INVENTARIO Y COMPRAS
- InventoryManager
- Sistema de recetas
- PurchaseManager
- Alertas automáticas

### Sprint 4 (Semana 4) - EXPANSIÓN INTELIGENTE
- CategoryManager completo
- Recomendaciones de expansión
- Cálculo de inversión inicial

### Sprint 5 (Semana 5) - REPORTES Y REFINAMIENTO
- ReportsManager
- Pulido de UI/UX
- Testing con la clienta

---

## Principios de Diseño

> [!CAUTION]
> **Simplicidad ante todo**: Cada pantalla debe ser tan simple que la clienta pueda usarla sin manual ni capacitación extensa.

1. **Un objetivo por pantalla**: No sobrecargar con información
2. **Confirmaciones claras**: "¿Gastaste $10,000 en harina?"
3. **Lenguaje simple**: Evitar términos técnicos o contables
4. **Guías contextuales**: Tooltips que expliquen cada campo
5. **Valores por defecto inteligentes**: Minimizar decisiones
6. **Usar íconos y colores**: Facilitan la comprensión visual
7. **Feedback inmediato**: Cada acción muestra qué sucedió

---

## Documentación Detallada

Para ver los detalles completos de cada fase, consulta:
- [Sprint 1 - Fundamentos](./SPRINT_1.md)
- [Sprint 2 - Control Financiero](./SPRINT_2.md)
- [Sprint 3 - Inventario](./SPRINT_3.md)
- [Sprint 4 - Expansión](./SPRINT_4.md)
- [Sprint 5 - Reportes](./SPRINT_5.md)
- [Arquitectura Técnica](./ARQUITECTURA.md)
