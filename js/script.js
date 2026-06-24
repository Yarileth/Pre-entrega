// ===========================================
// SWIMMER'S DREAM - Carrito de compras
// ===========================================

let carrito = [];
let catalogoGlobal = [];   // Guardamos el catálogo para reutilizarlo

// ===== FASE 1: Obtener el catálogo desde el JSON =====
async function generarProductos() {
    try {
        const response = await fetch('data/productos.json');
        
        if (!response.ok) {
            throw new Error(`Error HTTP: ${response.status}`);
        }
        
        const productos = await response.json();
        return productos;
        
    } catch (error) {
        console.error("Error al cargar los productos:", error);
        
        // ===== NUEVO: Mostrar error con SweetAlert2 =====
        Swal.fire({
            icon: 'error',
            title: 'Error al cargar productos',
            text: 'No pudimos cargar el catálogo. Por favor recargá la página.',
            confirmButtonColor: '#0077B6'
        });
        
        return [];
    }
}

// ===== FASE 2: Renderizar productos en el DOM =====
function renderizarProductos(productos) {
    const contenedor = document.getElementById('contenedor-productos');
    
    if (productos.length === 0) {
        contenedor.innerHTML = '<p>No hay productos disponibles en este momento.</p>';
        return;
    }
    
    contenedor.innerHTML = '';
    
    productos.forEach(producto => {
        const tarjeta = document.createElement('div');
        tarjeta.className = 'tarjeta-producto';
        
        tarjeta.innerHTML = `
            <img src="${producto.image}" alt="${producto.name}" width="300" height="300">
            <h3>${producto.name}</h3>
            <p>${producto.description}</p>
            <span class="precio">$${producto.amount.toLocaleString('es-AR')}</span>
            <button class="boton-agregar" data-id="${producto.id}">
                <i class="fa-solid fa-cart-plus"></i> Agregar al carrito
            </button>
        `;
        
        contenedor.appendChild(tarjeta);
    });
}

// ===== FASE 3: CARRITO + LOCALSTORAGE =====

function cargarCarritoDesdeStorage() {
    const carritoGuardado = localStorage.getItem('carrito');
    carrito = carritoGuardado ? JSON.parse(carritoGuardado) : [];
    actualizarContador();
}

function guardarCarritoEnStorage() {
    localStorage.setItem('carrito', JSON.stringify(carrito));
}

function agregarAlCarrito(productoId) {
    const productoSeleccionado = catalogoGlobal.find(p => p.id === productoId);
    
    if (!productoSeleccionado) return;
    
    const productoEnCarrito = carrito.find(p => p.id === productoId);
    
    if (productoEnCarrito) {
        productoEnCarrito.cantidad += 1;
    } else {
        carrito.push({
            id: productoSeleccionado.id,
            name: productoSeleccionado.name,
            amount: productoSeleccionado.amount,
            image: productoSeleccionado.image,
            cantidad: 1
        });
    }
    
    guardarCarritoEnStorage();
    actualizarContador();
    renderizarCarrito();
    
    // ===== NUEVO: Toast de confirmación =====
    Swal.fire({
        toast: true,
        position: 'top-end',
        icon: 'success',
        title: `${productoSeleccionado.name} agregado al carrito`,
        showConfirmButton: false,
        timer: 2000,
        timerProgressBar: true
    });
}

function actualizarContador() {
    const contador = document.getElementById('contador-carrito');
    const totalItems = carrito.reduce((suma, producto) => suma + producto.cantidad, 0);
    contador.textContent = totalItems;
}

// ===== FASE 4: PANEL DEL CARRITO + EVENTOS =====

function abrirCarrito() {
    document.getElementById('panel-carrito').classList.add('activo');
    document.getElementById('overlay-carrito').classList.add('activo');
    renderizarCarrito();
}

function cerrarCarrito() {
    document.getElementById('panel-carrito').classList.remove('activo');
    document.getElementById('overlay-carrito').classList.remove('activo');
}

