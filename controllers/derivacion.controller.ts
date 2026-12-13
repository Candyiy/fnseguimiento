import {
  obtenerDerivaciones,
  crearDerivacion,
  actualizarEstadoDerivacion,
  eliminarDerivacion
} from "@/models/derivacion.model";

export async function listarDerivaciones(idHojaRuta?: string) {
  return await obtenerDerivaciones(idHojaRuta);
}

export async function registrarDerivacion(datos: any) {
  return await crearDerivacion(datos);
}

export async function cambiarEstadoDerivacion(id: string, estado: string) {
  return await actualizarEstadoDerivacion(id, estado);
}

export async function borrarDerivacion(id: string) {
  return await eliminarDerivacion(id);
}