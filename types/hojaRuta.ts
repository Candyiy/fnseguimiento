export interface HojaRuta {
  id_hoja_ruta: string;
  numero_ruta: string;
  fecha: string;
  procedencia: string;
  referencia: string | null;
  id_usuario: string;
  estado:
    | "REGISTRADA"
    | "EN_PROCESO"
    | "DERIVADA"
    | "ATENDIDA"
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
