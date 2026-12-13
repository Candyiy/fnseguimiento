export interface Usuario {
  id_usuario: string;
  nombre: string;
  paterno: string | null;
  materno: string | null;
  email: string;
  password: string;
  rol: "CLIENTE" | "ADMIN" | "SUPERADMIN";
  estado: "ACTIVO" | "INACTIVO" | "BLOQUEADO" | "ELIMINADO";
  activo: boolean;
  creado_en: string;
  actualizado_en: string;
  creado_por: string | null;
  actualizado_por: string | null;
  eliminado_en: string | null;
  eliminado_por: string | null;
}
