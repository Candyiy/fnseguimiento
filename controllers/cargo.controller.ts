import {
  obtenerCargos,
  crearCargo,
  actualizarCargo,
  eliminarCargo
} from "@/models/cargo.model";

export async function listarCargos() {
  return await obtenerCargos();
}

export async function registrarCargo(datos: any) {
  return await crearCargo({ ...datos, estado: datos.estado || "ACTIVO" });
}

export async function modificarCargo(id: string, datos: any) {
  return await actualizarCargo(id, { ...datos, estado: "ACTIVO" });
}

export async function borrarCargo(id: string) {
  return await eliminarCargo(id);
}