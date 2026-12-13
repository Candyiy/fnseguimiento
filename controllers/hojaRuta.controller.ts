import {
  obtenerHojasRuta,
  crearHojaRuta,
  actualizarHojaRuta,
  eliminarHojaRuta
} from "@/models/hojaRuta.model";

export async function listarHojasRuta() {
  return await obtenerHojasRuta();
}

export async function registrarHojaRuta(datos: any) {
  return await crearHojaRuta(datos);
}

export async function modificarHojaRuta(id: string, datos: any) {
  return await actualizarHojaRuta(id, datos);
}

export async function borrarHojaRuta(id: string) {
  return await eliminarHojaRuta(id);
}