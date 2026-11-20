import {
    obtenerCarrito,
    guardarCarrito,
    vaciarCarrito as eliminarCarrito,
    descontarStock
} from "./almacenamiento.js";

const MENSAJE_CANTIDAD_INVALIDA = "La cantidad debe ser un número entero mayor o igual a 1.";
const MENSAJE_LIBRO_INEXISTENTE = "El libro no existe en el catálogo.";
const MENSAJE_AGOTADO = "Este libro está agotado.";

function resultadoFallido(mensaje, carrito) {
    return { exito: false, mensaje: mensaje, carrito: carrito };
}

function textoUnidades(cantidad) {
    return cantidad === 1 ? "1 unidad" : cantidad + " unidades";
}

function textoDisponibles(cantidad) {
    return cantidad === 1 ? "Solo hay 1 unidad disponible." : "Solo hay " + cantidad + " unidades disponibles.";
}

export function leerCantidad(valor) {
    if (valor === undefined || valor === null || String(valor).trim() === "") {
        return NaN;
    }
    const numero = Number(valor);
    return Number.isInteger(numero) ? numero : NaN;
}

export function validarCantidad(cantidad, maximo) {
    if (!Number.isInteger(cantidad) || cantidad < 1) {
        return { valido: false, mensaje: MENSAJE_CANTIDAD_INVALIDA };
    }
    if (cantidad > maximo) {
        return { valido: false, mensaje: textoDisponibles(maximo) };
    }
    return { valido: true, mensaje: "" };
}

export function buscarLibro(catalogo, id) {
    return catalogo.find(function (libro) {
        return libro.id === Number(id);
    }) || null;
}

export function obtenerCantidad(carrito, id) {
    const item = carrito.find(function (elemento) {
        return elemento.id === Number(id);
    });
    return item ? item.cantidad : 0;
}

export function contarUnidades(carrito) {
    return carrito.reduce(function (acumulado, item) {
        return acumulado + item.cantidad;
    }, 0);
}

export function detallarCarrito(carrito, catalogo) {
    return carrito
        .map(function (item) {
            const libro = buscarLibro(catalogo, item.id);
            if (!libro) {
                return null;
            }
            return { libro: libro, cantidad: item.cantidad, subtotal: libro.precio * item.cantidad };
        })
        .filter(Boolean);
}

export function calcularTotal(carrito, catalogo) {
    return detallarCarrito(carrito, catalogo).reduce(function (acumulado, linea) {
        return acumulado + linea.subtotal;
    }, 0);
}

export function ajustarAlStock(carrito, catalogo) {
    return carrito
        .map(function (item) {
            const libro = buscarLibro(catalogo, item.id);
            if (!libro || libro.stock <= 0) {
                return null;
            }
            return { id: item.id, cantidad: Math.min(item.cantidad, libro.stock) };
        })
        .filter(Boolean);
}

export function sincronizarCarrito(carrito, catalogo) {
    const ajustado = ajustarAlStock(carrito, catalogo);
    guardarCarrito(ajustado);
    return ajustado;
}

export function cargarCarrito(catalogo) {
    return sincronizarCarrito(obtenerCarrito(), catalogo);
}

