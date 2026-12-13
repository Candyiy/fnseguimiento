import { v4 as uuidv4 } from "uuid";

import { supabase } from "@/lib/supabase";

export async function obtenerUsuarios() {
  const { data, error } = await supabase
    .from("usuario")
    .select("*")
    .neq("estado", "ELIMINADO")
    .order("id_usuario", { ascending: false });

  if (error) throw error;

  return data;
}

export async function contarUsuarios() {
  const { count, error } = await supabase
    .from("usuario")
    .select("id_usuario", { count: "exact", head: true })
    .neq("estado", "ELIMINADO");

  if (error) throw error;

  return count ?? 0;
}

export async function obtenerUsuarioPorEmail(email: string) {
  const { data, error } = await supabase
    .from("usuario")
    .select("*")
    .eq("email", email)
    .neq("estado", "ELIMINADO")
    .limit(1);

  if (error) throw error;

  return data && data.length > 0 ? data[0] : null;
}

export async function crearUsuario(usuario: any) {
  const { data, error } = await supabase
    .from("usuario")
    .insert({
      ...usuario,
      id_usuario: uuidv4()
    })
    .select()
    .single();

  if (error) throw error;

  return data;
}

export async function actualizarUsuario(id: string, cambios: any) {
  const { data, error } = await supabase
    .from("usuario")
    .update(cambios)
    .eq("id_usuario", id)
    .select()
    .single();

  if (error) throw error;

  return data;
}

export async function eliminarUsuario(id: string) {
  const { error } = await supabase
    .from("usuario")
    .update({
      estado: "INACTIVO",
      activo: false,
      eliminado_en: new Date().toISOString()
    })
    .eq("id_usuario", id);

  if (error) throw error;
}
