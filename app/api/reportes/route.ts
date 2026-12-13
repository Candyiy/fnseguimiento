import { NextResponse } from "next/server";

import { listarReporteDerivaciones } from "@/controllers/reporte.controller";

export async function GET() {
  try {
    const reporte = await listarReporteDerivaciones();

    return NextResponse.json(reporte);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
