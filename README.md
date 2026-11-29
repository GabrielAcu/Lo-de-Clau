# 🍕 Lo de Clau — Sistema de Gestión Integral y Tienda Online

Sistema web pensado para administrar una pizzería de forma **simple, visual y autónoma**, sin necesidad de conocimientos contables ni técnicos. Combina una **tienda pública con estética de app móvil** y un **panel administrativo + POS** para controlar ventas, gastos, dinero disponible, inventario, compras, categorías y reportes.

> **Cómo usar este README:** Este documento es la **hoja de ruta oficial para terminar el proyecto paso a paso** (avanzando de a poco en sesiones cortas). Los documentos dentro de `docs/` conservan la planificación histórica original, pero **este `README.md` refleja el alcance actual y definitivo**.

---

## ⚠️ Decisión Clave de Alcance: Sin Módulo de Recetas

Para hacer el sistema realmente práctico, mantenible y fácil de usar en el día a día, **el módulo de recetas se elimina por completo**:

- ❌ **Se elimina:** `RecipeManager`, `BaseRecipeManager`, las tablas `recetas` / `recetas_base`, el cálculo automático de costos por receta y el descuento automático de stock por ingrediente al vender.
- ✅ **Cómo funciona en su lugar:**
  - **Precios y costos:** Cada producto tiene un campo de **costo de producción manual/estimado** (`costo_produccion`). Se mantiene la calculadora de precio sugerido y la validación de margen mínimo (60%).
  - **Inventario:** Se controla por **stock actual vs. stock mínimo** con actualización manual y alertas visuales (`CRÍTICO` / `BAJO` / `OK`).
  - **Compras:** Al registrar una compra de insumo, se **suma automáticamente al stock** y se **registra el gasto** en finanzas.
  - **Expansión de categorías:** Se simplifica para trabajar con una inversión inicial estimada manual (sin depender de recetas).

---

## 🛠️ Stack Tecnológico

- **Frontend:** React 19 + Vite + React Router 7
- **Estilos y UI:** Tailwind CSS + CSS modular + Framer Motion + Lucide React
- **Gráficos:** Recharts
- **Base de Datos:** **Neon (PostgreSQL serverless)** — *(reemplaza a Supabase)*
- **Deploy / Backend API:** **Vercel** (Frontend + Vercel Serverless Functions conectadas a Neon)
- **PWA:** `vite-plugin-pwa`

> **Nota sobre la migración a Neon:** Supabase se descarta porque resultó ser un impedimento para avanzar. Todo el proyecto se migrará a **Neon (PostgreSQL)** con endpoints simples en **Vercel** (`/api/...`) y deploy directo en Vercel.

### Comandos rápidos

```bash
# Instalar dependencias
npm install

# Levantar entorno de desarrollo
npm run dev

# Compilar para producción
npm run build

# Revisar linter
npm run lint
```

---

## 📊 Estado Actual del Proyecto

Gran parte del código base ya está construido en `src/`:

- ✅ **Tienda pública (App Móvil):** `AppLayout`, `TopBar`, `BottomTabNav`, `HeroCarousel`, `CategoryPills`, `Home`, `CategoryPage`, `Cart`.
- ✅ **Punto de Venta (POS):** `POSPage` con vista adaptada a escritorio y móvil.
- ✅ **Panel Administrativo:** `AdminDashboard`, `FinancialDashboard`, `ExpenseManager`, `InventoryManager`, `PurchaseManager`, `CategoryManager`, `PricingCalculator`, `SalesManager`, `ExpansionAdvisor`, `InvestmentCalculator`, `ReportsManager`, `ExecutiveDashboard`.
- 🔧 **Pendiente principal:** Desacoplar y eliminar todo lo relacionado a **recetas**, **migrar la capa de datos y autenticación de Supabase a Neon (PostgreSQL) + Vercel**, depurar archivos viejos/de prueba y pulir detalles para dejarlo listo para producción.

---

## 🗺️ Hoja de Ruta para Terminar el Proyecto (Paso a Paso)

