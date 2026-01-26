# Plan de Rediseño Frontend: "Lo de Clau App"

Este documento detalla el plan de trabajo de 5 días para transformar el frontend público en una experiencia tipo App Móvil, manteniendo el panel administrativo intacto.

---

## Cronograma de Sprints (5 Días)

### DÍA 1: Estructura y Navegación
**Objetivo:** Tener el "esqueleto" de la aplicación funcionando. El usuario debe poder navegar por las solapas vacías.

#### Sprint 1.1: Design Tokens & Layout Config
- **Archivos:** `styles.css`, `tailwind.config.js`
- **Tarea:** Definir sombras, radios de borde (border-radius) estilo iOS/Android, y paleta de colores secundaria para contrastar con el fondo actual.

#### Sprint 1.2: App Shell Components
- **Nuevo Componente:** `src/layouts/AppLayout.jsx`
    - Contenedor principal con `max-width: 480px` (en desktop) y 100% en mobile, centrado.
    - Manejo del scroll independiente del body.
- **Nuevo Componente:** `src/components/ui/BottomTabNav.jsx`
    - Iconos: Home, Search, Heart (Favoritos), ShoppingBag (Pedidos).
    - Estado activo visualmente claro.
- **Nuevo Componente:** `src/components/ui/TopBar.jsx`
    - Logo a la izquierda/centro.
    - Botón de notificaciones/carrito a la derecha.

---

### DÍA 2: Página de Inicio (Home)
**Objetivo:** Que la primera pantalla que ve el usuario sea impactante y fiel al diseño.

#### Sprint 2.1: Hero Section
- **Componente:** `src/components/home/HeroCarousel.jsx`
- **Detalle:** Slider automático de banners. Soporte para imágenes con texto superpuesto o imágenes completas.

#### Sprint 2.2: Navegación por Categorías
- **Componente:** `src/components/home/CategoryPills.jsx`
- **Detalle:** Lista horizontal scrolleable de "píldoras" (Botones redondeados) para filtrar productos rápidamente.

---

### DÍA 3: Catálogo y Productos
**Objetivo:** Mostrar los productos de forma atractiva.

#### Sprint 3.1: Modern Product Card
- **Componente:** `src/components/product/ProductCardApp.jsx`
- **Diseño:** 
    - Imagen cuadrada o 4:3 superior.
    - Título truncado a 2 líneas.
    - Precio destacado.
    - Botón flotante "+" para agregar rápido.

#### Sprint 3.2: Grid Implementation
- **Archivo:** `src/pages/Home.jsx` (actualización)
- **Tarea:** Reemplazar el grid actual por uno ajustado al nuevo `ProductCardApp`. Asegurar espaciado correcto (gap) en móviles.

---

### DÍA 4: Flujos de Usuario (Carrito y Perfil)
**Objetivo:** Que el usuario pueda comprar y gestionar su cuenta.

#### Sprint 4.1: Cart Experience
- **Componente:** `src/components/cart/CartDrawer.jsx`
- **Tarea:** Rediseñar la vista del carrito actual para que parezca un "modal" que sube desde abajo (Bottom Sheet) o desliza desde el lateral.

#### Sprint 4.2: User Views
- **Páginas:** `/favorites`, `/profile`
- **Tarea:** Crear vistas simples y limpias para los productos guardados y las opciones de cuenta (incluyendo acceso al Admin si corresponde).

---

### DÍA 5: Pulido Visual (Polish)
**Objetivo:** Que se sienta "profesional".

#### Sprint 5.1: Animations
- Agregar `framer-motion` para transiciones suaves al cambiar de tab o abrir el carrito.
- Feedback visual al pulsar botones (Active state).

#### Sprint 5.2: Final QA
- Revisión de márgenes (Safe areas) en móviles.
- Pruebas de integración con el backend existente (Supabase).

---

## Checklist de Seguimiento

- [ ] **Día 1: Cimientos y Navegación**
    - [ ] Sprint 1.1: Configuración del Entorno (Variables CSS, Tailwind)
    - [ ] Sprint 1.2: App Shell (Layout, TopBar, BottomTabNav)

- [ ] **Día 2: Home Discovery**
    - [ ] Sprint 2.1: Hero Section (Carrusel)
    - [ ] Sprint 2.2: Category Pills (Filtros)

- [ ] **Día 3: Product Experience**
    - [ ] Sprint 3.1: Modern Product Card
    - [ ] Sprint 3.2: Grid Implementation

- [ ] **Día 4: User Flows**
    - [ ] Sprint 4.1: Cart Drawer
    - [ ] Sprint 4.2: Profile & Favorites

- [ ] **Día 5: Polish & QA**
    - [ ] Sprint 5.1: Animations & Micro-interactions
    - [ ] Sprint 5.2: Responsive QA & Backend Check
