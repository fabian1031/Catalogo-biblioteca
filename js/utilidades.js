const formatoCOP = new Intl.NumberFormat("es-CO", {
    style: "currency",
    currency: "COP",
    maximumFractionDigits: 0
});

export function $(id) {
    return document.getElementById(id);
}

export function formatearPrecio(valor) {
    return formatoCOP.format(valor);
}

export function escaparHTML(valor) {
    const reemplazos = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
    return String(valor).replace(/[&<>"']/g, function (caracter) {
        return reemplazos[caracter];
    });
}

export function obtenerModal(id) {
    return bootstrap.Modal.getOrCreateInstance($(id));
}

export function cambiarModal(idCerrar, idAbrir) {
    const elementoCerrar = $(idCerrar);
    if (!elementoCerrar.classList.contains("show")) {
        obtenerModal(idAbrir).show();
        return;
    }
    elementoCerrar.addEventListener(
        "hidden.bs.modal",
        function () {
            obtenerModal(idAbrir).show();
        },
        { once: true }
    );
    obtenerModal(idCerrar).hide();
}