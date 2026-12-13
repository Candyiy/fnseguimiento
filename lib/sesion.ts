export interface SesionUsuario {
  id_usuario: string;
  nombre: string;
  paterno: string | null;
  materno: string | null;
  email: string;
  rol: string;
  estado: string;
}

const CLAVE = "emap_usuario";

export function guardarSesion(usuario: SesionUsuario) {
  localStorage.setItem(CLAVE, JSON.stringify(usuario));
  window.dispatchEvent(new Event("sesion-cambiada"));
}

export function obtenerSesion(): SesionUsuario | null {
  if (typeof window === "undefined") return null;

  const dato = localStorage.getItem(CLAVE);

  return dato ? JSON.parse(dato) : null;
}

export function cerrarSesion() {
  localStorage.removeItem(CLAVE);
  window.dispatchEvent(new Event("sesion-cambiada"));
}
