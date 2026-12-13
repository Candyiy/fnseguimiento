import { supabase } from "@/lib/supabase";

export async function obtenerCargosUsuario(idUsuario: string) {
  const { data, error } = await supabase
    .from("usuario_cargo")
    .select("id_cargo")
    .eq("id_usuario", idUsuario);

  if (error) throw error;

  return data.map((fila) => fila.id_cargo);
}

export async function obtenerCargosDeUsuarios() {
  const { data, error } = await supabase
    .from("usuario_cargo")
    .select("id_usuario, cargo(id_cargo, titulo)");

  if (error) throw error;

  return data;
}

export async function obtenerUsuariosDeCargo(idCargo: string) {
  const { data, error } = await supabase
    .from("usuario_cargo")
    .select("usuario!fk_usuario_cargo_usuario(id_usuario, nombre, paterno, materno, email)")
    .eq("id_cargo", idCargo);

  if (error) throw error;

  return data.map((fila) => fila.usuario);
}

export async function asignarCargosUsuario(
  idUsuario: string,
  idsCargos: string[]
) {
  const { error: errorDelete } = await supabase
    .from("usuario_cargo")
    .delete()
    .eq("id_usuario", idUsuario);

  if (errorDelete) throw errorDelete;

  if (idsCargos.length === 0) return [];

  const filas = idsCargos.map((idCargo) => ({
    id_usuario: idUsuario,
    id_cargo: idCargo
  }));

  const { data, error } = await supabase
    .from("usuario_cargo")
    .insert(filas)
    .select();

  if (error) throw error;

  return data;
}
