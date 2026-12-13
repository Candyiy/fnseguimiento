import { supabase } from "@/lib/supabase";

export async function obtenerCargosDerivacion(idDerivacion: string) {
  const { data, error } = await supabase
    .from("derivacion_cargo")
    .select("id_cargo")
    .eq("id_derivacion", idDerivacion);

  if (error) throw error;

  return data.map((fila) => fila.id_cargo);
}

export async function asignarCargosDerivacion(
  idDerivacion: string,
  idsCargos: string[]
) {
  const { error: errorDelete } = await supabase
    .from("derivacion_cargo")
    .delete()
    .eq("id_derivacion", idDerivacion);

  if (errorDelete) throw errorDelete;

  if (idsCargos.length === 0) return [];

  const filas = idsCargos.map((idCargo) => ({
    id_derivacion: idDerivacion,
    id_cargo: idCargo
  }));

  const { data, error } = await supabase
    .from("derivacion_cargo")
    .insert(filas)
    .select();

  if (error) throw error;

  return data;
}