export interface Cargo {
  id_cargo: string;
  titulo: string;
  estado: "ACTIVO" | "INACTIVO" | "ELIMINADO";
  activo: boolean;
  creado_en: string;
  actualizado_en: string;
  creado_por: string | null;
  actualizado_por: string | null;
  eliminado_en: string | null;
  eliminado_por: string | null;
}
