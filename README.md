# 🏊 Swimmer's Dream

Tienda online interactiva de productos de natación con carrito de compras funcional, sistema de usuarios y autenticación simulada.
Proyecto final del curso de Front-End JS.

## 🌐 Ver el proyecto en vivo

[https://yarileth.github.io/Pre-entrega/](https://yarileth.github.io/Pre-entrega/)

### 👤 Usuario de prueba

Para que puedas probar el flujo completo sin registrarte:

- **Email:** `demo@swimmers.com`
- **Contraseña:** `Demo1234`

## ✨ Funcionalidades

### 🛒 Carrito de compras completo
- Catálogo de 16 productos cargado dinámicamente desde JSON
- Agregar productos al carrito con un clic
- Modificar cantidades (+/-) directamente desde el carrito
- Eliminar productos individuales o vaciar el carrito completo
- Cálculo automático del total
- **Persistencia con LocalStorage** (el carrito se mantiene aunque cierres el navegador)
- **Carrito independiente por usuario** (cada cuenta tiene su propio carrito)

### 🔐 Sistema de autenticación (simulado)
- Registro de cuentas con validaciones profesionales
- Inicio de sesión con email + contraseña
- Persistencia de sesión entre recargas
- Cierre de sesión con confirmación
- Protección de checkout (requiere estar logueado)
- UI dinámica según el estado de sesión

### ✅ Validaciones del registro
- Nombre: entre 2 y 50 caracteres
- Email: formato válido y único (no se pueden repetir)
- Contraseña: mínimo 8 caracteres, una mayúscula y un número
- Confirmación de contraseña (deben coincidir)

### 🎨 Experiencia de usuario
- Header sticky con contador de productos en tiempo real
- Panel lateral del carrito con animación de deslizamiento
- Modales profesionales con SweetAlert2
- Cierre del carrito con tecla ESC
- Efectos hover en tarjetas de productos
- 100% accesible (cumple estándares WCAG)

### 🛠️ Características técnicas
- Consumo de "API local" con `fetch` y `async/await`
- Manejo de errores con `try/catch`
- Manipulación del DOM con JavaScript vanilla
- Eventos: click, keypress, load, mouseover
- Diseño responsive

## 📊 Calidad medida con Lighthouse

| Categoría | Mobile | Desktop |
|-----------|--------|---------|
| **Performance** | 84 | 98 |
| **Accessibility** | 100 ⭐ | 100 ⭐ |
| **Best Practices** | 96 | 96 |
| **SEO** | 100 ⭐ | 100 ⭐ |

## 📁 Estructura del proyecto

swimmers-dream/

├── index.html              → Página principal

├── css/

│   └── style.css           → Estilos visuales

├── js/

│   └── script.js           → Lógica del carrito + autenticación

├── data/

│   └── productos.json      → Catálogo de productos

├── img/                    → Imágenes y video del hero

└── README.md               → Este archivo

## 🛠️ Tecnologías usadas

- **HTML5** (estructura semántica)
- **CSS3** (Flexbox, modelo de caja, posicionamiento sticky, animaciones)
- **JavaScript ES6+** (fetch, async/await, arrow functions, template strings)
- **LocalStorage API** (persistencia de datos y sesión)
- **SweetAlert2** (modales y notificaciones)
- **Google Fonts** (tipografía Quicksand)
- **Font Awesome 6** (iconos)

## 🎯 Conceptos aplicados

- Consumo de datos en formato JSON
- Programación asíncrona con Promesas
- Programación funcional (forEach, find, filter, reduce)
- Manipulación del DOM
- Manejo de eventos del navegador
- Almacenamiento en el cliente (LocalStorage)
- Validación de formularios con expresiones regulares (regex)
- Diseño modular del código
- Gestión de estado global con variables

## ⚠️ Nota importante sobre la autenticación

El sistema de autenticación de este proyecto es **simulado con fines educativos**. Las credenciales se almacenan en el LocalStorage del navegador sin cifrar (texto plano).

**En un entorno de producción real**, la autenticación se implementaría con:
- Backend con servidor y base de datos.
- Contraseñas hasheadas (bcrypt, argon2).
- Tokens de sesión (JWT).
- Servicios como Firebase Authentication, Auth0 o Supabase.

### 🎨 Rediseño v3 (UX/UI)
- Design system con CSS variables (design tokens)
- Filtrado de productos por categorías
- Stepper de cantidades directo en las cards, sincronizado con el carrito
- Menú desplegable de usuario con sesión
- Diseño mobile-first: 2/3/4 columnas según pantalla

Este proyecto demuestra los **patrones de UI/UX y la lógica de validación**, no la seguridad de producción.

## 👤 Autora

Yarileth Oropeza — 2026