La idea es completar **una etapa (o parte de una etapa) por sesión**, probando que todo siga funcionando antes de pasar a la siguiente.

---

### 🧹 Etapa 1: Eliminar Recetas y Limpiar el Código ✅ *(Completada)*
**Objetivo:** Sacar toda la complejidad de recetas sin romper ninguna pantalla.

- [x] Eliminar componentes de recetas:
  - `src/components/admin/RecipeManager.jsx` y `RecipeManager.css`
  - `src/components/admin/BaseRecipeManager.jsx` y `BaseRecipeManager.css`
- [x] Limpiar navegación y panel principal:
  - Quitar accesos a recetas en `src/components/AdminSidebar.jsx`
  - Quitar imports, estados (`baseRecipes`, `receta_base_id`) y vistas de recetas en `src/pages/AdminDashboard.jsx`
- [x] Adaptar componentes que dependían de recetas:
  - `src/components/admin/PricingCalculator.jsx`: permitir cargar/editar `costo_produccion` directamente en el producto y calcular precio sugerido + margen mínimo (60%).
  - `src/components/admin/PurchaseManager.jsx`: quitar cualquier referencia a recetas.
  - `src/utils/inventoryCalculations.js`: eliminar `calcularStockNecesario` (dependiente de recetas) y conservar alertas de stock bajo + lista de compras sugerida.
  - `src/utils/expansionCalculations.js`: reemplazar el cálculo de inversión basado en recetas por un estimado simple o configurable por categoría.
- [x] Limpiar SQL base (para crear luego en Neon):
  - Eliminar `docs/load_recipes.sql`.
  - *(El esquema limpio para Neon sin tablas de recetas se creará en Etapa 2.)*

---

### 🗄️ Etapa 2: Migración de Supabase a Neon (PostgreSQL) + Vercel ✅ *(Completada)*
**Objetivo:** Reemplazar Supabase por **Neon** + **Vercel Serverless Functions (`/api/...`)** y dejar el deploy andando en Vercel.

- [x] Crear esquema SQL limpio para Neon (sin recetas ni Supabase): `database/neon_schema.sql`.
- [x] Preparar configuración base de Vercel (`vercel.json`) y variables de entorno (`.env.example`).
- [x] Crear proyecto y base de datos en **Neon** y ejecutar `database/neon_schema.sql`.
- [x] Instalar `@neondatabase/serverless` y crear API backend liviana en `api/` (`_db.js`, `_auth.js`, `health.js`, `auth.js`, `db.js`).
- [x] Reemplazar Supabase en `src/lib/supabase.js` y `src/context/AuthContext.jsx` por nuestro cliente contra `/api/db` y `/api/auth`.
- [x] Quitar la dependencia `@supabase/supabase-js` de `package.json`.
- [x] Configurar `DATABASE_URL` y `JWT_SECRET` en **Vercel**, hacer deploy y verificar `/api/health` (`"ok": true`).

---

### 💰 Etapa 3: Punto de Venta (POS) y Control Financiero ✅ *(Código listo — probar en Vercel)*
**Objetivo:** Garantizar que cada venta y gasto se refleje correctamente en el "Dinero Disponible".

- [x] Corregir consultas de productos activos en `src/pages/POSPage.jsx` y `SalesManager.jsx` para Neon (sin `categorias!inner` de Supabase).
- [x] Normalizar columnas numéricas (`DECIMAL`) en `api/db.js` para evitar errores de `.toFixed()` o sumas de texto en PostgreSQL.
- [x] Reemplazar datos simulados (`Math.random()`) por histórico real de últimos 6 meses en `src/utils/financialCalculations.js` y optimizar `FinancialDashboard.jsx`.
- [x] Revisar `ExpenseManager.jsx` (registro de gastos por categoría y listado).
- [x] Eliminar archivos de respaldo obsoletos: `src/pages/POSPage.jsx.bak` y `src/pages/POSPage.css.bak`.
- [ ] Probar en producción (`/pos`, Finanzas y Gastos) haciendo una venta y un gasto de prueba.

---

