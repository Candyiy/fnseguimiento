import { obtenerReporteDerivaciones } from "@/models/reporte.model";

export async function listarReporteDerivaciones() {
  return await obtenerReporteDerivaciones();
}
