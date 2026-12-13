import { v4 as uuidv4 } from "uuid";

import { supabase } from "@/lib/supabase";

export async function obtenerHojasRuta() {
  const { data, error } = await supabase
    .from("hoja_ruta")
    .select("*")
    .neq("estado", "ELIMINADA")
    .order("id_hoja_ruta", { ascending: false });

  if (error) throw error;

  return data;
}

export async function crearHojaRuta(hoja: any) {
  const { data, error } = await supabase
    .from("hoja_ruta")
    .insert({
      ...hoja,
      id_hoja_ruta: uuidv4()
    })
    .select()
    .single();

  if (error) throw error;

  return data;
}

export async function actualizarHojaRuta(id: string, cambios: any) {
  const { data, error } = await supabase
    .from("hoja_ruta")
    .update(cambios)
    .eq("id_hoja_ruta", id)
    .select()
    .single();

  if (error) throw error;

  return data;
}

export async function eliminarHojaRuta(id: string) {
  const { error } = await supabase
    .from("hoja_ruta")
    .update({
      estado: "ELIMINADA",
      activo: false,
      eliminado_en: new Date().toISOString()
    })
    .eq("id_hoja_ruta", id);

  if (error) throw error;
}