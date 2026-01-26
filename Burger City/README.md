# 🍔 Burger City - Documentación del Proyecto

## 🎯 Objetivo del Proyecto

Desarrollar una plataforma Web App "Mobile First" para **Burger City**, enfocada en la gestión eficiente de pedidos de hamburguesas, con opciones avanzadas de delivery/retiro y una experiencia de usuario optimizada. El sistema hereda la robustez administrativa de "Lo de Clau" pero adapta el frontend a las necesidades específicas del negocio.

---

## 📜 Especificaciones Funcionales (Basado en requerimientos)

### 1. Experiencia de Usuario (Frontend)
- **Login Simplificado:** Acceso únicamente con Email + Código de verificación.
- **Navegación:** Navbar minimalista (Inicio, Login) con indicador de estado (Abierto/Cerrado) y Modal de "Más Info" (Horarios/Dirección).
- **Catálogo:** 
  - 5 Secciones: Menú Mediodía, Hamburguesas, Acompañamientos, Bebidas, Hamburguesas sin papas.
  - Sin barra de búsqueda.
  - Productos con precio actual y precio tachado (ofertas).
- **Carrito:** 
  - Panel lateral permanente (Desktop) o desplegable.
  - Input para cupones de descuento.
  - Validación de Login obligatorio antes de confirmar pedido.

### 2. Gestión de Pedidos
- **Modalidades:** Entrega a Domicilio (Delivery) o Retiro en Local.
- **Delivery Inteligente:**
  - Integración con Google Maps.
  - Validación de radio de entrega permitido.
  - Solicitud de dirección exacta.
- **Programación de Pedidos:**
  - Solo permite programar dentro de la semana en curso (7 días).
  - Selección de horarios basada en turnos operativos.

### 3. Lógica de Negocio Específica
- **Promoción Menú Mediodía:**
  - Selección entre 3 tipos de hamburguesa (Simple $9000, Doble $11500, Triple $13500).
  - **Regla:** Es obligatorio agregar una bebida para validar la promo.

---

## 📅 Planificación por Sprints

### Sprint 1: Estructura Base y Catálogo 🏗️
**Objetivo:** Tener la interfaz pública visible con los productos cargados.
- [ ] Configuración inicial (Vite + React + Supabase).
- [ ] Base de datos: Categorías y Productos (12 Hamburguesas, 5 Acompañamientos, 5 Bebidas, 8 Sin Papas).
- [ ] **Navbar:** Estado del local (Abierto/Cerrado) y Modal Info.
- [ ] **Catálogo:** Visualización de cards con precios, precios tachados y descripcion de los productos.

### Sprint 2: Autenticación y Carrito 🛒
**Objetivo:** Permitir a los usuarios registrarse y armar su pedido.
- [ ] **Auth:** Sistema Passwordless (Email + OTP).
- [ ] **Carrito:** Sidebar lateral con resumen y campo de cupón.
- [ ] **Lógica de Promos:** Implementar regla "Menú Mediodía" (Bebida obligatoria).

### Sprint 3: Motor de Pedidos (Delivery & Maps) 🛵
**Objetivo:** Finalizar el flujo de compra.
- [ ] **Modal Pedido:** Selector Retiro vs Delivery.
- [ ] **Google Maps:** Integración para visualizar radio de entrega.
- [ ] **Programación:** Lógica de fechas (Semana actual) y horarios.
- [ ] Validación final y creación de la orden en BD.

### Sprint 4: Administración (Core Lo de Clau) ⚙️
**Objetivo:** Adaptar el panel administrativo existente para Burger City.
- [ ] Gestión de Productos y Categorías.
- [ ] Dashboard de Ventas y Reportes.
- [ ] Gestión de Pedidos y Estados.

---

## 🚀 Estructura de Carpetas Sugerida

```
/Burger City
  /src
    /components
      /public       (Navbar, Catalog, Cart, Modals)
      /admin        (Heredado de Lo de Clau)
      /auth         (Login OTP)
    /utils
      maps.js       (Lógica de radio de entrega)
      scheduling.js (Lógica de semana en curso)
```

---

## 💡 Principios de Diseño
- **Mobile First:** Diseño pensado priorizando pantallas móviles.
- **Menos es Más:** Sin buscadores ni menús complejos; todo al alcance.
- **Claridad:** Precios y descuentos visibles.

---

## 📞 Contacto y Soporte
Para modificaciones en la lógica de negocio o radio de entrega, consultar con la administración.
