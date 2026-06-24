# 🏊 Swimmer's Dream

Tienda online interactiva de productos de natación con carrito de compras funcional.
Proyecto final del curso de Front-End JS.

## 🌐 Ver el proyecto en vivo

[https://yarileth.github.io/Pre-entrega/](https://yarileth.github.io/Pre-entrega/)

## ✨ Funcionalidades

### 🛒 Carrito de compras completo
- Catálogo de 16 productos cargado dinámicamente desde JSON
- Agregar productos al carrito con un clic
- Modificar cantidades (+/-) directamente desde el carrito
- Eliminar productos individuales o vaciar el carrito completo
- Cálculo automático del total
- **Persistencia con LocalStorage** (el carrito se mantiene aunque cierres el navegador)

### 🎨 Experiencia de usuario
- Header sticky con contador de productos en tiempo real
- Panel lateral del carrito con animación de deslizamiento
- Modales profesionales con SweetAlert2
- Cierre del carrito con tecla ESC
- Efectos hover en tarjetas de productos

### 🛠️ Características técnicas
- Consumo de API local con `fetch` y `async/await`
- Manejo de errores con `try/catch`
- Manipulación del DOM con JavaScript vanilla
- Eventos: click, keypress, load, mouseover
- Diseño responsive

## 📁 Estructura del proyecto

swimmers-dream/

├── index.html              → Página principal

├── css/

│   └── style.css           → Estilos visuales

├── js/

│   └── script.js           → Lógica del carrito

├── data/

│   └── productos.json      → Catálogo de productos

├── img/                    → Imágenes y video del hero

└── README.md               → Este archivo
## 🛠️ Tecnologías usadas

- **HTML5** (estructura semántica)
- **CSS3** (Flexbox, modelo de caja, posicionamiento sticky, animaciones)
- **JavaScript ES6+** (fetch, async/await, arrow functions, template strings)
- **LocalStorage API** (persistencia de datos)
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
- Diseño modular del código

## 👤 Autora

Yarileth Oropeza — 2026