import { aplicarStock } from "./almacenamiento.js";
import {
    leerCantidad,
    contarUnidades,
    detallarCarrito,
    calcularTotal,
    sincronizarCarrito,
    cargarCarrito,
    agregarItem,
    actualizarCantidad,
    quitarItem,
    limpiarCarrito,
    prepararCompraDirecta,
    ejecutarCompraDirecta,
    finalizarPedido
} from "./carrito.js";
import {
    registrarUsuario,
    autenticarUsuario,
    iniciarSesion as abrirSesion,
    restaurarSesion as recuperarSesion,
    cerrarSesion as cerrarSesionGuardada
} from "./auth.js";
import { crearFiltrosVacios } from "./busqueda.js";
import { $, escaparHTML, formatearPrecio, obtenerModal, cambiarModal } from "./utilidades.js";
import { abrirDetalle, abrirPortada, inicializarDetalle } from "./detalle.js";
import {
    cargarCatalogo,
    leerFiltrosFormulario,
    reiniciarControlesFiltros,
    renderCatalog as pintarCatalogo,
    renderHome as pintarInicio
} from "./catalogo.js";

const IMAGEN_RESPALDO = "img/respaldo.png";

const estado = {
    catalogoLibros: [],
    usuarioActivo: null,
    carrito: [],
    filtros: crearFiltrosVacios(),
    paginaActual: 1
};

function mostrarMensaje(texto, tipo = "info") {
    const toast = $("toastMensaje");
    toast.classList.remove("toast-exito", "toast-error", "toast-info");
    toast.classList.add("toast-" + tipo);
    $("textoToast").textContent = texto;
    bootstrap.Toast.getOrCreateInstance(toast, { delay: 4500 }).show();
}

function mostrarAlertaGlobal(texto) {
    $("zonaAlertas").innerHTML =
        '<div class="alert alert-danger" role="alert">' + escaparHTML(texto) + "</div>";
}

function mostrarError(elemento, texto) {
    elemento.textContent = texto;
    elemento.classList.remove("d-none");
}

function ocultarError(elemento) {
    elemento.textContent = "";
    elemento.classList.add("d-none");
}

function manejarErrorImagen(evento) {
    const imagen = evento.target;
    if (!imagen || imagen.tagName !== "IMG" || imagen.dataset.respaldoAplicado) {
        return;
    }
    imagen.dataset.respaldoAplicado = "true";
    imagen.src = IMAGEN_RESPALDO;
}

function buscarLibro(id) {
    return estado.catalogoLibros.find(function (libro) {
        return libro.id === Number(id);
    }) || null;
}

function renderCatalog() {
    estado.paginaActual = pintarCatalogo(estado.catalogoLibros, estado.filtros, estado.paginaActual);
}

function renderHome() {
    estado.paginaActual = pintarInicio(estado.catalogoLibros, estado.filtros, estado.paginaActual);
    actualizarSesionUI();
    actualizarContadorCarrito();
}

function marcarCategoriaActiva(categoria) {
    document.querySelectorAll("#navCategorias .enlace-categoria").forEach(function (enlace) {
        const activo = enlace.dataset.categoria === categoria;
        enlace.classList.toggle("activo", activo);
        if (activo) {
            enlace.setAttribute("aria-current", "true");
        } else {
            enlace.removeAttribute("aria-current");
        }
    });
}

function limpiarFiltros() {
    estado.filtros = crearFiltrosVacios();
    estado.paginaActual = 1;
    reiniciarControlesFiltros();
    marcarCategoriaActiva("");
    renderCatalog();
}

function filtrarPorCategoria(categoria) {
    estado.filtros = Object.assign(crearFiltrosVacios(), { categoria: categoria });
    estado.paginaActual = 1;
    reiniciarControlesFiltros();
    $("filtroCategoria").value = categoria;
    marcarCategoriaActiva(categoria);
    renderCatalog();

    const seccion = $("catalogo");
    if (typeof seccion.scrollIntoView === "function") {
        seccion.scrollIntoView({ behavior: "smooth", block: "start" });
    }
}

