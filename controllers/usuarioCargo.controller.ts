import {
  obtenerCargosUsuario,
  obtenerCargosDeUsuarios,
  obtenerUsuariosDeCargo,
  asignarCargosUsuario
} from "@/models/usuarioCargo.model";

export async function listarCargosUsuario(idUsuario: string) {
  return await obtenerCargosUsuario(idUsuario);
}

export async function listarCargosPorUsuario() {
  return await obtenerCargosDeUsuarios();
}

export async function listarUsuariosDeCargo(idCargo: string) {
  return await obtenerUsuariosDeCargo(idCargo);
}

export async function guardarCargosUsuario(
  idUsuario: string,
  idsCargos: string[]
) {
  return await asignarCargosUsuario(idUsuario, idsCargos);
}
