import { v4 as uuidv4 } from "uuid";

import { supabase } from "@/lib/supabase";

export async function obtenerCargos() {
  const { data, error } = await supabase
    .from("cargo")
    .select("*")
    .neq("estado", "ELIMINADO")
    .order("id_cargo", { ascending: false });

  if (error) throw error;

  return data;
}

export async function crearCargo(cargo: any) {
  const { data, error } = await supabase
    .from("cargo")
    .insert({
      ...cargo,
      id_cargo: uuidv4()
    })
    .select()
    .single();

  if (error) throw error;

  return data;
}

export async function actualizarCargo(id: string, cambios: any) {
  const { data, error } = await supabase
    .from("cargo")
    .update(cambios)
    .eq("id_cargo", id)
    .select()
    .single();

  if (error) throw error;

  return data;
}

export async function eliminarCargo(id: string) {
  const { error } = await supabase
    .from("cargo")
    .update({
      estado: "ELIMINADO",
      activo: false,
      eliminado_en: new Date().toISOString()
    })
    .eq("id_cargo", id);

  if (error) throw error;
}