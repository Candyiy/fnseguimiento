import { v4 as uuidv4 } from "uuid";

import { supabase } from "@/lib/supabase";

function horaActual() {
  const fecha = new Date();

  const horas = String(fecha.getHours()).padStart(2, "0");
  const minutos = String(fecha.getMinutes()).padStart(2, "0");
  const segundos = String(fecha.getSeconds()).padStart(2, "0");

  return `${horas}:${minutos}:${segundos}`;
}

export async function obtenerDerivaciones(idHojaRuta?: string) {
  let query = supabase
    .from("derivacion")
    .select("*, derivacion_cargo(cargo(id_cargo, titulo))")
    .neq("estado", "ELIMINADA")
    .order("id_derivacion", { ascending: false });

  if (idHojaRuta) {
    query = query.eq("id_hoja_ruta", idHojaRuta);
  }

  const { data, error } = await query;

  if (error) throw error;

  return data;
}

export async function crearDerivacion(derivacion: any) {
  const { data, error } = await supabase
    .from("derivacion")
    .insert({
      ...derivacion,
      id_derivacion: uuidv4(),
      hora_derivacion: horaActual()
    })
    .select()
    .single();

  if (error) throw error;

  return data;
}

export async function actualizarEstadoDerivacion(id: string, estado: string) {
  const { data, error } = await supabase
    .from("derivacion")
    .update({ estado })
    .eq("id_derivacion", id)
    .select()
    .single();

  if (error) throw error;

  return data;
}

export async function eliminarDerivacion(id: string) {
  const { error } = await supabase
    .from("derivacion")
    .update({
      estado: "ELIMINADA",
      activo: false,
      eliminado_en: new Date().toISOString()
    })
    .eq("id_derivacion", id);

  if (error) throw error;
}