import {
  obtenerSesion,
  guardarSesion,
  cerrarSesion as eliminarSesion,
  buscarUsuarioPorCorreo,
  agregarUsuario
} from "./almacenamiento.js";

const LONGITUD_MINIMA_CLAVE = 6;
const PATRON_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MENSAJE_CREDENCIALES = "Correo o contraseña incorrectos.";

export function normalizarCorreo(correo) {
  return String(correo === undefined || correo === null ? "" : correo).trim().toLowerCase();
}

export async function calcularHash(correo, clave) {
  const texto = correo + ":" + clave;
  const criptografia = globalThis.crypto;

  if (criptografia && criptografia.subtle) {
    const buffer = await criptografia.subtle.digest("SHA-256", new TextEncoder().encode(texto));
    return Array.from(new Uint8Array(buffer))
      .map(function (byte) {
        return byte.toString(16).padStart(2, "0");
      })
      .join("");
  }

  let acumulado = 0;
  for (let posicion = 0; posicion < texto.length; posicion++) {
    acumulado = (acumulado * 31 + texto.charCodeAt(posicion)) | 0;
  }
  return "s" + acumulado.toString(16);
}

export function validarCorreo(correo) {
  const correoNormalizado = normalizarCorreo(correo);
  if (correoNormalizado === "") {
    return { valido: false, mensaje: "El correo es obligatorio." };
  }
  if (!PATRON_CORREO.test(correoNormalizado)) {
    return { valido: false, mensaje: "Escribe un correo válido." };
  }
  return { valido: true, mensaje: "" };
}

export function validarRegistro(datos) {
  const nombre = String(datos.nombre === undefined || datos.nombre === null ? "" : datos.nombre).trim();
  const clave = String(datos.clave === undefined || datos.clave === null ? "" : datos.clave);

  if (nombre === "") {
    return { valido: false, mensaje: "El nombre no puede estar vacío." };
  }

  const resultadoCorreo = validarCorreo(datos.correo);
  if (!resultadoCorreo.valido) {
    return resultadoCorreo;
  }

  if (clave === "") {
    return { valido: false, mensaje: "La contraseña es obligatoria." };
  }
  if (clave.length < LONGITUD_MINIMA_CLAVE) {
    return {
      valido: false,
      mensaje: "La contraseña debe tener al menos " + LONGITUD_MINIMA_CLAVE + " caracteres."
    };
  }

  return { valido: true, mensaje: "" };
}

export async function registrarUsuario(datos) {
  const validacion = validarRegistro(datos);
  if (!validacion.valido) {
    return { exito: false, usuario: null, mensaje: validacion.mensaje };
  }

  const nombre = String(datos.nombre).trim();
  const correo = normalizarCorreo(datos.correo);

  if (buscarUsuarioPorCorreo(correo)) {
    return { exito: false, usuario: null, mensaje: "Ya existe una cuenta con ese correo." };
  }

  const usuario = {
    nombre: nombre,
    correo: correo,
    claveHash: await calcularHash(correo, String(datos.clave)),
    fechaRegistro: new Date().toISOString()
  };

  if (!agregarUsuario(usuario)) {
    return { exito: false, usuario: null, mensaje: "No se pudo guardar la cuenta en este navegador." };
  }

  return { exito: true, usuario: usuario, mensaje: "" };
}

export async function autenticarUsuario(correo, clave) {
  const correoNormalizado = normalizarCorreo(correo);
  const claveTexto = String(clave === undefined || clave === null ? "" : clave);

  if (correoNormalizado === "" || claveTexto === "") {
    return { exito: false, usuario: null, mensaje: "Escribe tu correo y tu contraseña." };
  }

  const usuario = buscarUsuarioPorCorreo(correoNormalizado);
  const hash = await calcularHash(correoNormalizado, claveTexto);

  if (!usuario || usuario.claveHash !== hash) {
    return { exito: false, usuario: null, mensaje: MENSAJE_CREDENCIALES };
  }

  return { exito: true, usuario: usuario, mensaje: "" };
}

export function iniciarSesion(usuario) {
  const sesion = { nombre: usuario.nombre, correo: usuario.correo };
  guardarSesion(sesion);
  return sesion;
}

export function restaurarSesion() {
  const sesion = obtenerSesion();
  if (!sesion || !sesion.correo) {
    eliminarSesion();
    return null;
  }

  const usuario = buscarUsuarioPorCorreo(sesion.correo);
  if (!usuario) {
    eliminarSesion();
    return null;
  }

  return { nombre: usuario.nombre, correo: usuario.correo };
}

export function cerrarSesion() {
  return eliminarSesion();
}