### 📦 Etapa 4: Inventario, Compras y Categorías (Flujo Simplificado) ✅ *(Código listo — probar en Vercel)*
**Objetivo:** Que la gestión diaria de insumos y categorías sea rápida y sin fricción.

- [x] Simplificar `InventoryManager.jsx` para trabajar directo con `insumos.unidad` en Neon (sin las tablas viejas `unidades_medida` / `conversiones_unidades` ni `UnitSelector`), agregando campo de **Stock Mínimo** al alta de ingredientes.
- [x] Corregir `CategoryManager.jsx` para contar productos y ventas del mes sin `count: 'exact'` ni `productos!inner` de Supabase.
- [x] Verificar `PurchaseManager.jsx` (suma stock al insumo, actualiza costo unitario y registra gasto automáticamente).
- [ ] Probar en producción: agregar/ajustar un insumo, registrar una compra y activar/desactivar una categoría.

---

### 📱 Etapa 5: Tienda Pública (Experiencia App Móvil) ✅ *(Completada)*
**Objetivo:** Dejar la tienda lista para que los clientes puedan ver productos y hacer pedidos sin problemas.

- [x] Verificar `Home.jsx`, `HeroCarousel.jsx`, `CategoryPills.jsx`, `ProductGrid.jsx` y `CategoryPage.jsx` (filtran y muestran solo categorías activas desde Neon).
- [x] Corregir `Cart.jsx` para guardar pedidos de la web en `ventas` y `detalle_ventas` (visible al instante en el panel Admin) y abrir WhatsApp.
- [x] Corregir `BottomTabNav.jsx` para eliminar rutas rotas (`/menu`, `/favorites`, `/cart`): ahora **Inicio**, **Menú** (scroll al catálogo), **Carrito** (abre el drawer con badge en vivo) y **Ingresar / Panel** funcionan todos.
- [ ] Revisión visual final en celular real tras el deploy en Vercel.

---

### 📈 Etapa 6: Reportes, Limpieza Final y Puesta en Producción ✅ *(Completada)*
**Objetivo:** Pulir el proyecto, asegurar que compile limpio y dejarlo listo para usar.

- [x] Auditar y corregir `ReportsManager.jsx`, `reportCalculations.js` (top productos leyendo `detalles.items` reales y rentabilidad usando `costo_produccion`) y `ExecutiveDashboard.jsx` (pedidos reales del mes y unidad correcta en alertas de stock).
- [x] Eliminar la ruta pública `/seed-db` y `src/pages/SeederPage.jsx` por seguridad en producción.
- [x] Quitar scripts y carpetas temporales/sobrantes (`Burger City/`, `check_css.py`, `previos.md`, `test-supabase.js`, `seed.js`, `supabase_schema.sql`, `init_auth.sql`, `UnitSelector` y 35+ MB de multimedia sin uso en `public/img/`).
- [x] Verificar `npm run build` limpio sin errores.
- [x] Deploy activo en **Vercel** conectado a **Neon PostgreSQL** (`DATABASE_URL` + `JWT_SECRET`, `/api/health` verificado).
- [ ] Prueba final de punta a punta con la clienta y entrega.

---

## 📚 Documentación Histórica (`docs/`)

La carpeta `docs/` contiene la documentación original por sprints. Úsala solo como referencia de diseño/negocio (ignorando todo lo referido a recetas y a Supabase):

- [docs/PLAN_GENERAL.md](./docs/PLAN_GENERAL.md) — Visión y principios de simplicidad del negocio.
- [docs/PLAN_REDISEÑO_FRONTEND.md](./docs/PLAN_REDISEÑO_FRONTEND.md) — Plan del frontend estilo app móvil.
- [docs/DATABASE_SETUP_GUIDE.md](./docs/DATABASE_SETUP_GUIDE.md) y [docs/database_setup.sql](./docs/database_setup.sql) — Estructura SQL original de referencia (a migrar limpia a Neon).
- [docs/SPRINT_1.md](./docs/SPRINT_1.md) a [docs/SPRINT_5.md](./docs/SPRINT_5.md) — Detalle histórico de los 5 sprints.
