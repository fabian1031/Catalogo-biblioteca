import { aplicarStock } from "./almacenamiento.js";
import {
    convertirANumero,
    filtrarLibros,
    obtenerValoresUnicos,
    paginar
} from "./busqueda.js";
import { $, escaparHTML, formatearPrecio } from "./utilidades.js";

export const RUTA_CATALOGO = "data/libros.json";
const UMBRAL_STOCK_BAJO = 3;

export async function cargarCatalogo() {
    const respuesta = await fetch(RUTA_CATALOGO);
    if (!respuesta.ok) {
        throw new Error("Respuesta HTTP " + respuesta.status);
    }
    const datos = await respuesta.json();
    if (!Array.isArray(datos) || datos.length === 0) {
        throw new Error("El catalogo esta vacio");
    }
    return aplicarStock(datos);
}

export function descripcionStock(stock) {
    if (stock <= 0) {
        return { texto: "Agotado", clase: "stock-agotado" };
    }
    if (stock <= UMBRAL_STOCK_BAJO) {
        return {
            texto: stock === 1 ? "Queda 1 unidad" : "Quedan " + stock + " unidades",
            clase: "stock-bajo"
        };
    }
    return { texto: "Stock: " + stock + " unidades", clase: "text-body-secondary" };
}

export function generateCardsHTML(libros) {
    return libros
        .map(function (libro) {
            const stock = descripcionStock(libro.stock);
            return (
                '<div class="col">' +
                '<article class="card tarjeta-libro">' +
                '<div class="contenedor-portada">' +
                '<img class="portada-libro" src="' + escaparHTML(libro.portada) + '"' +
                ' alt="Portada de ' + escaparHTML(libro.titulo) + '" loading="lazy"' +
                ' data-accion="ampliar" data-id="' + libro.id + '">' +
                "</div>" +
                '<div class="card-body d-flex flex-column">' +
                '<span class="badge etiqueta-categoria align-self-start mb-2">' + escaparHTML(libro.categoria) + "</span>" +
                '<h2 class="titulo-libro" title="' + escaparHTML(libro.titulo) + '">' + escaparHTML(libro.titulo) + "</h2>" +
                '<p class="autor-libro mb-2">' + escaparHTML(libro.autor) + "</p>" +
                '<p class="precio-libro mb-1">' + formatearPrecio(libro.precio) + "</p>" +
                '<p class="small mb-0 ' + stock.clase + '">' + stock.texto + "</p>" +
                "</div>" +
                '<div class="card-footer">' +
                '<button type="button" class="btn btn-primary w-100" data-accion="detalle" data-id="' + libro.id + '">Ver detalle</button>' +
                "</div>" +
                "</article>" +
                "</div>"
            );
        })
        .join("");
}

function llenarSelect(idSelect, valores, textoTodos) {
    const opciones = valores
        .map(function (valor) {
            return '<option value="' + escaparHTML(valor) + '">' + escaparHTML(valor) + "</option>";
        })
        .join("");
    $(idSelect).innerHTML = '<option value="">' + textoTodos + "</option>" + opciones;
}

export function llenarFiltros(catalogo) {
    llenarSelect("filtroCategoria", obtenerValoresUnicos(catalogo, "categoria"), "Todas");
    llenarSelect("filtroAutor", obtenerValoresUnicos(catalogo, "autor"), "Todos");
    llenarSelect("filtroEditorial", obtenerValoresUnicos(catalogo, "editorial"), "Todas");
}

export function leerFiltrosFormulario(filtrosActuales) {
    return Object.assign({}, filtrosActuales, {
        categoria: $("filtroCategoria").value,
        autor: $("filtroAutor").value,
        editorial: $("filtroEditorial").value,
        anio: convertirANumero($("filtroAnio").value),
        precioMax: convertirANumero($("filtroPrecio").value)
    });
}

export function reiniciarControlesFiltros() {
    $("formFiltros").reset();
    $("campoBusqueda").value = "";
}

function itemPagina(texto, pagina, deshabilitado, activo) {
    return (
        '<li class="page-item' + (deshabilitado ? " disabled" : "") + (activo ? " active" : "") + '">' +
        '<button type="button" class="page-link" data-pagina="' + pagina + '"' +
        (activo ? ' aria-current="page"' : "") +
        (deshabilitado ? " disabled" : "") + ">" + texto + "</button></li>"
    );
}

export function renderPaginacion(paginaActual, totalPaginas) {
    const lista = $("paginacion");
    if (totalPaginas <= 1) {
        lista.innerHTML = "";
        return;
    }
    const items = [itemPagina("Anterior", paginaActual - 1, paginaActual === 1, false)];
    for (let numero = 1; numero <= totalPaginas; numero++) {
        items.push(itemPagina(String(numero), numero, false, numero === paginaActual));
    }
    items.push(itemPagina("Siguiente", paginaActual + 1, paginaActual === totalPaginas, false));
    lista.innerHTML = items.join("");
}

export function renderCatalog(catalogo, filtros, paginaSolicitada) {
    const resultados = filtrarLibros(catalogo, filtros);
    const pagina = paginar(resultados, paginaSolicitada);

    $("catalogoGrid").innerHTML = generateCardsHTML(pagina.items);
    $("mensajeSinResultados").classList.toggle("d-none", pagina.total > 0);
    $("resumenResultados").textContent = pagina.total + " de " + catalogo.length + " libros";
    renderPaginacion(pagina.paginaActual, pagina.total === 0 ? 0 : pagina.totalPaginas);

    return pagina.paginaActual;
}

export function renderHome(catalogo, filtros, paginaSolicitada) {
    llenarFiltros(catalogo);
    return renderCatalog(catalogo, filtros, paginaSolicitada);
}