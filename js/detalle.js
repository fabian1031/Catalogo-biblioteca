import { leerCantidad } from "./carrito.js";
import { descripcionStock } from "./catalogo.js";
import { $, escaparHTML, formatearPrecio, obtenerModal, cambiarModal } from "./utilidades.js";

let libroActualId = null;
let volverADetalle = false;

export function obtenerLibroDetalleId() {
    return libroActualId;
}

export function generateDetalleHTML(libro) {
    const stock = descripcionStock(libro.stock);
    return (
        '<div class="row g-4">' +
        '<div class="col-sm-4 text-center">' +
        '<img class="imagen-detalle" src="' + escaparHTML(libro.portada) + '"' +
        ' alt="Portada de ' + escaparHTML(libro.titulo) + '" data-accion="ampliar" data-id="' + libro.id + '">' +
        "</div>" +
        '<div class="col-sm-8">' +
        '<dl class="row mb-3">' +
        '<dt class="col-sm-4">Autor</dt><dd class="col-sm-8">' + escaparHTML(libro.autor) + "</dd>" +
        '<dt class="col-sm-4">Editorial</dt><dd class="col-sm-8">' + escaparHTML(libro.editorial) + "</dd>" +
        '<dt class="col-sm-4">Año</dt><dd class="col-sm-8">' + libro.anio + "</dd>" +
        '<dt class="col-sm-4">Categoría</dt><dd class="col-sm-8">' + escaparHTML(libro.categoria) + "</dd>" +
        '<dt class="col-sm-4">ISBN</dt><dd class="col-sm-8">' + escaparHTML(libro.isbn) + "</dd>" +
        '<dt class="col-sm-4">Disponibilidad</dt><dd class="col-sm-8 ' + stock.clase + '">' + stock.texto + "</dd>" +
        '<dt class="col-sm-4">Precio</dt><dd class="col-sm-8"><span class="precio-libro">' + formatearPrecio(libro.precio) + "</span></dd>" +
        "</dl>" +
        '<p class="mb-0">' + escaparHTML(libro.sinopsis) + "</p>" +
        "</div>" +
        "</div>"
    );
}

export function abrirDetalle(libro) {
    if (!libro) {
        return;
    }
    libroActualId = libro.id;
    $("tituloDetalle").textContent = libro.titulo;
    $("cuerpoDetalle").innerHTML = generateDetalleHTML(libro);

    const cantidad = $("cantidadDetalle");
    cantidad.value = 1;
    cantidad.max = Math.max(1, libro.stock);
    cantidad.disabled = libro.stock <= 0;
    $("botonAgregarCarrito").disabled = libro.stock <= 0;
    $("botonComprarAhora").disabled = libro.stock <= 0;

    obtenerModal("modalDetalle").show();
}

export function abrirPortada(libro, desdeDetalle = false) {
    if (!libro) {
        return;
    }
    const imagen = $("imagenPortadaAmpliada");
    delete imagen.dataset.respaldoAplicado;
    imagen.src = libro.portada;
    imagen.alt = "Portada ampliada de " + libro.titulo;
    $("tituloPortada").textContent = libro.titulo;
    $("descripcionPortadaAmpliada").textContent =
        libro.sinopsis + " Autor: " + libro.autor + ". Editorial: " + libro.editorial +
        ". Año: " + libro.anio + ". ISBN: " + libro.isbn + ".";

    if (desdeDetalle) {
        volverADetalle = true;
        cambiarModal("modalDetalle", "modalPortada");
    } else {
        obtenerModal("modalPortada").show();
    }
}

export function inicializarDetalle(opciones) {
    const buscarLibro = opciones.buscarLibro;

    $("cuerpoDetalle").addEventListener("click", function (evento) {
        const imagen = evento.target.closest('[data-accion="ampliar"]');
        if (imagen) {
            abrirPortada(buscarLibro(imagen.dataset.id), true);
        }
    });

    $("botonAgregarCarrito").addEventListener("click", function () {
        opciones.alAgregar(libroActualId, leerCantidad($("cantidadDetalle").value));
    });

    $("botonComprarAhora").addEventListener("click", function () {
        opciones.alComprar(libroActualId, leerCantidad($("cantidadDetalle").value));
    });

    $("modalPortada").addEventListener("hidden.bs.modal", function () {
        if (volverADetalle) {
            volverADetalle = false;
            abrirDetalle(buscarLibro(libroActualId));
        }
    });
}