import { NextRequest, NextResponse } from "next/server";

import {
  listarCargosDerivacion,
  guardarCargosDerivacion
} from "@/controllers/derivacionCargo.controller";

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const idsCargos = await listarCargosDerivacion(id);

    return NextResponse.json(idsCargos);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const body = await request.json();

    const idsCargos: string[] = Array.isArray(body?.ids) ? body.ids : [];

    const resultado = await guardarCargosDerivacion(id, idsCargos);

    return NextResponse.json(resultado);
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message },
      { status: 500 }
    );
  }
}