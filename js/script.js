// ===========================================
// SWIMMER'S DREAM - E-commerce con autenticación
// ===========================================

// Variables globales de estado
let carrito = [];
let catalogoGlobal = [];
let usuarioActivo = null;

// ===== FASE 1: Obtener el catálogo desde el JSON =====
async function generarProductos() {
    try {
        const response = await fetch('data/productos.json');
        if (!response.ok) throw new Error(`Error HTTP: ${response.status}`);
        return await response.json();
    } catch (error) {
        console.error("Error al cargar los productos:", error);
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
        contenedor.innerHTML = '<p>No hay productos disponibles.</p>';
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

// ===== FASE 6: AUTENTICACIÓN =====

// Inicializar usuarios en LocalStorage (con usuario demo)
function inicializarUsuarios() {
    const usuariosGuardados = localStorage.getItem('usuarios');
    
    if (!usuariosGuardados) {
        // Primera vez: crear usuario demo
        const usuariosIniciales = [
            {
                id: 1,
                nombre: "Usuario Demo",
                email: "demo@swimmers.com",
                password: "Demo1234"
            }
        ];
        localStorage.setItem('usuarios', JSON.stringify(usuariosIniciales));
    }
}

// Validar formato de email
function validarEmail(email) {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
}

// Validar password: min 8 chars, 1 mayúscula, 1 número
function validarPassword(password) {
    if (password.length < 8) return { valido: false, error: "La contraseña debe tener al menos 8 caracteres" };
    if (!/[A-Z]/.test(password)) return { valido: false, error: "Debe incluir al menos una mayúscula" };
    if (!/[0-9]/.test(password)) return { valido: false, error: "Debe incluir al menos un número" };
    return { valido: true };
}

// Registrar un nuevo usuario
function registrarUsuario(nombre, email, password) {
    const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    
    // Verificar si el email ya existe
    if (usuarios.find(u => u.email === email)) {
        return { exito: false, error: "Ya existe una cuenta con ese email" };
    }
    
    // Crear nuevo usuario
    const nuevoUsuario = {
        id: Date.now(), // ID único basado en timestamp
        nombre: nombre,
        email: email,
        password: password
    };
    
    usuarios.push(nuevoUsuario);
    localStorage.setItem('usuarios', JSON.stringify(usuarios));
    
    return { exito: true, usuario: nuevoUsuario };
}

// Iniciar sesión
function iniciarSesion(email, password) {
    const usuarios = JSON.parse(localStorage.getItem('usuarios')) || [];
    const usuario = usuarios.find(u => u.email === email && u.password === password);
    
    if (!usuario) {
        return { exito: false, error: "Email o contraseña incorrectos" };
    }
    
    // Guardar sesión activa (sin password por seguridad mínima)
    const sesion = {
        id: usuario.id,
        nombre: usuario.nombre,
        email: usuario.email
    };
    
    localStorage.setItem('sesionActiva', JSON.stringify(sesion));
    usuarioActivo = sesion;
    
    return { exito: true, usuario: sesion };
}

// Cerrar sesión
function cerrarSesion() {
    localStorage.removeItem('sesionActiva');
    usuarioActivo = null;
    carrito = []; // Limpiar carrito en memoria
    actualizarContador();
    renderizarCarrito();
    actualizarHeaderSesion();
}

// Cargar sesión desde LocalStorage al iniciar
function cargarSesionDesdeStorage() {
    const sesionGuardada = localStorage.getItem('sesionActiva');
    if (sesionGuardada) {
        usuarioActivo = JSON.parse(sesionGuardada);
    }
}

// ===== MODALES DE AUTENTICACIÓN =====

function mostrarModalLogin() {
    Swal.fire({
        title: '<i class="fa-solid fa-user"></i> Iniciar sesión',
        html: `
            <input id="login-email" class="swal2-input" placeholder="Email" type="email">
            <input id="login-password" class="swal2-input" placeholder="Contraseña" type="password">
            <p style="margin-top: 15px; font-size: 13px; color: #888;">
                ¿No tenés cuenta? <a id="link-registro" style="color: #0077B6; cursor: pointer; font-weight: 600;">Registrate acá</a>
            </p>
            <p style="margin-top: 10px; font-size: 12px; color: #888;">
                💡 Usuario demo: <strong>demo@swimmers.com</strong> / <strong>Demo1234</strong>
            </p>
        `,
        confirmButtonText: 'Iniciar sesión',
        confirmButtonColor: '#0077B6',
        showCancelButton: true,
        cancelButtonText: 'Cancelar',
        focusConfirm: false,
        didOpen: () => {
            // Link de registro
            document.getElementById('link-registro').addEventListener('click', () => {
                Swal.close();
                setTimeout(mostrarModalRegistro, 300);
            });
        },
        preConfirm: () => {
            const email = document.getElementById('login-email').value.trim();
            const password = document.getElementById('login-password').value;
            
            if (!email || !password) {
                Swal.showValidationMessage('Completá todos los campos');
                return false;
            }
            
            if (!validarEmail(email)) {
                Swal.showValidationMessage('Email con formato inválido');
                return false;
            }
            
            const resultado = iniciarSesion(email, password);
            if (!resultado.exito) {
                Swal.showValidationMessage(resultado.error);
                return false;
            }
            
            return resultado.usuario;
        }
    }).then((resultado) => {
        if (resultado.isConfirmed && resultado.value) {
            // Cargar el carrito del usuario logueado
            cargarCarritoDesdeStorage();
            actualizarHeaderSesion();
            renderizarCarrito();
            
            Swal.fire({
                icon: 'success',
                title: `¡Hola, ${resultado.value.nombre}! 🏊‍♀️`,
                text: 'Sesión iniciada correctamente',
                confirmButtonColor: '#0077B6',
                timer: 2500,
                timerProgressBar: true
            });
        }
    });
}

function mostrarModalRegistro() {
    Swal.fire({
        title: '<i class="fa-solid fa-user-plus"></i> Crear cuenta',
        html: `
            <input id="reg-nombre" class="swal2-input" placeholder="Nombre completo">
            <input id="reg-email" class="swal2-input" placeholder="Email" type="email">
            <input id="reg-password" class="swal2-input" placeholder="Contraseña" type="password">
            <input id="reg-password2" class="swal2-input" placeholder="Repetir contraseña" type="password">
            <p style="margin-top: 15px; font-size: 12px; color: #888;">
                La contraseña debe tener al menos 8 caracteres, una mayúscula y un número.
            </p>
            <p style="margin-top: 10px; font-size: 13px; color: #888;">
                ¿Ya tenés cuenta? <a id="link-login" style="color: #0077B6; cursor: pointer; font-weight: 600;">Iniciá sesión</a>
            </p>
        `,
        confirmButtonText: 'Crear cuenta',
        confirmButtonColor: '#0077B6',
        showCancelButton: true,
        cancelButtonText: 'Cancelar',
        focusConfirm: false,
        didOpen: () => {
            document.getElementById('link-login').addEventListener('click', () => {
                Swal.close();
                setTimeout(mostrarModalLogin, 300);
            });
        },
        preConfirm: () => {
            const nombre = document.getElementById('reg-nombre').value.trim();
            const email = document.getElementById('reg-email').value.trim();
            const password = document.getElementById('reg-password').value;
            const password2 = document.getElementById('reg-password2').value;
            
            if (!nombre || !email || !password || !password2) {
                Swal.showValidationMessage('Completá todos los campos');
                return false;
            }
            
            if (nombre.length < 2 || nombre.length > 50) {
                Swal.showValidationMessage('El nombre debe tener entre 2 y 50 caracteres');
                return false;
            }
            
            if (!validarEmail(email)) {
                Swal.showValidationMessage('Email con formato inválido');
                return false;
            }
            
            const validacionPass = validarPassword(password);
            if (!validacionPass.valido) {
                Swal.showValidationMessage(validacionPass.error);
                return false;
            }
            
            if (password !== password2) {
                Swal.showValidationMessage('Las contraseñas no coinciden');
                return false;
            }
            
            const resultado = registrarUsuario(nombre, email, password);
            if (!resultado.exito) {
                Swal.showValidationMessage(resultado.error);
                return false;
            }
            
            // Auto-login después de registrar
            iniciarSesion(email, password);
            
            return resultado.usuario;
        }
    }).then((resultado) => {
        if (resultado.isConfirmed && resultado.value) {
            cargarCarritoDesdeStorage();
            actualizarHeaderSesion();
            renderizarCarrito();
            
            Swal.fire({
                icon: 'success',
                title: `¡Bienvenido/a, ${resultado.value.nombre}! 🎉`,
                text: 'Tu cuenta fue creada y ya iniciaste sesión',
                confirmButtonColor: '#0077B6',
                timer: 3000,
                timerProgressBar: true
            });
        }
    });
}

function confirmarLogout() {
    Swal.fire({
        title: '¿Cerrar sesión?',
        text: 'Tu carrito se mantiene guardado para la próxima vez',
        icon: 'question',
        showCancelButton: true,
        confirmButtonText: 'Sí, cerrar sesión',
        cancelButtonText: 'Cancelar',
        confirmButtonColor: '#D62828',
        cancelButtonColor: '#888'
    }).then((resultado) => {
        if (resultado.isConfirmed) {
            const nombre = usuarioActivo.nombre;
            cerrarSesion();
            cerrarCarrito();
            
            Swal.fire({
                icon: 'success',
                title: `¡Hasta pronto, ${nombre}!`,
                confirmButtonColor: '#0077B6',
                timer: 2000,
                timerProgressBar: true
            });
        }
    });
}

// Actualizar el header según el estado de sesión
function actualizarHeaderSesion() {
    const contenedorSesion = document.getElementById('contenedor-sesion');
    if (!contenedorSesion) return;
    
    if (usuarioActivo) {
        contenedorSesion.innerHTML = `
            <span class="saludo-usuario">
                <i class="fa-solid fa-user-circle"></i> Hola, ${usuarioActivo.nombre.split(' ')[0]}
            </span>
            <button id="boton-logout" class="boton-sesion logout" aria-label="Cerrar sesión">
                <i class="fa-solid fa-right-from-bracket"></i> Salir
            </button>
        `;
        document.getElementById('boton-logout').addEventListener('click', confirmarLogout);
    } else {
        contenedorSesion.innerHTML = `
            <button id="boton-login" class="boton-sesion" aria-label="Iniciar sesión">
                <i class="fa-solid fa-right-to-bracket"></i> Iniciar sesión
            </button>
        `;
        document.getElementById('boton-login').addEventListener('click', mostrarModalLogin);
    }
}

// ===== FASE 3 (modificada): CARRITO POR USUARIO + LOCALSTORAGE =====

function obtenerClaveCarrito() {
    // Si hay usuario logueado: carrito_ID. Si no: carrito_invitado
    return usuarioActivo ? `carrito_${usuarioActivo.id}` : 'carrito_invitado';
}

function cargarCarritoDesdeStorage() {
    const clave = obtenerClaveCarrito();
    const carritoGuardado = localStorage.getItem(clave);
    carrito = carritoGuardado ? JSON.parse(carritoGuardado) : [];
    actualizarContador();
}

function guardarCarritoEnStorage() {
    const clave = obtenerClaveCarrito();
    localStorage.setItem(clave, JSON.stringify(carrito));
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
    const totalItems = carrito.reduce((suma, p) => suma + p.cantidad, 0);
    contador.textContent = totalItems;
}

// ===== FASE 4: PANEL DEL CARRITO =====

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
                    <button class="boton-eliminar" data-id="${item.id}" aria-label="Eliminar producto">
                        <i class="fa-solid fa-trash"></i>
                    </button>
                </div>
            </div>
        `;
        lista.appendChild(itemHTML);
    });
    
    totalElement.textContent = `$${total.toLocaleString('es-AR')}`;
    configurarBotonesCarrito();
}

function sumarCantidad(id) {
    const p = carrito.find(p => p.id === id);
    if (p) {
        p.cantidad += 1;
        guardarCarritoEnStorage();
        actualizarContador();
        renderizarCarrito();
    }
}

function restarCantidad(id) {
    const p = carrito.find(p => p.id === id);
    if (p) {
        if (p.cantidad > 1) {
            p.cantidad -= 1;
            guardarCarritoEnStorage();
            actualizarContador();
            renderizarCarrito();
        } else {
            eliminarDelCarrito(id);
        }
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
                confirmButtonColor: '#0077B6',
                timer: 2000,
                timerProgressBar: true
            });
        }
    });
}

function configurarBotonesCarrito() {
    document.querySelectorAll('.boton-sumar').forEach(b => {
        b.addEventListener('click', () => sumarCantidad(parseInt(b.dataset.id)));
    });
    document.querySelectorAll('.boton-restar').forEach(b => {
        b.addEventListener('click', () => restarCantidad(parseInt(b.dataset.id)));
    });
    document.querySelectorAll('.boton-eliminar').forEach(b => {
        b.addEventListener('click', () => eliminarDelCarrito(parseInt(b.dataset.id)));
    });
}

function configurarBotonesAgregar() {
    document.querySelectorAll('.boton-agregar').forEach(b => {
        b.addEventListener('click', () => agregarAlCarrito(parseInt(b.dataset.id)));
    });
}

// ===== FINALIZAR COMPRA (CON PROTECCIÓN DE LOGIN) =====

function finalizarCompra() {
    // Validación 1: carrito vacío
    if (carrito.length === 0) {
        Swal.fire({
            icon: 'warning',
            title: 'Tu carrito está vacío',
            text: 'Agregá productos antes de finalizar la compra',
            confirmButtonColor: '#0077B6'
        });
        return;
    }
    
    // Validación 2: sin sesión activa
    if (!usuarioActivo) {
        Swal.fire({
            icon: 'info',
            title: 'Necesitás iniciar sesión',
            text: 'Para finalizar la compra, primero iniciá sesión o creá una cuenta',
            confirmButtonText: 'Iniciar sesión',
            confirmButtonColor: '#0077B6',
            showCancelButton: true,
            cancelButtonText: 'Después'
        }).then((resultado) => {
            if (resultado.isConfirmed) {
                cerrarCarrito();
                setTimeout(mostrarModalLogin, 300);
            }
        });
        return;
    }
    
    // Si está todo OK: confirmar compra
    const total = carrito.reduce((s, i) => s + (i.amount * i.cantidad), 0);
    const totalItems = carrito.reduce((s, i) => s + i.cantidad, 0);
    
    Swal.fire({
        title: '¿Confirmar compra?',
        html: `
            <p>Hola <strong>${usuarioActivo.nombre.split(' ')[0]}</strong>, vas a comprar:</p>
            <p style="margin-top: 10px;"><strong>${totalItems} producto(s)</strong></p>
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
                    <p>Gracias por tu compra, ${usuarioActivo.nombre.split(' ')[0]} 🏊‍♀️</p>
                    <p style="margin-top: 10px;">Te enviamos un email a <strong>${usuarioActivo.email}</strong> con los detalles.</p>
                `,
                confirmButtonColor: '#0077B6',
                timer: 4000,
                timerProgressBar: true
            }).then(() => {
                carrito = [];
                guardarCarritoEnStorage();
                actualizarContador();
                renderizarCarrito();
                cerrarCarrito();
            });
        }
    });
}

// ===== EVENTOS GLOBALES =====

function configurarEventosGlobales() {
    document.getElementById('boton-carrito').addEventListener('click', (e) => {
        e.preventDefault();
        abrirCarrito();
    });
    document.getElementById('cerrar-carrito').addEventListener('click', cerrarCarrito);
    document.getElementById('overlay-carrito').addEventListener('click', cerrarCarrito);
    document.getElementById('vaciar-carrito').addEventListener('click', vaciarCarrito);
    document.getElementById('finalizar-compra').addEventListener('click', finalizarCompra);
    
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') cerrarCarrito();
    });
}

// ===== INICIO DE LA APLICACIÓN =====

window.addEventListener('load', async () => {
    inicializarUsuarios();          // FASE 6: crear usuario demo si no existe
    cargarSesionDesdeStorage();      // FASE 6: ver si hay sesión activa
    cargarCarritoDesdeStorage();     // Carga carrito del usuario (o invitado)
    
    catalogoGlobal = await generarProductos();
    renderizarProductos(catalogoGlobal);
    
    configurarBotonesAgregar();
    configurarEventosGlobales();
    actualizarHeaderSesion();        // FASE 6: actualizar UI del header
    
    console.log("✅ App inicializada");
    console.log("Usuario activo:", usuarioActivo);
    console.log("Carrito actual:", carrito);
});