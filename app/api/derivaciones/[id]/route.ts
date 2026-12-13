import { NextRequest, NextResponse } from "next/server";

import { cambiarEstadoDerivacion } from "@/controllers/derivacion.controller";

const ESTADOS_RESPUESTA = ["EN_PROCESO", "OBSERVADA"];

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const estado = String(body?.estado || "");

    if (!ESTADOS_RESPUESTA.includes(estado)) {
      return NextResponse.json(
        { error: "Estado no válido" },
        { status: 400 }
      );
    }

    const derivacion = await cambiarEstadoDerivacion(id, estado);

    return NextResponse.json(derivacion);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}