function actualizarSesionUI() {
    const activa = estado.usuarioActivo !== null;
    $("zonaSesionInvitado").classList.toggle("d-none", activa);
    $("zonaSesionActiva").classList.toggle("d-none", !activa);
    $("nombreUsuario").textContent = activa ? "Hola, " + estado.usuarioActivo.nombre : "";
}

function cerrarSesionActual() {
    cerrarSesionGuardada();
    estado.usuarioActivo = null;
    actualizarSesionUI();
    mostrarMensaje("Cerraste tu sesión.", "info");
}

function requiereSesion(mensaje, idModalActual) {
    if (estado.usuarioActivo) {
        return true;
    }
    mostrarMensaje(mensaje, "error");
    if (idModalActual) {
        cambiarModal(idModalActual, "modalLogin");
    } else {
        obtenerModal("modalLogin").show();
    }
    return false;
}

async function manejarRegistro(evento) {
    evento.preventDefault();
    const formulario = evento.target;
    const zonaError = $("errorRegistro");
    ocultarError(zonaError);
    formulario.classList.add("was-validated");

    const resultado = await registrarUsuario({
        nombre: $("registroNombre").value,
        correo: $("registroCorreo").value,
        clave: $("registroClave").value
    });

    if (!resultado.exito) {
        mostrarError(zonaError, resultado.mensaje);
        return;
    }

    estado.usuarioActivo = abrirSesion(resultado.usuario);
    actualizarSesionUI();
    obtenerModal("modalLogin").hide();
    mostrarMensaje("Cuenta creada. Bienvenido, " + resultado.usuario.nombre + ".", "exito");
}

async function manejarLogin(evento) {
    evento.preventDefault();
    const formulario = evento.target;
    const zonaError = $("errorLogin");
    ocultarError(zonaError);
    formulario.classList.add("was-validated");

    const resultado = await autenticarUsuario($("loginCorreo").value, $("loginClave").value);

    if (!resultado.exito) {
        mostrarError(zonaError, resultado.mensaje);
        return;
    }

    estado.usuarioActivo = abrirSesion(resultado.usuario);
    actualizarSesionUI();
    obtenerModal("modalLogin").hide();
    mostrarMensaje("Sesión iniciada. Hola, " + resultado.usuario.nombre + ".", "exito");
}

function reiniciarModalLogin() {
    ["formLogin", "formRegistro"].forEach(function (id) {
        const formulario = $(id);
        formulario.reset();
        formulario.classList.remove("was-validated");
    });
    ocultarError($("errorLogin"));
    ocultarError($("errorRegistro"));
}

function actualizarContadorCarrito() {
    $("contadorCarrito").textContent = contarUnidades(estado.carrito);
}

function refrescarStock() {
    estado.catalogoLibros = aplicarStock(estado.catalogoLibros);
    estado.carrito = sincronizarCarrito(estado.carrito, estado.catalogoLibros);
    actualizarContadorCarrito();
    renderCatalog();
}

function agregarAlCarrito(id, cantidad) {
    if (!requiereSesion("Inicia sesión para agregar libros al carrito.", "modalDetalle")) {
        return;
    }
    const resultado = agregarItem(estado.carrito, estado.catalogoLibros, id, cantidad);
    if (!resultado.exito) {
        mostrarMensaje(resultado.mensaje, "error");
        return;
    }
    estado.carrito = resultado.carrito;
    actualizarContadorCarrito();
    mostrarMensaje(resultado.mensaje, "exito");
}

