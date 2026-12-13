import {
  contarUsuarios,
  obtenerUsuarios,
  obtenerUsuarioPorEmail,
  crearUsuario,
  actualizarUsuario,
  eliminarUsuario
} from "@/models/usuario.model";

export async function listarUsuarios() {
  return await obtenerUsuarios();
}

export async function iniciarSesion(email: string, password: string) {
  const usuario = await obtenerUsuarioPorEmail(email);

  if (!usuario || usuario.password !== password) {
    throw new Error("Email o contraseña incorrectos");
  }

  if (usuario.estado !== "ACTIVO" || usuario.activo === false) {
    throw new Error("Tu cuenta está inactiva. Comunícate con Sistemas.");
  }

  const sesion = { ...usuario };
  delete sesion.password;

  return sesion;
}

export async function registrarCuenta(datos: any) {
  const existente = await obtenerUsuarioPorEmail(datos.email);

  if (existente) {
    throw new Error("El email ya está registrado");
  }

  const total = await contarUsuarios();

  if (total > 0) {
    throw new Error("El registro está cerrado. Contacta al administrador.");
  }

  const usuario = await crearUsuario({ ...datos, estado: "ACTIVO", rol: "SUPERADMIN" });

  const sesion = { ...usuario };
  delete sesion.password;

  return sesion;
}

export async function tieneUsuarios() {
  const total = await contarUsuarios();
  return total > 0;
}

export async function registrarUsuario(datos: any) {
  return await crearUsuario({ ...datos, estado: datos.estado || "ACTIVO" });
}

export async function modificarUsuario(id: string, datos: any) {
  return await actualizarUsuario(id, datos);
}

export async function borrarUsuario(id: string) {
  return await eliminarUsuario(id);
}
