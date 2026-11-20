export const CLAVES = Object.freeze({
    SESION: "polishop_user",
    USUARIOS: "polishop_users_db",
    CARRITO: "polishop_cart",
    STOCK: "polishop_stock"
});

function leer(clave, valorPorDefecto) {
    try {
        const texto = localStorage.getItem(clave);
        if (texto === null) {
            return valorPorDefecto;
        }
        return JSON.parse(texto);
    } catch (error) {
        console.error("No se pudo leer " + clave, error);
        return valorPorDefecto;
    }
}

function escribir(clave, valor) {
    try {
        localStorage.setItem(clave, JSON.stringify(valor));
        return true;
    } catch (error) {
        console.error("No se pudo guardar " + clave, error);
        return false;
    }
}

function eliminar(clave) {
    try {
        localStorage.removeItem(clave);
        return true;
    } catch (error) {
        console.error("No se pudo eliminar " + clave, error);
        return false;
    }
}

export function obtenerUsuarios() {
    const usuarios = leer(CLAVES.USUARIOS, []);
    return Array.isArray(usuarios) ? usuarios : [];
}

export function guardarUsuarios(usuarios) {
    return escribir(CLAVES.USUARIOS, usuarios);
}

export function buscarUsuarioPorCorreo(correo) {
    const correoNormalizado = String(correo).trim().toLowerCase();
    return obtenerUsuarios().find(function (usuario) {
        return usuario.correo.toLowerCase() === correoNormalizado;
    }) || null;
}

export function agregarUsuario(usuario) {
    const usuarios = obtenerUsuarios();
    usuarios.push(usuario);
    return guardarUsuarios(usuarios);
}

export function obtenerSesion() {
    return leer(CLAVES.SESION, null);
}

export function guardarSesion(usuario) {
    return escribir(CLAVES.SESION, usuario);
}

export function cerrarSesion() {
    return eliminar(CLAVES.SESION);
}

export function obtenerCarrito() {
    const carrito = leer(CLAVES.CARRITO, []);
    if (!Array.isArray(carrito)) {
        return [];
    }
    return carrito.filter(function (item) {
        return item && Number.isInteger(item.id) && Number.isInteger(item.cantidad) && item.cantidad > 0;
    });
}

export function guardarCarrito(carrito) {
    return escribir(CLAVES.CARRITO, carrito);
}

export function vaciarCarrito() {
    return eliminar(CLAVES.CARRITO);
}

export function obtenerStock() {
    const stock = leer(CLAVES.STOCK, {});
    return stock && typeof stock === "object" && !Array.isArray(stock) ? stock : {};
}

export function guardarStock(stock) {
    return escribir(CLAVES.STOCK, stock);
}

export function inicializarStock(catalogo) {
    const stock = obtenerStock();
    let huboCambios = false;

    catalogo.forEach(function (libro) {
        if (!Number.isInteger(stock[libro.id])) {
            stock[libro.id] = libro.stock;
            huboCambios = true;
        }
    });

    if (huboCambios) {
        guardarStock(stock);
    }
    return stock;
}

export function aplicarStock(catalogo) {
    const stock = inicializarStock(catalogo);
    return catalogo.map(function (libro) {
        return Object.assign({}, libro, { stock: stock[libro.id] });
    });
}

export function descontarStock(items) {
    const stock = obtenerStock();

    for (const item of items) {
        const disponible = stock[item.id];
        if (!Number.isInteger(disponible) || item.cantidad > disponible) {
            return { exito: false, idConError: item.id };
        }
    }

    items.forEach(function (item) {
        stock[item.id] -= item.cantidad;
    });

    const guardado = guardarStock(stock);
    return { exito: guardado, idConError: null };
}

export function reiniciarDatos() {
    eliminar(CLAVES.SESION);
    eliminar(CLAVES.USUARIOS);
    eliminar(CLAVES.CARRITO);
    eliminar(CLAVES.STOCK);
}