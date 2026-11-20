export const LIBROS_POR_PAGINA = 9;

export function crearFiltrosVacios() {
  return {
    texto: "",
    categoria: "",
    autor: "",
    editorial: "",
    anio: null,
    precioMax: null
  };
}

export function normalizarTexto(texto) {
  return String(texto === undefined || texto === null ? "" : texto)
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .trim();
}

export function convertirANumero(valor) {
  if (valor === undefined || valor === null || String(valor).trim() === "") {
    return null;
  }
  const numero = Number(valor);
  return Number.isFinite(numero) && numero >= 0 ? numero : null;
}

function filtroActivo(valor) {
  return valor !== undefined && valor !== null && valor !== "";
}

export function coincideTitulo(libro, texto) {
  const buscado = normalizarTexto(texto);
  return buscado === "" || normalizarTexto(libro.titulo).includes(buscado);
}

export function hayFiltrosActivos(filtros) {
  return (
    normalizarTexto(filtros.texto) !== "" ||
    filtroActivo(filtros.categoria) ||
    filtroActivo(filtros.autor) ||
    filtroActivo(filtros.editorial) ||
    filtroActivo(filtros.anio) ||
    filtroActivo(filtros.precioMax)
  );
}

export function filtrarLibros(catalogo, filtros) {
  return catalogo.filter(function (libro) {
    return (
      coincideTitulo(libro, filtros.texto) &&
      (!filtroActivo(filtros.categoria) || libro.categoria === filtros.categoria) &&
      (!filtroActivo(filtros.autor) || libro.autor === filtros.autor) &&
      (!filtroActivo(filtros.editorial) || libro.editorial === filtros.editorial) &&
      (!filtroActivo(filtros.anio) || libro.anio === Number(filtros.anio)) &&
      (!filtroActivo(filtros.precioMax) || libro.precio <= Number(filtros.precioMax))
    );
  });
}

export function obtenerValoresUnicos(catalogo, campo) {
  const valores = new Set(
    catalogo.map(function (libro) {
      return libro[campo];
    })
  );
  return Array.from(valores).sort(function (a, b) {
    return String(a).localeCompare(String(b), "es");
  });
}

export function paginar(lista, paginaSolicitada, porPagina = LIBROS_POR_PAGINA) {
  const total = lista.length;
  const totalPaginas = Math.max(1, Math.ceil(total / porPagina));
  const paginaActual = Math.min(Math.max(1, Number(paginaSolicitada) || 1), totalPaginas);
  const inicio = (paginaActual - 1) * porPagina;

  return {
    items: lista.slice(inicio, inicio + porPagina),
    paginaActual: paginaActual,
    totalPaginas: totalPaginas,
    total: total
  };
}