function comprarAhora(id, cantidad) {
    if (!requiereSesion("Inicia sesión para comprar.", "modalDetalle")) {
        return;
    }
    const preparacion = prepararCompraDirecta(estado.catalogoLibros, id, cantidad);
    if (!preparacion.exito) {
        mostrarMensaje(preparacion.mensaje, "error");
        return;
    }

    const confirmado = window.confirm(
        "¿Confirmas la compra de " + cantidad + ' x "' + preparacion.libro.titulo + '" por ' +
        formatearPrecio(preparacion.total) + "?"
    );
    if (!confirmado) {
        return;
    }

    const resultado = ejecutarCompraDirecta(preparacion.libro, cantidad);
    refrescarStock();
    if (!resultado.exito) {
        mostrarMensaje(resultado.mensaje, "error");
        return;
    }

    obtenerModal("modalDetalle").hide();
    mostrarMensaje("Compra realizada por " + formatearPrecio(preparacion.total) + ".", "exito");
}

function renderCarrito() {
    const lineas = detallarCarrito(estado.carrito, estado.catalogoLibros);
    const vacio = lineas.length === 0;
    $("carritoVacio").classList.toggle("d-none", !vacio);
    $("contenedorTablaCarrito").classList.toggle("d-none", vacio);
    $("botonVaciarCarrito").disabled = vacio;
    $("botonFinalizarCompra").disabled = vacio;
    $("totalCarrito").textContent = formatearPrecio(calcularTotal(estado.carrito, estado.catalogoLibros));

    $("cuerpoCarrito").innerHTML = lineas
        .map(function (linea) {
            const libro = linea.libro;
            return (
                "<tr>" +
                '<td><div class="d-flex align-items-center gap-2">' +
                '<img src="' + escaparHTML(libro.portada) + '" alt="">' +
                "<span>" + escaparHTML(libro.titulo) + "</span></div></td>" +
                "<td>" + formatearPrecio(libro.precio) + "</td>" +
                '<td><input type="number" class="form-control form-control-sm cantidad-carrito" min="1" max="' + libro.stock + '"' +
                ' value="' + linea.cantidad + '" data-id="' + libro.id + '" aria-label="Cantidad de ' + escaparHTML(libro.titulo) + '"></td>' +
                "<td>" + formatearPrecio(linea.subtotal) + "</td>" +
                '<td><button type="button" class="btn btn-sm btn-outline-danger boton-quitar" data-id="' + libro.id + '"' +
                ' aria-label="Quitar ' + escaparHTML(libro.titulo) + '"><i class="bi bi-trash"></i></button></td>' +
                "</tr>"
            );
        })
        .join("");
}

function abrirCarrito() {
    renderCarrito();
    obtenerModal("modalCarrito").show();
}

function actualizarCantidadCarrito(id, cantidad) {
    const resultado = actualizarCantidad(estado.carrito, estado.catalogoLibros, id, cantidad);
    if (!resultado.exito) {
        mostrarMensaje(resultado.mensaje, "error");
        renderCarrito();
        return;
    }
    estado.carrito = resultado.carrito;
    actualizarContadorCarrito();
    renderCarrito();
}

function quitarDelCarrito(id) {
    estado.carrito = quitarItem(estado.carrito, id);
    actualizarContadorCarrito();
    renderCarrito();
}

function vaciarCarritoCompleto() {
    if (!window.confirm("¿Quieres vaciar el carrito?")) {
        return;
    }
    estado.carrito = limpiarCarrito();
    actualizarContadorCarrito();
    renderCarrito();
}

function finalizarCompra() {
    if (!requiereSesion("Inicia sesión para finalizar tu compra.", "modalCarrito")) {
        return;
    }

    const resultado = finalizarPedido(estado.carrito, estado.catalogoLibros);
    if (!resultado.exito) {
        mostrarMensaje(resultado.mensaje, "error");
        refrescarStock();
        renderCarrito();
        return;
    }

    estado.carrito = [];
    refrescarStock();
    renderCarrito();
    obtenerModal("modalCarrito").hide();
    mostrarMensaje("Pedido confirmado por " + formatearPrecio(resultado.total) + ". Gracias por tu compra.", "exito");
}