export function agregarItem(carrito, catalogo, id, cantidad) {
    const libro = buscarLibro(catalogo, id);
    if (!libro) {
        return resultadoFallido(MENSAJE_LIBRO_INEXISTENTE, carrito);
    }
    if (libro.stock <= 0) {
        return resultadoFallido(MENSAJE_AGOTADO, carrito);
    }
    if (!Number.isInteger(cantidad) || cantidad < 1) {
        return resultadoFallido(MENSAJE_CANTIDAD_INVALIDA, carrito);
    }

    const enCarrito = obtenerCantidad(carrito, libro.id);
    const disponible = libro.stock - enCarrito;
    if (cantidad > disponible) {
        let mensaje;
        if (disponible <= 0) {
            mensaje = "Ya tienes en el carrito todas las unidades disponibles.";
        } else if (enCarrito === 0) {
            mensaje = textoDisponibles(disponible);
        } else {
            mensaje = "Solo puedes agregar " + textoUnidades(disponible) + " más (ya tienes " + enCarrito + " en el carrito).";
        }
        return resultadoFallido(mensaje, carrito);
    }

    const nuevoCarrito =
        enCarrito > 0
            ? carrito.map(function (item) {
                return item.id === libro.id ? { id: item.id, cantidad: item.cantidad + cantidad } : item;
            })
            : carrito.concat([{ id: libro.id, cantidad: cantidad }]);

    guardarCarrito(nuevoCarrito);
    return { exito: true, mensaje: '"' + libro.titulo + '" se agregó al carrito.', carrito: nuevoCarrito };
}

export function actualizarCantidad(carrito, catalogo, id, cantidad) {
    const libro = buscarLibro(catalogo, id);
    if (!libro) {
        return resultadoFallido(MENSAJE_LIBRO_INEXISTENTE, carrito);
    }
    if (obtenerCantidad(carrito, libro.id) === 0) {
        return resultadoFallido("El libro no está en el carrito.", carrito);
    }

    const validacion = validarCantidad(cantidad, libro.stock);
    if (!validacion.valido) {
        return resultadoFallido(validacion.mensaje, carrito);
    }

    const nuevoCarrito = carrito.map(function (item) {
        return item.id === libro.id ? { id: item.id, cantidad: cantidad } : item;
    });
    guardarCarrito(nuevoCarrito);
    return { exito: true, mensaje: "", carrito: nuevoCarrito };
}

export function quitarItem(carrito, id) {
    const nuevoCarrito = carrito.filter(function (item) {
        return item.id !== Number(id);
    });
    guardarCarrito(nuevoCarrito);
    return nuevoCarrito;
}

export function limpiarCarrito() {
    eliminarCarrito();
    return [];
}

export function prepararCompraDirecta(catalogo, id, cantidad) {
    const libro = buscarLibro(catalogo, id);
    if (!libro) {
        return { exito: false, mensaje: MENSAJE_LIBRO_INEXISTENTE, libro: null, total: 0 };
    }
    if (libro.stock <= 0) {
        return { exito: false, mensaje: MENSAJE_AGOTADO, libro: libro, total: 0 };
    }

    const validacion = validarCantidad(cantidad, libro.stock);
    if (!validacion.valido) {
        return { exito: false, mensaje: validacion.mensaje, libro: libro, total: 0 };
    }

    return { exito: true, mensaje: "", libro: libro, total: libro.precio * cantidad };
}

export function ejecutarCompraDirecta(libro, cantidad) {
    const resultado = descontarStock([{ id: libro.id, cantidad: cantidad }]);
    if (resultado.exito) {
        return { exito: true, mensaje: "" };
    }
    return {
        exito: false,
        mensaje:
            resultado.idConError !== null
                ? 'Ya no hay stock suficiente de "' + libro.titulo + '".'
                : "No se pudo completar la compra. Intenta de nuevo."
    };
}

export function finalizarPedido(carrito, catalogo) {
    if (carrito.length === 0) {
        return { exito: false, mensaje: "El carrito está vacío.", total: 0 };
    }

    const total = calcularTotal(carrito, catalogo);
    const items = carrito.map(function (item) {
        return { id: item.id, cantidad: item.cantidad };
    });
    const resultado = descontarStock(items);

    if (!resultado.exito) {
        const libro = buscarLibro(catalogo, resultado.idConError);
        return {
            exito: false,
            mensaje: libro
                ? 'No hay stock suficiente de "' + libro.titulo + '". Ajusta la cantidad.'
                : "No se pudo confirmar el pedido. Intenta de nuevo.",
            total: 0
        };
    }

    eliminarCarrito();
    return { exito: true, mensaje: "", total: total };
}