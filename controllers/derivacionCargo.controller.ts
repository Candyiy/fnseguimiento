import {
  obtenerCargosDerivacion,
  asignarCargosDerivacion
} from "@/models/derivacionCargo.model";

export async function listarCargosDerivacion(idDerivacion: string) {
  return await obtenerCargosDerivacion(idDerivacion);
}

export async function guardarCargosDerivacion(
  idDerivacion: string,
  idsCargos: string[]
) {
  return await asignarCargosDerivacion(idDerivacion, idsCargos);
}