function renderizarCarrito() {
    const lista = document.getElementById('lista-carrito');
    const totalElement = document.getElementById('total-carrito');
    
    // Si el carrito está vacío
    if (carrito.length === 0) {
        lista.innerHTML = `
            <div class="carrito-vacio">
                <i class="fa-solid fa-cart-shopping"></i>
                <p>Tu carrito está vacío</p>
                <p>¡Agregá productos para empezar a nadar!</p>
            </div>
        `;
        totalElement.textContent = '$0';
        return;
    }
    
    // Renderizar cada item del carrito
    lista.innerHTML = '';
    let total = 0;
    
    carrito.forEach(item => {
        const subtotal = item.amount * item.cantidad;
        total += subtotal;
        
        const itemHTML = document.createElement('div');
        itemHTML.className = 'item-carrito';
        itemHTML.innerHTML = `
            <img src="${item.image}" alt="${item.name}">
            <div class="item-info">
                <h4>${item.name}</h4>
                <span class="item-precio">$${subtotal.toLocaleString('es-AR')}</span>
                <div class="item-cantidad">
                    <button class="boton-cantidad boton-restar" data-id="${item.id}">-</button>
                    <span class="cantidad-numero">${item.cantidad}</span>
                    <button class="boton-cantidad boton-sumar" data-id="${item.id}">+</button>
                    <button class="boton-eliminar" data-id="${item.id}">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
        
        lista.appendChild(itemHTML);
    });
    
    totalElement.textContent = `$${total.toLocaleString('es-AR')}`;
    
    // Configurar los botones de cantidad y eliminar
    configurarBotonesCarrito();
}

function sumarCantidad(productoId) {
    const producto = carrito.find(p => p.id === productoId);
    if (producto) {
        producto.cantidad += 1;
        guardarCarritoEnStorage();
        actualizarContador();
        renderizarCarrito();
    }
}

function restarCantidad(productoId) {
    const producto = carrito.find(p => p.id === productoId);
    
    if (producto) {
        if (producto.cantidad > 1) {
            producto.cantidad -= 1;
        } else {
            // Si la cantidad es 1, lo eliminamos
            eliminarDelCarrito(productoId);
            return;
        }
        guardarCarritoEnStorage();
        actualizarContador();
        renderizarCarrito();
    }
}

function eliminarDelCarrito(productoId) {
    const producto = carrito.find(p => p.id === productoId);
    
    if (!producto) return;
    
    Swal.fire({
        title: `¿Eliminar ${producto.name}?`,
        text: 'Este producto se va a quitar de tu carrito',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#D62828',
        cancelButtonColor: '#888',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
    }).then((resultado) => {
        if (resultado.isConfirmed) {
            carrito = carrito.filter(p => p.id !== productoId);
            guardarCarritoEnStorage();
            actualizarContador();
            renderizarCarrito();
        }
    });
}

function vaciarCarrito() {
    // Si el carrito ya está vacío, no preguntar
    if (carrito.length === 0) {
        Swal.fire({
            icon: 'info',
            title: 'Tu carrito ya está vacío',
            confirmButtonColor: '#0077B6'
        });
        return;
    }
    
    Swal.fire({
        title: '¿Vaciar el carrito?',
        text: 'Vas a eliminar todos los productos seleccionados',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#D62828',
        cancelButtonColor: '#888',
        confirmButtonText: 'Sí, vaciar',
        cancelButtonText: 'Cancelar'
    }).then((resultado) => {
        if (resultado.isConfirmed) {
            carrito = [];
            guardarCarritoEnStorage();
            actualizarContador();
            renderizarCarrito();
            
            Swal.fire({
                icon: 'success',
                title: 'Carrito vaciado',
                text: 'Todos los productos fueron eliminados',
                confirmButtonColor: '#0077B6',
                timer: 2000,
                timerProgressBar: true
            });
        }
    });
}

function configurarBotonesCarrito() {
    document.querySelectorAll('.boton-sumar').forEach(boton => {
        boton.addEventListener('click', () => {
            const id = parseInt(boton.dataset.id);
            sumarCantidad(id);
        });
    });
    
    document.querySelectorAll('.boton-restar').forEach(boton => {
        boton.addEventListener('click', () => {
            const id = parseInt(boton.dataset.id);
            restarCantidad(id);
        });
    });
    
    document.querySelectorAll('.boton-eliminar').forEach(boton => {
        boton.addEventListener('click', () => {
            const id = parseInt(boton.dataset.id);
            eliminarDelCarrito(id);
        });
    });
}

function configurarBotonesAgregar() {
    const botones = document.querySelectorAll('.boton-agregar');
    
    botones.forEach(boton => {
        boton.addEventListener('click', () => {
            const productoId = parseInt(boton.dataset.id);
            agregarAlCarrito(productoId);
        });
    });
}

// ===== EVENTOS GLOBALES =====

function configurarEventosGlobales() {
    // Click: abrir el carrito
    document.getElementById('boton-carrito').addEventListener('click', (e) => {
        e.preventDefault();
        abrirCarrito();
    });
    
    // Click: cerrar el carrito
    document.getElementById('cerrar-carrito').addEventListener('click', cerrarCarrito);
    
    // Click en overlay: cerrar el carrito
    document.getElementById('overlay-carrito').addEventListener('click', cerrarCarrito);
    
    // Click: vaciar el carrito
    document.getElementById('vaciar-carrito').addEventListener('click', vaciarCarrito);
    
    // Click: finalizar compra
    document.getElementById('finalizar-compra').addEventListener('click', () => {
    if (carrito.length === 0) {
        Swal.fire({
            icon: 'warning',
            title: 'Tu carrito está vacío',
            text: 'Agregá productos antes de finalizar la compra',
            confirmButtonColor: '#0077B6'
        });
        return;
    }
    
    // Calcular total
    const total = carrito.reduce((suma, item) => suma + (item.amount * item.cantidad), 0);
    const totalItems = carrito.reduce((suma, item) => suma + item.cantidad, 0);
    
    Swal.fire({
        title: '¿Confirmar compra?',
        html: `
            <p>Vas a comprar <strong>${totalItems} producto(s)</strong></p>
            <p style="font-size: 24px; color: #0077B6; margin-top: 15px;">
                Total: <strong>$${total.toLocaleString('es-AR')}</strong>
            </p>
        `,
        icon: 'question',
        showCancelButton: true,
        confirmButtonColor: '#0077B6',
        cancelButtonColor: '#888',
        confirmButtonText: 'Sí, confirmar',
        cancelButtonText: 'Cancelar'
    }).then((resultado) => {
        if (resultado.isConfirmed) {
            Swal.fire({
                icon: 'success',
                title: '¡Compra exitosa!',
                html: `
                    <p>Gracias por tu compra 🏊‍♀️</p>
                    <p style="margin-top: 10px;">Recibirás un email con los detalles del envío.</p>
                `,
                confirmButtonColor: '#0077B6',
                confirmButtonText: 'Cerrar',
                timer: 4000,
                timerProgressBar: true
            }).then(() => {
                // Vaciar el carrito después de la compra
                carrito = [];
                guardarCarritoEnStorage();
                actualizarContador();
                renderizarCarrito();
                cerrarCarrito();
            });
        }
    });
});
    
    // Keypress: cerrar el carrito con ESC
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            cerrarCarrito();
        }
    });
}

// ===== INICIO DE LA APLICACIÓN =====

// Evento 'load': se ejecuta cuando todo el HTML está cargado
window.addEventListener('load', async () => {
    cargarCarritoDesdeStorage();
    
    catalogoGlobal = await generarProductos();
    renderizarProductos(catalogoGlobal);
    
    configurarBotonesAgregar();
    configurarEventosGlobales();
    
    console.log("✅ Aplicación inicializada");
    console.log("Carrito actual:", carrito);
});