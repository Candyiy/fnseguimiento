export interface Derivacion {
  id_derivacion: string;
  tarea: string;
  comentario: string | null;
  hora_derivacion: string;
  id_hoja_ruta: string;
  estado:
    | "PENDIENTE"
    | "EN_PROCESO"
    | "ATENDIDA"
    | "OBSERVADA"
    | "FINALIZADA"
    | "ANULADA"
    | "ELIMINADA";
  activo: boolean;
  creado_en: string;
  actualizado_en: string;
  creado_por: string | null;
  actualizado_por: string | null;
  eliminado_en: string | null;
  eliminado_por: string | null;
}