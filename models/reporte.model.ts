import { supabase } from "@/lib/supabase";

export interface FilaReporteDerivacion {
  id_derivacion: string;
  id_hoja_ruta: string;
  numero_ruta: string;
  procedencia: string;
  hoja_fecha: string;
  fecha: string;
  hora: string;
  tarea: string;
  comentario: string | null;
  estado: string;
  registrado_por: string;
  cargos: string;
  usuarios: string;
}

function nombreCompleto(usuario: any) {
  if (!usuario) return "";

  return `${usuario.nombre || ""} ${usuario.paterno || ""} ${usuario.materno || ""}`
    .replace(/\s+/g, " ")
    .trim();
}

function horaDesdeTimestamp(fecha: string | null) {
  if (!fecha) return "";

  const date = new Date(fecha);

  if (Number.isNaN(date.getTime())) return "";

  return date.toLocaleTimeString("es-BO", {
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit"
  });
}

export async function obtenerReporteDerivaciones(): Promise<FilaReporteDerivacion[]> {
  const [
    derivacionesRes,
    hojasRes,
    cargosRes,
    usuariosRes,
    usuarioCargoRes
  ] = await Promise.all([
    supabase
      .from("derivacion")
      .select("*, derivacion_cargo(cargo(id_cargo, titulo))")
      .neq("estado", "ELIMINADA")
      .order("creado_en", { ascending: false }),

    supabase
      .from("hoja_ruta")
      .select("*")
      .neq("estado", "ELIMINADA"),

    supabase
      .from("cargo")
      .select("id_cargo, titulo")
      .neq("estado", "ELIMINADO"),

    supabase
      .from("usuario")
      .select("id_usuario, nombre, paterno, materno, email")
      .neq("estado", "ELIMINADO"),

    supabase
      .from("usuario_cargo")
      .select("id_usuario, id_cargo")
  ]);

  const error =
    derivacionesRes.error
    || hojasRes.error
    || cargosRes.error
    || usuariosRes.error
    || usuarioCargoRes.error;

  if (error) throw error;

  const derivaciones = derivacionesRes.data ?? [];
  const hojas = hojasRes.data ?? [];
  const cargos = cargosRes.data ?? [];
  const usuarios = usuariosRes.data ?? [];
  const usuarioCargo = usuarioCargoRes.data ?? [];

  const hojaPorId = new Map(hojas.map((h: any) => [h.id_hoja_ruta, h]));
  const cargoPorId = new Map(cargos.map((c: any) => [c.id_cargo, c]));
  const usuarioPorId = new Map(usuarios.map((u: any) => [u.id_usuario, u]));

  const usuariosPorCargo = new Map<string, string[]>();

  for (const fila of usuarioCargo) {
    const usuario = usuarioPorId.get(fila.id_usuario);

    if (!usuario) continue;

    const lista = usuariosPorCargo.get(fila.id_cargo) ?? [];
    lista.push(nombreCompleto(usuario));
    usuariosPorCargo.set(fila.id_cargo, lista);
  }

  return derivaciones.map((derivacion: any) => {
    const hoja = hojaPorId.get(derivacion.id_hoja_ruta);

    const cargosDerivacion: any[] = (derivacion.derivacion_cargo || [])
      .map((fila: any) => fila.cargo)
      .filter(Boolean);

    const titulosCargos = cargosDerivacion
      .map((cargo: any) => cargoPorId.get(cargo.id_cargo)?.titulo || cargo.titulo)
      .filter(Boolean);

    const usuariosDestino: string[] = [];

    for (const cargo of cargosDerivacion) {
      for (const nombre of usuariosPorCargo.get(cargo.id_cargo) || []) {
        if (!usuariosDestino.includes(nombre)) {
          usuariosDestino.push(nombre);
        }
      }
    }

    const usuarioHoja = hoja ? usuarioPorId.get(hoja.id_usuario) : null;

    return {
      id_derivacion: derivacion.id_derivacion,
      id_hoja_ruta: derivacion.id_hoja_ruta,
      numero_ruta: hoja?.numero_ruta ?? "—",
      procedencia: hoja?.procedencia ?? "—",
      hoja_fecha: hoja?.fecha ?? "",
      fecha: derivacion.creado_en ?? "",
      hora: derivacion.hora_derivacion || horaDesdeTimestamp(derivacion.creado_en),
      tarea: derivacion.tarea ?? "",
      comentario: derivacion.comentario ?? null,
      estado: derivacion.estado ?? "",
      registrado_por: usuarioHoja ? nombreCompleto(usuarioHoja) : "—",
      cargos: titulosCargos.length > 0 ? titulosCargos.join(", ") : "Sin cargos",
      usuarios: usuariosDestino.length > 0 ? usuariosDestino.join(", ") : "Sin usuarios asignados"
    };
  });
}