function manejarClicCatalogo(evento) {
    const elemento = evento.target.closest("[data-accion]");
    if (!elemento) {
        return;
    }
    const id = Number(elemento.dataset.id);
    if (elemento.dataset.accion === "detalle") {
        abrirDetalle(buscarLibro(id));
    } else if (elemento.dataset.accion === "ampliar") {
        abrirPortada(buscarLibro(id), false);
    }
}

function manejarClicPaginacion(evento) {
    const boton = evento.target.closest("[data-pagina]");
    if (!boton || boton.disabled) {
        return;
    }
    estado.paginaActual = Number(boton.dataset.pagina);
    renderCatalog();
    window.scrollTo({ top: 0 });
}

function registrarEventos() {
    document.addEventListener("error", manejarErrorImagen, true);

    document.addEventListener("click", function (evento) {
        const enlace = evento.target.closest("[data-categoria]");
        if (!enlace) {
            return;
        }
        evento.preventDefault();
        filtrarPorCategoria(enlace.dataset.categoria);
    });

    $("enlaceInicio").addEventListener("click", function (evento) {
        evento.preventDefault();
        limpiarFiltros();
        window.scrollTo({ top: 0 });
    });

    $("formBusquedaBasica").addEventListener("submit", function (evento) {
        evento.preventDefault();
    });

    $("campoBusqueda").addEventListener("input", function (evento) {
        estado.filtros.texto = evento.target.value;
        estado.paginaActual = 1;
        renderCatalog();
    });

    $("formFiltros").addEventListener("submit", function (evento) {
        evento.preventDefault();
        estado.filtros = leerFiltrosFormulario(estado.filtros);
        estado.paginaActual = 1;
        marcarCategoriaActiva(estado.filtros.categoria);
        renderCatalog();
    });

    $("botonLimpiarFiltros").addEventListener("click", limpiarFiltros);
    $("catalogoGrid").addEventListener("click", manejarClicCatalogo);
    $("paginacion").addEventListener("click", manejarClicPaginacion);

    $("botonAbrirLogin").addEventListener("click", function () {
        obtenerModal("modalLogin").show();
    });
    $("botonCerrarSesion").addEventListener("click", cerrarSesionActual);
    $("formLogin").addEventListener("submit", manejarLogin);
    $("formRegistro").addEventListener("submit", manejarRegistro);
    $("modalLogin").addEventListener("hidden.bs.modal", reiniciarModalLogin);

    inicializarDetalle({
        buscarLibro: buscarLibro,
        alAgregar: agregarAlCarrito,
        alComprar: comprarAhora
    });

    $("botonCarrito").addEventListener("click", abrirCarrito);
    $("cuerpoCarrito").addEventListener("change", function (evento) {
        const campo = evento.target.closest(".cantidad-carrito");
        if (campo) {
            actualizarCantidadCarrito(Number(campo.dataset.id), leerCantidad(campo.value));
        }
    });
    $("cuerpoCarrito").addEventListener("click", function (evento) {
        const boton = evento.target.closest(".boton-quitar");
        if (boton) {
            quitarDelCarrito(boton.dataset.id);
        }
    });
    $("botonVaciarCarrito").addEventListener("click", vaciarCarritoCompleto);
    $("botonFinalizarCompra").addEventListener("click", finalizarCompra);
}

async function iniciar() {
    estado.usuarioActivo = recuperarSesion();
    registrarEventos();
    actualizarSesionUI();

    try {
        estado.catalogoLibros = await cargarCatalogo();
    } catch (error) {
        console.error("No se pudo cargar el catalogo", error);
        mostrarAlertaGlobal(
            "No se pudo cargar el catálogo. Abre la aplicación desde un servidor local (por ejemplo Live Server) y verifica que exista data/libros.json."
        );
        $("resumenResultados").textContent = "";
        return;
    }

    estado.carrito = cargarCarrito(estado.catalogoLibros);
    renderHome();
}

iniciar();